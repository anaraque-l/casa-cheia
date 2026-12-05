// tests/motor/unidade.test.ts — as cinco invariantes da §3.2 da spec (B11)

import { describe, it, expect } from 'vitest'
import {
  paraPessoas,
  paraComandas,
  ticketPorPessoa,
  normalizarSerie,
  ErroUnidade
} from '../../lib/motor/unidade'
import type { Medida } from '../../lib/motor/tipos'

describe('§3.2, conversão de unidade', () => {
  it('Inv. 1: comanda vira pessoa pelo fator; pessoa não é tocada', () => {
    expect(paraPessoas({ valor: 40, unidade: 'comanda' }, { pessoasPorComanda: 2.5 }))
      .toBe(100)
    // qualquer que seja o fator, uma medida já em pessoa sai igual
    expect(paraPessoas({ valor: 40, unidade: 'pessoa' }, { pessoasPorComanda: 2.5 }))
      .toBe(40)
    expect(paraPessoas({ valor: 40, unidade: 'pessoa' }, { pessoasPorComanda: 9 }))
      .toBe(40)
  })

  it('Inv. 2: ticket em comanda é dividido; ticket em pessoa não', () => {
    expect(ticketPorPessoa({ valor: 60, unidade: 'comanda' }, { pessoasPorComanda: 2 }))
      .toBe(30)
    expect(ticketPorPessoa({ valor: 60, unidade: 'pessoa' }, { pessoasPorComanda: 2 }))
      .toBe(60)
  })

  it('Inv. 3: ida e volta fecha dentro de 1e-9', () => {
    const f = { pessoasPorComanda: 2.37 }
    for (const valor of [1, 7, 40, 123, 1999]) {
      const m: Medida = { valor, unidade: 'comanda' }
      const volta = paraComandas({ valor: paraPessoas(m, f), unidade: 'pessoa' }, f)
      expect(Math.abs(volta - m.valor)).toBeLessThan(1e-9)
    }
  })

  it('Inv. 4: fator ≤ 0 lança ErroUnidade', () => {
    const m: Medida = { valor: 10, unidade: 'comanda' }
    expect(() => paraPessoas(m, { pessoasPorComanda: 0 })).toThrow(ErroUnidade)
    expect(() => paraPessoas(m, { pessoasPorComanda: -1 })).toThrow(ErroUnidade)
    expect(() => paraPessoas(m, { pessoasPorComanda: NaN })).toThrow(ErroUnidade)
  })

  it('Inv. 4: medida sem unidade lança em tempo de execução', () => {
    // montada à mão, porque o tipo impede escrever isto normalmente
    const semUnidade = { valor: 10 } as unknown as Medida
    expect(() => paraPessoas(semUnidade, { pessoasPorComanda: 2 })).toThrow(ErroUnidade)

    const unidadeInventada = { valor: 10, unidade: 'mesa' } as unknown as Medida
    expect(() => paraPessoas(unidadeInventada, { pessoasPorComanda: 2 }))
      .toThrow(ErroUnidade)
  })

  it('Inv. 5: série mista sai toda em pessoa, com os números escritos à mão', () => {
    const linhas: Medida[] = [
      { valor: 40, unidade: 'comanda' },  // 40 × 2,5 = 100
      { valor: 12, unidade: 'pessoa' },   // 12
      { valor: 20, unidade: 'comanda' },  // 20 × 2,5 = 50
      { valor: 30, unidade: 'pessoa' },   // 30
      { valor: 8, unidade: 'comanda' }    //  8 × 2,5 = 20
    ]
    expect(normalizarSerie(linhas, { pessoasPorComanda: 2.5 }))
      .toEqual([100, 12, 50, 30, 20])
  })
})
