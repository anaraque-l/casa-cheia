// tests/db/semana-da-tela.test.ts — a semana gravada pelo agente, no formato da tela
//
// A semana sai do banco depois do pré-cálculo (no reserva, sem rede). O teste
// prova que cabe no contrato que a tela da semana e o "Entender esta ação" já
// leem, e que o texto que chega ao dono não fala de bastidor.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas } from '../../scripts/seed'
import { preCalcular } from '../../scripts/pre-calcular'
import { casaPorSlug } from '../../lib/db/leitura'
import { diagnosticoParaODono, inicioDoEditor, semanaParaTela, type SemanaDaTela } from '../../lib/db/telas'
import type { CasaLida } from '../../lib/db/leitura'
import { oportunidadeDaAcao } from '../../lib/agente/oportunidade'
import { acaoDoCartao } from '../../logica/oportunidade-do-cartao'
import { fichasDoCartao } from '../../logica/fichas-do-cartao'

let db: PGlite
const semanas: Record<string, SemanaDaTela> = {}

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
  await preCalcular(db, { hoje: '2026-12-06' })
  for (const slug of ['cantina-do-bairro', 'cafe-da-praca', 'bistro-da-vila']) {
    semanas[slug] = await semanaParaTela(db, (await casaPorSlug(db, slug))!)
  }
}, 60_000)

afterAll(async () => {
  await db.close()
})

const JARGAO = /F-[A-Z]+-\d|§|\bspec\b|\bmotor\b|\bfrentes?\b/i

describe('semana para a tela', () => {
  it('cada casa chega com as ações que o pré-cálculo gravou, na ordem', () => {
    expect(semanas['cantina-do-bairro'].cartoes.map((c) => c.variante)).toEqual([
      'perto_do_premio',
      'troca',
      'horario_vazio'
    ])
    expect(semanas['cafe-da-praca'].cartoes.map((c) => c.variante)).toEqual(['troca', 'salao'])
    expect(semanas['bistro-da-vila'].cartoes.map((c) => c.variante)).toEqual([
      'perto_do_premio',
      'salao',
      'retorno'
    ])
  })

  it('todo número citado e o pior caso estão no dicionário da casa', () => {
    for (const s of Object.values(semanas)) {
      for (const c of s.cartoes) {
        for (const chave of c.numerosCitados) expect(s.numeros[chave], chave).toBeDefined()
        if (c.chavePiorCaso) expect(s.numeros[c.chavePiorCaso]).toBeDefined()
      }
    }
  })

  it('o pior caso aparece no cupom de horário vazio, e não no retorno, que não propõe gastar', () => {
    const horario = semanas['cantina-do-bairro'].cartoes.find((c) => c.frente === 'horario_vazio')!
    expect(horario.chavePiorCaso).toBe('beneficio_pior_caso')
    const retorno = semanas['bistro-da-vila'].cartoes.find((c) => c.frente === 'retorno')!
    expect(retorno.chavePiorCaso).toBeNull()
  })

  it('o texto que chega ao dono não fala de motor, frente, ficha nem spec', () => {
    for (const s of Object.values(semanas)) {
      expect(s.diagnostico).not.toMatch(JARGAO)
      expect(s.diagnostico.length).toBeGreaterThan(0)
      for (const c of s.cartoes) {
        expect(c.regraDoMotor).not.toMatch(JARGAO)
        expect(c.regraDoMotor).not.toMatch(/\d/)
      }
    }
  })

  it('o Café, com uma semana de check-in, diz quantas semanas faltam para ler os horários', () => {
    const cafe = semanas['cafe-da-praca']
    expect(cafe.aindaNaoSei).toHaveLength(1)
    const chave = cafe.aindaNaoSei[0].chaveSemanasFaltantes!
    expect(cafe.numeros[chave].valor).toBe(2)
    expect(semanas['cantina-do-bairro'].aindaNaoSei).toEqual([])
  })

  it('a faixa de abertura tem no máximo seis números, todos do dicionário e nenhum zerado', () => {
    for (const s of Object.values(semanas)) {
      expect(s.destaques!.length).toBeGreaterThan(0)
      expect(s.destaques!.length).toBeLessThanOrEqual(6)
      for (const d of s.destaques!) expect(s.numeros[d.chave].valor).not.toBe(0)
    }
    const bistro = semanas['bistro-da-vila'].destaques!
    expect(bistro[0]).toMatchObject({ chave: 'resultado_valor_final', alerta: true })
  })

  it('cada cartão monta o "Entender esta ação" sem lançar', () => {
    for (const s of Object.values(semanas)) {
      for (const c of s.cartoes) {
        expect(() => oportunidadeDaAcao(acaoDoCartao(c, s.numeros))).not.toThrow()
        expect(() => fichasDoCartao(c.frente, c.fichasCitadas)).not.toThrow()
      }
    }
  })
})

describe('diagnóstico para o dono', () => {
  it('tira a frase de bastidor e troca frente por ação', () => {
    expect(
      diagnosticoParaODono(
        'Esta semana há três frentes para você olhar. Os números vêm das contas do motor sobre os dados da casa, e nada sai sem a sua aprovação.'
      )
    ).toBe('')
  })

  it('a semana abre com uma chamada que cita o prêmio e o garçom', () => {
    const cantina = semanas['cantina-do-bairro'].diagnostico
    expect(cantina).toMatch(/a uma visita de ganhar/)
    expect(cantina).toMatch(/garçom/)
    expect(cantina).not.toMatch(/para você olhar/)
    expect(semanas['bistro-da-vila'].diagnostico).toMatch(/^O benefício ligado está custando mais do que traz/)
  })

  it('a casa no começo não diz que é cedo depois de ter horários', () => {
    const chaves = semanas['cantina-do-bairro'].destaques!.map((d) => d.chave)
    expect(chaves).not.toContain('casa_semanas_de_uso')
    expect(chaves).toContain('cartela_uma_visita')
  })
})

describe('início do editor de benefício', () => {
  const base: CasaLida = {
    id: 'x',
    slug: 'x',
    nome: 'Casa',
    margem: 0.3,
    ticketMedio: 70,
    ticketUnidade: 'pessoa',
    permissaoAtiva: true
  }

  it('abre com o ticket por pessoa e a margem em porcentagem que a casa informou', () => {
    expect(inicioDoEditor(base)).toEqual({ ticket: 70, margemPct: 30 })
  })

  it('sem margem, sem ticket ou com ticket por comanda, o editor abre com os próprios valores', () => {
    expect(inicioDoEditor({ ...base, margem: null })).toBeNull()
    expect(inicioDoEditor({ ...base, ticketMedio: null })).toBeNull()
    expect(inicioDoEditor({ ...base, ticketUnidade: 'comanda' })).toBeNull()
  })

  it('as casas do seed chegam com ticket e margem', async () => {
    for (const slug of ['cantina-do-bairro', 'cafe-da-praca', 'bistro-da-vila']) {
      expect(inicioDoEditor((await casaPorSlug(db, slug))!), slug).not.toBeNull()
    }
  })
})
