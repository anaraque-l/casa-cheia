// tests/dados/contrato.test.ts
//
// O contrato do dado da semana: o que não cumpre não vira cartão.

import { describe, expect, it } from 'vitest'
import { SemanaIso, conferirContrato } from '../../lib/dados/contrato'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { HOJE, casasDeExemplo } from '../agente/semana-de-exemplo'

describe('o contrato da semana', () => {
  it('as quatro casas de exemplo cumprem o contrato', () => {
    for (const [nome, dados] of Object.entries(casasDeExemplo())) {
      const r = conferirContrato(dados)
      expect(r, nome).toEqual({ valido: true })
    }
  })

  it('semana ISO', () => {
    expect(SemanaIso.safeParse('2026-W49').success).toBe(true)
    expect(SemanaIso.safeParse('2026-49').success).toBe(false)
    expect(SemanaIso.safeParse('2026-W54').success).toBe(false)
  })

  const base = casasDeExemplo().cantina

  it('contagem negativa reprova, com o campo dito', () => {
    const r = conferirContrato({
      ...base,
      cartela: { ...base.cartela!, distribuicao: [{ selos: 1, clientes: -3 }] },
    })
    expect(r.valido).toBe(false)
    if (!r.valido) expect(r.problemas.map((p) => p.campo)).toContain('cartela.distribuicao.0.clientes')
  })

  it('margem fora de 0..1 reprova', () => {
    expect(conferirContrato({ ...base, margem: 35 }).valido).toBe(false)
  })

  it('mais resgates do que visitas de quem recebeu reprova', () => {
    const r = conferirContrato({
      ...base,
      historico: [
        {
          frente: 'horario_vazio',
          beneficio: null,
          semanas: [{ elegiveisTratados: 10, visitasTratados: 2, elegiveisControle: 10, visitasControle: 1, resgates: 5 }],
        },
      ],
    })
    expect(r.valido).toBe(false)
  })

  it('reúne todos os problemas, não para no primeiro', () => {
    const r = conferirContrato({ ...base, margem: 2, ticket: { valor: -10, unidade: 'pessoa' } })
    expect(r.valido).toBe(false)
    if (!r.valido) expect(r.problemas.length).toBeGreaterThanOrEqual(2)
  })

  it('dado fora do contrato não vira cartão: a semana sai vazia, com o problema escrito', () => {
    const s = montarSemana({ ...base, margem: 2 }, HOJE)
    expect(s.entrada.cartoes).toEqual([])
    expect(s.eleitas).toEqual([])
    expect(s.problemasDoDado.map((p) => p.campo)).toContain('margem')
  })

  it('dado no contrato sai sem problema', () => {
    expect(montarSemana(base, HOJE).problemasDoDado).toEqual([])
  })
})
