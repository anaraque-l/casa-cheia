import { describe, expect, it } from 'vitest'
import { FAIXAS, avisoDaFaixa, naFaixa } from '../../logica/faixa-do-editor'

describe('faixa dos campos do editor de benefício', () => {
  it('deixa passar o que já está na faixa, sem aviso', () => {
    expect(naFaixa(28, FAIXAS.validade)).toBe(28)
    expect(avisoDaFaixa(28, FAIXAS.validade)).toBeNull()
  })

  it('não deixa dia negativo chegar ao cupom', () => {
    expect(naFaixa(-5, FAIXAS.validade)).toBe(1)
    expect(avisoDaFaixa(-5, FAIXAS.validade)).toContain('usando 1')
  })

  it('avisa quando o teto negativo vira o mínimo, em vez de virar em silêncio', () => {
    expect(naFaixa(-5, FAIXAS.teto)).toBe(1)
    expect(avisoDaFaixa(-5, FAIXAS.teto)).toBe(
      'Este campo vai de 1 a 500. A conta e o cupom estão usando 1.',
    )
  })

  it('põe limite no valor do benefício', () => {
    expect(naFaixa(99999, FAIXAS.valor)).toBe(500)
    expect(avisoDaFaixa(99999, FAIXAS.valor)).toContain('usando 500')
  })

  it('campo vazio ou lixo cai no mínimo da faixa', () => {
    expect(naFaixa(Number.NaN, FAIXAS.ticket)).toBe(1)
    expect(naFaixa(Number.POSITIVE_INFINITY, FAIXAS.margem)).toBe(1)
  })

  it('zero é mínimo válido no pedido mínimo, e lá não há aviso', () => {
    expect(naFaixa(0, FAIXAS.minimo)).toBe(0)
    expect(avisoDaFaixa(0, FAIXAS.minimo)).toBeNull()
  })
})
