// tests/motor/padroes.test.ts
//
// Os padrões não são "números de mercado": são valores com fonte, e alguns
// deles com limite que o produto precisa respeitar. Estes testes travam o que
// a pesquisa de 05/12/2026 estabeleceu, para que ninguém afrouxe sem perceber.

import { describe, it, expect } from 'vitest'
import {
  CMV_PADRAO_POR_FORMATO,
  CMV_FAIXA_OBSERVADA,
  K_EFEITO_MINIMO,
  K_T_POR_PARES,
  pisoDoPValor,
  JANELAS_DE_RETORNO_DIAS
} from '../../lib/motor/padroes'

describe('piso do p-valor do teste pareado', () => {
  it('é 2^(1-n), e com 3, 4 ou 5 pares nunca cruza 0,05', () => {
    expect(pisoDoPValor(3)).toBeCloseTo(0.25, 10)
    expect(pisoDoPValor(4)).toBeCloseTo(0.125, 10)
    expect(pisoDoPValor(5)).toBeCloseTo(0.0625, 10)

    for (const pares of [1, 2, 3, 4, 5]) {
      expect(pisoDoPValor(pares)).toBeGreaterThan(0.05)
    }
  })

  it('a partir de 6 pares existe resultado abaixo de 0,05', () => {
    expect(pisoDoPValor(6)).toBeCloseTo(0.03125, 10)
    expect(pisoDoPValor(6)).toBeLessThan(0.05)
    expect(pisoDoPValor(8)).toBeCloseTo(0.0078125, 10)
  })

  it('entrada absurda não devolve número bonito', () => {
    expect(pisoDoPValor(0)).toBe(1)
    expect(pisoDoPValor(-3)).toBe(1)
    expect(pisoDoPValor(2.5)).toBe(1)
  })
})

describe('efeito mínimo detectável', () => {
  it('k da normal é z(0,975) + z(0,80), arredondado a 2,8', () => {
    const z975 = 1.959964
    const z80 = 0.841621
    expect(z975 + z80).toBeCloseTo(2.8016, 3)
    expect(K_EFEITO_MINIMO).toBe(2.8)
  })

  it('o multiplicador da t é maior que o da normal em todo n pequeno', () => {
    for (const [pares, k] of Object.entries(K_T_POR_PARES)) {
      expect(k).toBeGreaterThan(K_EFEITO_MINIMO)
      expect(Number(pares)).toBeGreaterThan(0)
    }
  })

  it('o multiplicador da t cai conforme os pares crescem', () => {
    expect(K_T_POR_PARES[4]).toBeGreaterThan(K_T_POR_PARES[6])
    expect(K_T_POR_PARES[6]).toBeGreaterThan(K_T_POR_PARES[8])
  })
})

describe('CMV padrão por formato de serviço', () => {
  it('todo padrão cai dentro da faixa observada na fonte', () => {
    for (const cmv of Object.values(CMV_PADRAO_POR_FORMATO)) {
      expect(cmv).toBeGreaterThanOrEqual(CMV_FAIXA_OBSERVADA.minimo)
      expect(cmv).toBeLessThanOrEqual(CMV_FAIXA_OBSERVADA.maximo)
    }
  })

  it('todo padrão é fração entre 0 e 1, como o ck_cmv do banco exige', () => {
    for (const cmv of Object.values(CMV_PADRAO_POR_FORMATO)) {
      expect(cmv).toBeGreaterThan(0)
      expect(cmv).toBeLessThan(1)
    }
  })

  it('a dispersão da fonte é maior que a diferença entre as categorias', () => {
    // é o motivo de o padrão ser ponto de partida e não referência
    const valores = Object.values(CMV_PADRAO_POR_FORMATO)
    const entreCategorias = Math.max(...valores) - Math.min(...valores)
    const dentroDaFonte = CMV_FAIXA_OBSERVADA.maximo - CMV_FAIXA_OBSERVADA.minimo
    expect(dentroDaFonte).toBeGreaterThan(entreCategorias)
  })
})

describe('janelas de retorno', () => {
  it('são três, e nenhuma é eleita como a janela', () => {
    expect([...JANELAS_DE_RETORNO_DIAS]).toEqual([30, 60, 90])
  })
})
