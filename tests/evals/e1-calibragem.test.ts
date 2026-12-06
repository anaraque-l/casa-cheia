// tests/evals/e1-calibragem.test.ts — o eval E1 da §10, que prova a Inv. 4 da §4.5
//
// Roda no `npm test`, **sem API e sem rede**: é simulação pura, com semente
// fixa. Em mil casas com `f` plantado, o intervalo de 90% precisa cobrir o `f`
// verdadeiro entre 87% e 93% das vezes. Fora dessa faixa a tela não mostra
// veredito, só "ainda não sei" — e é por isso que este teste é condição para o
// produto poder afirmar qualquer coisa sobre resultado.

import { describe, it, expect } from 'vitest'
import { estimarF } from '../../lib/motor/controle'
import { gerarCasasDeControle } from '../../scripts/gerar-casas'

describe('E1: o intervalo de f está calibrado', () => {
  const casas = gerarCasasDeControle(1000)

  it('mil casas, cobertura entre 87% e 93%', () => {
    let cobertos = 0
    let semIntervalo = 0
    for (const casa of casas) {
      const r = estimarF(casa)
      if (!r.f) {
        semIntervalo++
        continue
      }
      if (r.f.baixo <= casa.fVerdadeiro && casa.fVerdadeiro <= r.f.alto) cobertos++
    }
    expect(semIntervalo).toBe(0)
    const cobertura = cobertos / casas.length
    expect(cobertura).toBeGreaterThanOrEqual(0.87)
    expect(cobertura).toBeLessThanOrEqual(0.93)
  })

  it('a semente é fixa: a mesma rodada dá a mesma cobertura', () => {
    expect(gerarCasasDeControle(50)).toEqual(gerarCasasDeControle(50))
  })

  it('o f estimado fica perto do plantado, em média', () => {
    let soma = 0
    for (const casa of casas) {
      const r = estimarF(casa)
      soma += r.visitasAMais / casa.resgates - casa.fVerdadeiro
    }
    expect(Math.abs(soma / casas.length)).toBeLessThan(0.02)
  })
})
