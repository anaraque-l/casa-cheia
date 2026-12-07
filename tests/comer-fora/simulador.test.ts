// O determinismo do simulador: a mesma ação dá sempre o mesmo resultado, hoje
// e na apresentação. Sem `Math.random` e sem relógio escondido.

import { describe, expect, it } from 'vitest'

import { simularEventos } from '../../lib/comer-fora/simulador'

const PRIMEIRO_DIA = '2026-12-08'

describe('simularEventos', () => {
  it('repete o resultado da mesma ação', () => {
    const uma = simularEventos({ acaoId: 'acao_3f9c1a7b2e04', primeiroDia: PRIMEIRO_DIA })
    const outra = simularEventos({ acaoId: 'acao_3f9c1a7b2e04', primeiroDia: PRIMEIRO_DIA })
    expect(outra).toEqual(uma)
  })

  it('dá resultados diferentes para ações diferentes', () => {
    const uma = simularEventos({ acaoId: 'acao_3f9c1a7b2e04', primeiroDia: PRIMEIRO_DIA })
    const outra = simularEventos({ acaoId: 'acao_a1b2c3d4e5f6', primeiroDia: PRIMEIRO_DIA })
    expect(outra).not.toEqual(uma)
  })

  it('cobre sete dias nos dois turnos', () => {
    const linhas = simularEventos({ acaoId: 'acao_3f9c1a7b2e04', primeiroDia: PRIMEIRO_DIA })
    expect(linhas).toHaveLength(14)
    expect(new Set(linhas.map((l) => `${l.data}|${l.periodo}`)).size).toBe(14)
    expect(linhas[0].data).toBe(PRIMEIRO_DIA)
    expect(linhas.at(-1)?.data).toBe('2026-12-14')
  })

  it('respeita as regras que o contrato do produto cobra', () => {
    const linhas = simularEventos({ acaoId: 'acao_a1b2c3d4e5f6', primeiroDia: PRIMEIRO_DIA })
    for (const l of linhas) {
      expect(Number.isInteger(l.visitasTratados)).toBe(true)
      expect(l.elegiveisTratados).toBeGreaterThan(0)
      expect(l.elegiveisControle).toBeGreaterThan(0)
      expect(l.resgates).toBeLessThanOrEqual(l.visitasTratados)
      expect(l.visitasTratados).toBeLessThanOrEqual(l.elegiveisTratados)
      expect(l.visitasControle).toBeLessThanOrEqual(l.elegiveisControle)
    }
  })
})
