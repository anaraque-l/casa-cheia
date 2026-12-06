// tests/motor/horarios.test.ts — as invariantes da §4.3 da spec

import { describe, it, expect } from 'vitest'
import { lerHorarios, type Mapa } from '../../lib/motor/horarios'
import { LIMITE_VAZIO } from '../../lib/motor/padroes'
import { NOMES_DE_NUMERO } from '../../lib/motor/tipos'

// Almoço e jantar da §4.3, de segunda a domingo, como a grade da proposta.
// O `diaSemana` do motor segue o JavaScript (0 é domingo), daí o `(d + 1) % 7`.
const ALMOCO = [18, 15, 17, 19, 26, 38, 41]
const JANTAR = [9, 6, 8, 14, 33, 44, 21]
const mapa = (k = 1): Mapa => [
  ...ALMOCO.map((c, d) => ({ diaSemana: (d + 1) % 7, periodo: 'almoco' as const, checkins: c * k })),
  ...JANTAR.map((c, d) => ({ diaSemana: (d + 1) % 7, periodo: 'jantar' as const, checkins: c * k }))
]

describe('§4.3, Inv. 1: o caso da tela', () => {
  it('a constante é 0,5', () => expect(LIMITE_VAZIO).toBe(0.5))

  const r = lerHorarios(mapa(6), 6)
  it('mediana 18,5 e limite 9,25', () => {
    expect(r.numeros.horarios_mediana_checkins.valor).toBe(18.5)
    expect(r.numeros.horarios_limite_vazio_checkins.valor).toBe(9.25)
  })
  it('vazios: segunda, terça e quarta no jantar (9, 6 e 8)', () => {
    expect(r.vazios).toEqual([
      { diaSemana: 1, periodo: 'jantar' },
      { diaSemana: 2, periodo: 'jantar' },
      { diaSemana: 3, periodo: 'jantar' }
    ])
  })
  it('cheios: média na mediana ou acima', () => {
    expect(r.cheios).toEqual([
      { diaSemana: 0, periodo: 'almoco' },
      { diaSemana: 4, periodo: 'almoco' },
      { diaSemana: 5, periodo: 'almoco' },
      { diaSemana: 6, periodo: 'almoco' },
      { diaSemana: 0, periodo: 'jantar' },
      { diaSemana: 5, periodo: 'jantar' },
      { diaSemana: 6, periodo: 'jantar' }
    ])
  })
  it('o resultado não depende de quantas semanas somaram o mapa', () => {
    expect(lerHorarios(mapa(4), 4).vazios).toEqual(r.vazios)
  })
  it('o limite é estrito: média igual ao limite não é vazio', () => {
    const m: Mapa = [
      { diaSemana: 0, periodo: 'almoco', checkins: 10 },
      { diaSemana: 1, periodo: 'almoco', checkins: 20 },
      { diaSemana: 2, periodo: 'almoco', checkins: 5 } // mediana 10, limite 5
    ]
    expect(lerHorarios(m, 3).vazios).toEqual([])
  })
})

describe('§4.3, Inv. 2: poucas semanas não decidem', () => {
  it('com 2 semanas, vazios volta vazio e falta 1 semana', () => {
    const r = lerHorarios(mapa(2), 2)
    expect(r.vazios).toEqual([])
    expect(r.cheios).toEqual([])
    expect(r.numeros.horarios_semanas_faltantes.valor).toBe(1)
  })
  it('com 1 semana, faltam 2; com 3 não falta nenhuma', () => {
    expect(lerHorarios(mapa(1), 1).numeros.horarios_semanas_faltantes.valor).toBe(2)
    expect(lerHorarios(mapa(3), 3).numeros.horarios_semanas_faltantes.valor).toBe(0)
    expect(lerHorarios(mapa(3), 3).vazios).toHaveLength(3)
  })
})

describe('§4.3, Inv. 3: check-in não é ocupação', () => {
  it('todo rótulo diz check-ins e nenhum diz mesas ou lotação', () => {
    for (const semanas of [1, 6]) {
      const { numeros } = lerHorarios(mapa(semanas), semanas)
      for (const n of Object.values(numeros)) {
        expect(n.rotulo).toContain('check-ins')
        expect(n.rotulo.toLowerCase()).not.toMatch(/mesa|lota|ocupa/)
      }
    }
  })
  it('toda chave está em NOMES_DE_NUMERO', () => {
    for (const k of Object.keys(lerHorarios(mapa(6), 6).numeros)) {
      expect(NOMES_DE_NUMERO as readonly string[]).toContain(k)
    }
  })
})

describe('entrada inválida', () => {
  it('mapa vazio e semanas ≤ 0 lançam', () => {
    expect(() => lerHorarios([], 6)).toThrow()
    expect(() => lerHorarios(mapa(6), 0)).toThrow()
  })
})
