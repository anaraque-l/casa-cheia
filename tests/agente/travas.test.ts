// tests/agente/travas.test.ts — as travas da §7.1 e §7.2 que faltavam
//
// Cada trava tem dois lados: o código barra (travasDoCartao, chamado pelo
// agente e de novo antes de gravar) e, quando dá, o banco barra também
// (check constraint da migration 0002). Um teste para cada.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { conferirResposta } from '../../lib/agente/agente'
import { textoReserva } from '../../lib/agente/reserva'
import { travasDoCartao, vereditoSemDado } from '../../lib/agente/travas'
import { lerDadosDaCasa, montarSemana } from '../../lib/agente/semana-da-casa'
import { nomear } from '../../lib/motor/numeros'
import { SEMANAS_ABAIXO_PARA_PARAR } from '../../lib/motor/semana'
import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { casaPorSlug } from '../../lib/db/leitura'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'

const casas = casasDeExemplo()

const R = (nome: string, valor: number) => nomear(nome, valor, 'BRL', 2, nome)

const base = {
  frente: 'horario_vazio' as const,
  autonomia: 'dono_decide' as const,
  titulo: 'Um horário vazio na semana',
  fraseComMarcador: 'O cupom tem teto na semana.',
  numeros: {},
}

describe('§7.1 — autonomia', () => {
  it('a autonomia é a do motor para a frente; afrouxar reprova', () => {
    expect(travasDoCartao(base)).toEqual([])
    expect(travasDoCartao({ ...base, autonomia: 'ia_sozinha' }).join()).toMatch(/autonomia ia_sozinha/)
  })

  it('benefício proposto só em cartão que o dono decide', () => {
    const r = travasDoCartao({ ...base, frente: 'cartela', autonomia: 'ia_sozinha', beneficioProposto: { tipo: 'cupom' } })
    expect(r.join()).toMatch(/benefício proposto/)
  })
})

describe('§7.2 — teto semanal e pior caso', () => {
  it('conta de benefício sem pior caso e custo máximo reprova', () => {
    const r = travasDoCartao({ ...base, numeros: { beneficio_melhor_caso: R('beneficio_melhor_caso', 100) } })
    expect(r.join()).toMatch(/sem o pior caso/)
  })

  it('pior caso diferente de menos o custo máximo, ou teto zero, reprova', () => {
    const torto = {
      beneficio_pior_caso: R('beneficio_pior_caso', -100),
      beneficio_custo_maximo_semana: R('beneficio_custo_maximo_semana', 450),
    }
    expect(travasDoCartao({ ...base, numeros: torto }).join()).toMatch(/custo máximo com sinal negativo/)
    const semTeto = {
      beneficio_pior_caso: R('beneficio_pior_caso', 0),
      beneficio_custo_maximo_semana: R('beneficio_custo_maximo_semana', 0),
    }
    expect(travasDoCartao({ ...base, numeros: semTeto }).join()).toMatch(/maior que zero/)
  })

  it('o melhor caso não aparece no texto sem o pior caso ao lado', () => {
    const numeros = {
      beneficio_melhor_caso: R('beneficio_melhor_caso', 300),
      beneficio_pior_caso: R('beneficio_pior_caso', -450),
      beneficio_custo_maximo_semana: R('beneficio_custo_maximo_semana', 450),
    }
    const so = { ...base, numeros, fraseComMarcador: 'Na melhor semana sobra {{beneficio_melhor_caso}}.' }
    expect(travasDoCartao(so).join()).toMatch(/melhor caso sem o pior caso/)
    const junto = { ...so, fraseComMarcador: 'Sobra até {{beneficio_melhor_caso}}; no pior, {{beneficio_pior_caso}}.' }
    expect(travasDoCartao(junto)).toEqual([])
  })

  it('o cartão de horário da Cantina leva o pior caso e o custo máximo', () => {
    const { entrada } = montarSemana(casas.cantina, HOJE)
    const horario = entrada.cartoes.find((c) => c.variante === 'horario_vazio')!
    expect(horario.numeros.beneficio_pior_caso.valor).toBe(-horario.numeros.beneficio_custo_maximo_semana.valor)
    expect(horario.numeros.beneficio_custo_maximo_semana.valor).toBeGreaterThan(0)
    // E o cenário, que é escolha do dono, não chega ao agente.
    expect(horario.numeros).not.toHaveProperty('beneficio_cenario_semana')
  })
})

describe('§7.2 — dado curto não dá veredito', () => {
  it('veredito sem o intervalo de f no dicionário reprova', () => {
    expect(vereditoSemDado('O cupom funcionou.', {})).toEqual(['funcionou'])
    const comF = {
      controle_f_baixo: nomear('controle_f_baixo', 0.1, 'probabilidade', 2, 'f baixo'),
      controle_f_alto: nomear('controle_f_alto', 0.3, 'probabilidade', 2, 'f alto'),
    }
    expect(vereditoSemDado('O cupom funcionou.', comF)).toEqual([])
  })

  it('o Café, sem histórico medido, reprova um texto que dá veredito', () => {
    const { entrada } = montarSemana(casas.cafe, HOJE)
    const r = textoReserva(entrada)
    r.cartoes[0].frase_abertura = 'A semana passada deu certo e vale repetir a mesma ação agora.'
    const c = conferirResposta(JSON.stringify(r), entrada)
    expect(c.ok).toBe(false)
    if (!c.ok) expect(c.achados.map((a) => a.detalhe).join()).toMatch(/veredito "deu certo"/)
  })
})

describe('no banco (PGlite)', () => {
  let db: PGlite
  beforeAll(async () => {
    db = new PGlite()
    await aplicarMigrations(db)
    await semearCasas(db)
  })
  afterAll(async () => {
    await db.close()
  })

  async function inserir(campos: { autonomia: string; beneficio: string | null; fonte: string; modelo: string | null }) {
    const casa = await casaPorSlug(db, 'cantina-do-bairro')
    return db.query(
      `insert into acao (restaurante_id, semana_iso, ordem, frente, autonomia, beneficio_proposto,
                         frase_abertura, fichas_citadas, numeros_citados, numeros, fonte_texto, versao_prompt, modelo)
       values ($1, '2030-W01', 1, 'cartela', $2, $3::jsonb, 'frase', '[]', '[]', '{}', $4, 'teste', $5)`,
      [casa!.id, campos.autonomia, campos.beneficio, campos.fonte, campos.modelo]
    )
  }

  it('benefício proposto em cartão da IA é barrado pelo banco', async () => {
    await expect(
      inserir({ autonomia: 'ia_sozinha', beneficio: '{"tipo":"cartela"}', fonte: 'reserva', modelo: null })
    ).rejects.toThrow(/ck_autonomia_beneficio/)
  })

  it('texto do modelo sem modelo, ou reserva com modelo, é barrado pelo banco', async () => {
    await expect(inserir({ autonomia: 'dono_decide', beneficio: null, fonte: 'modelo', modelo: null })).rejects.toThrow(
      /ck_modelo_da_fonte/
    )
    await expect(
      inserir({ autonomia: 'dono_decide', beneficio: null, fonte: 'reserva', modelo: 'modelo-de-teste' })
    ).rejects.toThrow(/ck_modelo_da_fonte/)
  })

  it('o Bistrô, abaixo do equilíbrio no histórico do banco, para a frente e vai para o retorno', async () => {
    const casa = (await casaPorSlug(db, 'bistro-da-vila'))!
    const dados = await lerDadosDaCasa(db, casa, SEMANA_DO_SEED)
    const { leitura, eleitas } = montarSemana(dados, HOJE)
    const medido = leitura.beneficios.find((b) => b.semanasAbaixoDoEquilibrio >= SEMANAS_ABAIXO_PARA_PARAR)
    expect(medido).toBeDefined()
    expect(eleitas.map((e) => e.frente)).toContain('retorno')
    // E o mesmo vale lendo do gerador, sem banco.
    expect(montarSemana(casas.bistro, HOJE).eleitas.map((e) => e.frente)).toEqual(eleitas.map((e) => e.frente))
  })
})
