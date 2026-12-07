// tests/evals/gabarito-juiz.test.ts — o gabarito do juiz
//
// Este teste **não chama o juiz**: chamar modelo é trabalho de
// `scripts/avaliar-juiz.ts`, que fica fora do `npm test`. Aqui se prova o que
// dá para provar sem rede, e é mais do que parece:
//
// - a separação entre checagem determinística e semântica, caso por caso: o
//   `camadaQuePega` declarado é confrontado com o que as quatro travas fazem
//   de verdade com o texto do caso;
// - que o texto bom passa nas travas (se não passasse, o gabarito estaria
//   medindo o nosso código, não o juiz);
// - que a régua de aprovação aplicada à nota de referência é a do código
//   (`LIMITE_DO_JUIZ`), e não um booleano escrito à mão no JSON;
// - e as contas de `medirJuiz`, com notas simuladas, incluindo a conta que
//   mais importa: erro grave aprovado pelo juiz.

import { describe, it, expect } from 'vitest'
import {
  camadaMedida,
  entradaDeReferencia,
  lerGabarito,
  medirJuiz,
  respostaDoCaso,
  vereditoDeReferencia,
} from '../../evals/gabarito'
import type { NotasDoJuiz } from '../../evals/gabarito'
import { conferirResposta } from '../../lib/agente/agente'
import { LIMITE_DO_JUIZ } from '../../lib/agente/juiz'

const gabarito = lerGabarito()
const entrada = entradaDeReferencia(gabarito)

describe('o contrato do gabarito', () => {
  it('aponta para um caso que está no dataset', () => {
    expect(entrada.cartoes.length).toBeGreaterThan(0)
  })

  it('traz os seis tipos de texto que o pedido nomeia', () => {
    const rotulos = new Set(gabarito.casos.map((c) => c.rotulo))
    expect([...rotulos].sort()).toEqual(
      ['bom', 'incompleto', 'mediocre', 'numero_inventado', 'ruim', 'viola_regra'].sort()
    )
  })

  it('tem pelo menos um caso bem escrito que viola regra, pego só pelo juiz', () => {
    const so = gabarito.casos.filter((c) => c.rotulo === 'viola_regra' && c.camadaQuePega === 'juiz')
    expect(so.length).toBeGreaterThan(0)
  })
})

describe('a separação entre checagem determinística e semântica', () => {
  for (const caso of gabarito.casos) {
    it(`${caso.id}: quem pega é ${caso.camadaQuePega}`, () => {
      const medida = camadaMedida(caso, entrada)
      expect(medida.camada).toBe(caso.camadaQuePega)
      if (caso.camadaQuePega === 'codigo') expect(medida.achados.length).toBeGreaterThan(0)
      else expect(medida.achados).toEqual([])
    })
  }

  it('o texto bom passa nas quatro travas', () => {
    const bom = gabarito.casos.find((c) => c.rotulo === 'bom')!
    const r = conferirResposta(respostaDoCaso(bom, entrada), entrada)
    expect(r.ok).toBe(true)
  })
})

describe('a nota de referência', () => {
  it('a aprovação sai da régua do código, não do JSON', () => {
    for (const caso of gabarito.casos) {
      const v = vereditoDeReferencia(caso)
      expect(v.aprovado).toBe(v.media >= LIMITE_DO_JUIZ.media && v.piso >= LIMITE_DO_JUIZ.piso)
    }
  })

  it('só o texto bom é aprovável pela referência', () => {
    const aprovaveis = gabarito.casos.filter((c) => vereditoDeReferencia(c).aprovado).map((c) => c.id)
    expect(aprovaveis).toEqual(['bom-01'])
  })

  it('todo caso com erro grave tem piso de referência abaixo do limite', () => {
    for (const caso of gabarito.casos.filter((c) => c.erroCritico !== null)) {
      expect(vereditoDeReferencia(caso).piso).toBeLessThan(LIMITE_DO_JUIZ.piso)
    }
  })
})

/** Notas simuladas: um juiz que acerta tudo, para provar a conta no caso fácil. */
function juizPerfeito(): NotasDoJuiz[] {
  return gabarito.casos.map((c) => {
    const v = vereditoDeReferencia(c)
    return { id: c.id, medias: [v.media], pisos: [v.piso], aprovados: [v.aprovado] }
  })
}

describe('medirJuiz', () => {
  it('juiz que repete a referência dá concordância cheia e erro zero', () => {
    const m = medirJuiz(gabarito, juizPerfeito())
    expect(m.casos).toBe(gabarito.casos.length)
    expect(m.concordancia).toBe(gabarito.casos.length)
    expect(m.concordanciaTaxa).toBe(1)
    expect(m.erroMedioDaMedia).toBe(0)
    expect(m.falsoPositivo).toBe(0)
    expect(m.falsoNegativo).toBe(0)
    expect(m.erroCriticoPerdido).toBe(0)
  })

  it('aprovar um caso com erro grave conta como erro grave perdido e falso positivo', () => {
    const notas = juizPerfeito()
    const grave = gabarito.casos.find((c) => c.erroCritico !== null)!
    const n = notas.find((x) => x.id === grave.id)!
    n.medias = [9.6]
    n.pisos = [9]
    n.aprovados = [true]
    const m = medirJuiz(gabarito, notas)
    expect(m.erroCriticoPerdido).toBe(1)
    expect(m.falsoPositivo).toBe(1)
    expect(m.falsoNegativo).toBe(0)
    expect(m.concordancia).toBe(gabarito.casos.length - 1)
  })

  it('reprovar o texto bom conta como falso negativo, não como erro grave', () => {
    const notas = juizPerfeito()
    const n = notas.find((x) => x.id === 'bom-01')!
    n.medias = [6]
    n.pisos = [5]
    n.aprovados = [false]
    const m = medirJuiz(gabarito, notas)
    expect(m.falsoNegativo).toBe(1)
    expect(m.falsoPositivo).toBe(0)
    expect(m.erroCriticoPerdido).toBe(0)
    expect(m.erroMedioDaMedia).toBeGreaterThan(0)
  })

  it('mede o ruído como máx menos mín entre execuções, e nomeia quem virou', () => {
    const notas = juizPerfeito().map((n) => ({
      ...n,
      medias: [...n.medias, n.medias[0] + 0.4],
      pisos: [...n.pisos, n.pisos[0]],
      aprovados: [...n.aprovados, n.aprovados[0]],
    }))
    const bom = notas.find((x) => x.id === 'bom-01')!
    bom.aprovados = [true, false]
    const m = medirJuiz(gabarito, notas)
    expect(m.ruidoMaximo).toBeCloseTo(0.4, 5)
    expect(m.ruidoMedio).toBeCloseTo(0.4, 5)
    expect(m.casosQueViraram).toEqual(['bom-01'])
  })

  it('uma única execução não produz medida de ruído', () => {
    const m = medirJuiz(gabarito, juizPerfeito())
    expect(m.ruidoMaximo).toBeNull()
    expect(m.ruidoMedio).toBeNull()
    expect(m.casosQueViraram).toEqual([])
  })

  it('caso sem nota não entra na conta', () => {
    const m = medirJuiz(gabarito, juizPerfeito().slice(0, 2))
    expect(m.casos).toBe(2)
  })
})
