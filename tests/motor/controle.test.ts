// tests/motor/controle.test.ts — as invariantes 1 a 3 da §4.5 da spec
//
// A Inv. 4 (calibragem do intervalo) é o eval E1, e roda em tests/evals/.

import { describe, it, expect } from 'vitest'
import { estimarF, veredito, valorFinal } from '../../lib/motor/controle'
import { NOMES_DE_NUMERO } from '../../lib/motor/tipos'

// 400 tratados que visitaram 240 vezes (0,60) contra 100 de controle com 40
// (0,40): a diferença é 0,20 e as visitas a mais são 0,20 × 400 = 80.
const forte = {
  elegiveisTratados: 400,
  visitasTratados: 240,
  elegiveisControle: 100,
  visitasControle: 40,
  resgates: 100
}

describe('a conta das visitas a mais', () => {
  const r = estimarF(forte)
  it('(0,60 − 0,40) × 400 = 80 visitas a mais', () => {
    expect(r.visitasAMais).toBeCloseTo(80, 10)
    expect(r.numeros.controle_visitas_a_mais.valor).toBeCloseTo(80, 10)
  })
  it('f é 80 ÷ 100 = 0,80, dentro do intervalo', () => {
    expect(r.f).not.toBeNull()
    expect(r.f!.confianca).toBe(0.9)
    expect(r.f!.baixo).toBeLessThan(0.8)
    expect(r.f!.alto).toBeGreaterThan(0.8)
    expect(r.f!.baixo).toBeGreaterThanOrEqual(0)
    expect(r.f!.alto).toBeLessThanOrEqual(1)
  })
  it('é determinística, sem bootstrap', () => {
    expect(estimarF(forte)).toEqual(estimarF(forte))
  })
  it('toda chave está em NOMES_DE_NUMERO', () => {
    for (const k of Object.keys(r.numeros)) {
      expect(NOMES_DE_NUMERO as readonly string[]).toContain(k)
    }
  })
})

describe('§4.5, Inv. 1: o veredito', () => {
  it('acima do equilíbrio quando o limite baixo passa dele', () => {
    const r = estimarF(forte)
    expect(veredito(r.f, 0.3)).toBe('acima_do_equilibrio')
  })
  it('abaixo quando o limite alto fica embaixo dele', () => {
    // efeito pequeno: 0,51 contra 0,40, f de 0,44 e intervalo que fecha antes de 0,9
    const r = estimarF({ ...forte, visitasTratados: 204 })
    expect(r.f!.alto).toBeLessThan(0.9)
    expect(veredito(r.f, 0.9)).toBe('abaixo_do_equilibrio')
  })
  it('no meio, ainda não sei', () => {
    const r = estimarF(forte)
    expect(veredito(r.f, 0.8)).toBe('ainda_nao_sei')
  })
  it('sem f, ainda não sei', () => {
    expect(veredito(null, 0.5)).toBe('ainda_nao_sei')
  })
})

describe('§4.5, Inv. 2: poucos dados', () => {
  it('menos de 30 elegíveis no controle dá f nulo', () => {
    const r = estimarF({ ...forte, elegiveisControle: 29, visitasControle: 12 })
    expect(r.f).toBeNull()
    expect(veredito(r.f, 0.5)).toBe('ainda_nao_sei')
  })
  it('exatamente 30 já decide', () => {
    expect(estimarF({ ...forte, elegiveisControle: 30, visitasControle: 12 }).f).not.toBeNull()
  })
  it('sem resgate não há f', () => {
    expect(estimarF({ ...forte, resgates: 0 }).f).toBeNull()
  })
  it('as semanas acumuladas aparecem e valem 1 por omissão', () => {
    expect(estimarF(forte).numeros.controle_semanas_acumuladas.valor).toBe(1)
    expect(
      estimarF({ ...forte, semanasAcumuladas: 3 }).numeros.controle_semanas_acumuladas.valor
    ).toBe(3)
  })
})

describe('§4.5, Inv. 3: sem efeito', () => {
  it('taxas iguais: zero visitas a mais e o valor final é −resgates × c', () => {
    const r = estimarF({
      elegiveisTratados: 400,
      visitasTratados: 200,
      elegiveisControle: 100,
      visitasControle: 50,
      resgates: 100
    })
    expect(r.visitasAMais).toBeCloseTo(0, 10)
    expect(r.f!.baixo).toBe(0)
    const v = valorFinal(r.visitasAMais, 21, 100, 15)
    expect(v.numeros.resultado_valor_final.valor).toBeCloseTo(-1500, 10)
    expect(v.numeros.resultado_valor_final.formatado).toBe('-R$ 1.500,00')
  })
})

describe('valorFinal', () => {
  it('80 × 21 − 100 × 15 = 180', () => {
    const v = valorFinal(80, 21, 100, 15)
    expect(v.numeros.resultado_valor_final.valor).toBeCloseTo(180, 10)
    expect(v.numeros.resultado_valor_final.unidade).toBe('BRL')
  })
  it('entrada torta lança em vez de supor', () => {
    expect(() => valorFinal(Number.NaN, 21, 100, 15)).toThrow()
    expect(() => valorFinal(80, 21, -1, 15)).toThrow()
  })
})

describe('f fica preso em [0, 1]', () => {
  it('controle melhor que tratados dá f zero, não negativo', () => {
    const r = estimarF({ ...forte, visitasTratados: 100 })
    expect(r.visitasAMais).toBeLessThan(0)
    expect(r.f!.baixo).toBe(0)
    expect(r.f!.alto).toBeLessThanOrEqual(1)
  })
  it('mais visitas a mais que resgates dá f um, não maior', () => {
    const r = estimarF({ ...forte, resgates: 10 })
    expect(r.f!.alto).toBe(1)
  })
})
