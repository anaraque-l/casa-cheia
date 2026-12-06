// tests/motor/cartela.test.ts — as invariantes da §4.2 da spec

import { describe, it, expect } from 'vitest'
import {
  lerCartela,
  selosAposTroca,
  trocarCartela,
  type Distribuicao
} from '../../lib/motor/cartela'
import { NOMES_DE_NUMERO } from '../../lib/motor/tipos'

// A distribuição da Cantina da proposta: 61/38/22/15/12 = 148 ativos, cartela de 6.
const cantina: Distribuicao = [
  { selos: 1, clientes: 61 },
  { selos: 2, clientes: 38 },
  { selos: 3, clientes: 22 },
  { selos: 4, clientes: 15 },
  { selos: 5, clientes: 12 }
]

describe('lerCartela', () => {
  it('148 ativos, 12 a um do prêmio, cartela de 6', () => {
    const r = lerCartela(cantina, 6)
    expect(r.ativos).toBe(148)
    expect(r.aUmDoPremio).toBe(12)
    expect(r.numeros.cartela_ativos.valor).toBe(148)
    expect(r.numeros.cartela_a_um_do_premio.valor).toBe(12)
    expect(r.numeros.cartela_total_selos.valor).toBe(6)
  })
  it('sem ninguém em total−1, a um do prêmio é zero', () => {
    expect(lerCartela([{ selos: 1, clientes: 3 }], 6).aUmDoPremio).toBe(0)
  })
  it('selo fora de 1..total−1 lança', () => {
    expect(() => lerCartela([{ selos: 6, clientes: 1 }], 6)).toThrow()
    expect(() => lerCartela([{ selos: 0, clientes: 1 }], 6)).toThrow()
  })
  it('toda chave está em NOMES_DE_NUMERO', () => {
    for (const k of Object.keys(lerCartela(cantina, 6).numeros)) {
      expect(NOMES_DE_NUMERO as readonly string[]).toContain(k)
    }
  })
})

describe('§4.2, Inv. 1: as duas tabelas escritas à mão', () => {
  it('de 6 para 5: 1→1, 2→2, 3→3, 4→4, 5→4', () => {
    const esperado = [1, 2, 3, 4, 4]
    esperado.forEach((novo, i) => expect(selosAposTroca(i + 1, 6, 5)).toBe(novo))
  })
  it('de 6 para 8: 1→3, 2→4, 3→5, 4→6, 5→7', () => {
    const esperado = [3, 4, 5, 6, 7]
    esperado.forEach((novo, i) => expect(selosAposTroca(i + 1, 6, 8)).toBe(novo))
  })
})

describe('§4.2, Inv. 2: varredura de 3 a 12', () => {
  it('ninguém fica mais longe do prêmio e ninguém ganha sem visitar', () => {
    for (let antigo = 3; antigo <= 12; antigo++) {
      for (let novo = 3; novo <= 12; novo++) {
        for (let selos = 1; selos <= antigo - 1; selos++) {
          const n = selosAposTroca(selos, antigo, novo)
          expect(novo - n).toBeLessThanOrEqual(antigo - selos)
          expect(n).toBeLessThanOrEqual(novo - 1)
          expect(n).toBeGreaterThanOrEqual(1)
        }
      }
    }
  })
})

describe('§4.2, Inv. 3: a troca conserva clientes', () => {
  it('Cantina de 6 para 5: 148 antes e 148 depois, com 4 e 5 fundidos', () => {
    const t = trocarCartela(cantina, 6, 5)
    expect(t.ninguemMaisLonge).toBe(true)
    // 4→4 (15) e 5→4 (12) caem no mesmo selo: 27
    expect(t.nova).toEqual([
      { selos: 1, clientes: 61 },
      { selos: 2, clientes: 38 },
      { selos: 3, clientes: 22 },
      { selos: 4, clientes: 27 }
    ])
    expect(t.nova.reduce((s, x) => s + x.clientes, 0)).toBe(148)
  })
  it('de 6 para 8 conserva e o total novo aparece nos números', () => {
    const t = trocarCartela(cantina, 6, 8)
    expect(t.nova.reduce((s, x) => s + x.clientes, 0)).toBe(148)
    expect(t.nova).toEqual([
      { selos: 3, clientes: 61 },
      { selos: 4, clientes: 38 },
      { selos: 5, clientes: 22 },
      { selos: 6, clientes: 15 },
      { selos: 7, clientes: 12 }
    ])
    expect(t.numeros.cartela_total_selos.valor).toBe(8)
    expect(t.numeros.cartela_a_um_do_premio.valor).toBe(12)
    expect(t.numeros.cartela_ativos.valor).toBe(148)
  })
})
