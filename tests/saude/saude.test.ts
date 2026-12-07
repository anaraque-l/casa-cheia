// tests/saude/saude.test.ts — a rota de saude, contra o PGlite.
//
// Prova: o relatorio diz o que falta, e nunca o valor do que existe.
// Nao prova: que a Neon responde. Isso so a URL publicada mede, e a medicao
// esta registrada em docs/engenharia/auditoria-tecnica-2026-12-07.md com a data.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'

import { aplicarMigrations, semearCasas } from '../../scripts/seed'
import { medirSaude } from '../../lib/saude'
import { VERSAO_MOTOR, VERSAO_PROMPT } from '../../lib/agente/config'

let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
})
afterAll(async () => {
  await db.close()
})

const SEGREDO = 'valor-que-nao-pode-aparecer'

const COMPLETO = {
  DATABASE_URL: 'postgresql://dono:' + SEGREDO + '@host/casa_cheia',
  MODELO_AGENTE: 'gemini-de-teste-0-0',
  SAL_LIMITE_USO: 'sal-de-teste-com-tamanho-suficiente',
  GEMINI_API_KEY: SEGREDO,
}

describe('o relatorio de saude', () => {
  it('diz ok quando as quatro variaveis existem e o banco responde, e conta as casas', async () => {
    const s = await medirSaude({ env: COMPLETO, executor: db })
    expect(s.ok).toBe(true)
    expect(s.banco).toEqual({ respondeu: true, casas: expect.any(Number) })
    expect(s.banco.respondeu && s.banco.casas).toBeGreaterThan(0)
    expect(s.ambiente).toEqual({
      DATABASE_URL: true,
      MODELO_AGENTE: true,
      SAL_LIMITE_USO: true,
      GEMINI_API_KEY: true,
    })
  })

  it('nao devolve o valor de nenhuma variavel, em lugar nenhum da resposta', async () => {
    const s = await medirSaude({ env: COMPLETO, executor: db })
    expect(JSON.stringify(s)).not.toContain(SEGREDO)
  })

  it('cobra a chave do provedor que o modelo pede, e nao a do outro', async () => {
    const gemini = await medirSaude({
      env: { ...COMPLETO, GEMINI_API_KEY: undefined, ANTHROPIC_API_KEY: 'x' },
      executor: db,
    })
    expect(gemini.ok).toBe(false)
    expect(gemini.ambiente.GEMINI_API_KEY).toBe(false)
    expect(gemini.ambiente).not.toHaveProperty('ANTHROPIC_API_KEY')

    const anthropic = await medirSaude({
      env: { ...COMPLETO, MODELO_AGENTE: 'modelo-de-teste-0-0', GEMINI_API_KEY: undefined },
      executor: db,
    })
    expect(anthropic.ambiente).toHaveProperty('ANTHROPIC_API_KEY', false)
  })

  it('nao chuta nome de chave quando MODELO_AGENTE falta', async () => {
    const s = await medirSaude({ env: { ...COMPLETO, MODELO_AGENTE: undefined }, executor: db })
    expect(s.ok).toBe(false)
    expect(s.modelo).toBeNull()
    expect(Object.keys(s.ambiente)).toEqual(['DATABASE_URL', 'MODELO_AGENTE', 'SAL_LIMITE_USO'])
  })

  it('diz que o sal falta, que e o caso que deixava todo botao mudo', async () => {
    const s = await medirSaude({ env: { ...COMPLETO, SAL_LIMITE_USO: '  ' }, executor: db })
    expect(s.ok).toBe(false)
    expect(s.ambiente.SAL_LIMITE_USO).toBe(false)
  })

  it('sem executor, diz que o banco nao respondeu em vez de estourar', async () => {
    const s = await medirSaude({ env: COMPLETO, executor: null })
    expect(s.ok).toBe(false)
    expect(s.banco).toEqual({ respondeu: false, erro: 'sem executor' })
  })

  it('erro do banco volta so com o nome do erro, nunca com a mensagem do driver', async () => {
    const quebrado = {
      query: async () => {
        throw new Error('connection to host ' + SEGREDO + ' failed')
      },
    }
    const s = await medirSaude({ env: COMPLETO, executor: quebrado })
    expect(s.ok).toBe(false)
    expect(s.banco).toEqual({ respondeu: false, erro: 'Error' })
    expect(JSON.stringify(s)).not.toContain(SEGREDO)
  })

  it('carrega a versao do prompt e do motor, para o texto da semana ser rastreavel', async () => {
    const s = await medirSaude({ env: COMPLETO, executor: db, agora: new Date('2026-12-07T12:00:00Z') })
    expect(s.versaoPrompt).toBe(VERSAO_PROMPT)
    expect(s.versaoMotor).toBe(VERSAO_MOTOR)
    expect(s.medidoEm).toBe('2026-12-07T12:00:00.000Z')
  })
})
