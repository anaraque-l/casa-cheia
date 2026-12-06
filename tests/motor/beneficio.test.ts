// tests/motor/beneficio.test.ts — as sete invariantes da §4.4 da spec
//
// Todo número esperado foi escrito à mão, com a conta feita fora do código.

import { describe, it, expect } from 'vitest'
import { contaDoBeneficio, type EntradaBeneficio } from '../../lib/motor/beneficio'
import { ErroUnidade } from '../../lib/motor/unidade'
import { NOMES_DE_NUMERO } from '../../lib/motor/tipos'

const cupom15: EntradaBeneficio = {
  tipo: 'cupom',
  valor: 15,
  minimoPedido: null,
  ticket: { valor: 70, unidade: 'pessoa' },
  margem: 0.3,
  tetoSemana: 30,
  cenarioF: 0.5
}

describe('§4.4, Inv. 1: o caso do cupom', () => {
  const r = contaDoBeneficio(cupom15)
  it('g = 21 e c = 15', () => {
    expect(r.numeros.beneficio_ganho_por_visita.valor).toBeCloseTo(21, 10)
    expect(r.numeros.beneficio_custo_por_resgate.valor).toBeCloseTo(15, 10)
  })
  it('o equilíbrio é 15/21 = 0,714 e a tela diz 8 de cada 10 (para cima)', () => {
    expect(r.equilibrioF).toBeCloseTo(0.714286, 5)
    expect(r.numeros.beneficio_equilibrio_em_10.valor).toBe(8)
    expect(r.seSePaga).toBe(true)
  })
  it('a faixa da semana vai de −R$ 450 a R$ 180', () => {
    expect(r.numeros.beneficio_pior_caso.valor).toBeCloseTo(-450, 10)
    expect(r.numeros.beneficio_pior_caso.formatado).toBe('-R$ 450,00')
    expect(r.numeros.beneficio_melhor_caso.valor).toBeCloseTo(180, 10)
    expect(r.numeros.beneficio_melhor_caso.formatado).toBe('R$ 180,00')
    expect(r.numeros.beneficio_custo_maximo_semana.valor).toBeCloseTo(450, 10)
  })
})

describe('§4.4, Inv. 2: o cashback', () => {
  it('10% no ticket de 70: c = 7, equilíbrio 0,33, 4 de cada 10', () => {
    const r = contaDoBeneficio({ ...cupom15, tipo: 'cashback', valor: 10 })
    expect(r.numeros.beneficio_custo_por_resgate.valor).toBeCloseTo(7, 10)
    expect(r.equilibrioF).toBeCloseTo(1 / 3, 10)
    expect(r.numeros.beneficio_equilibrio_em_10.valor).toBe(4)
  })
})

describe('§4.4, Inv. 3: o mínimo do pedido aumenta g', () => {
  it('mínimo de R$ 90: g = 27 e o equilíbrio é 6 de cada 10', () => {
    const r = contaDoBeneficio({ ...cupom15, minimoPedido: 90 })
    expect(r.numeros.beneficio_ganho_por_visita.valor).toBeCloseTo(27, 10)
    expect(r.numeros.beneficio_equilibrio_em_10.valor).toBe(6)
  })
  it('mínimo abaixo do ticket não muda g', () => {
    const r = contaDoBeneficio({ ...cupom15, minimoPedido: 40 })
    expect(r.numeros.beneficio_ganho_por_visita.valor).toBeCloseTo(21, 10)
  })
})

describe('§4.4, Inv. 4: o que não se paga', () => {
  const r = contaDoBeneficio({ ...cupom15, valor: 40 })
  it('c > g: seSePaga é false e a conta continua sendo mostrada', () => {
    expect(r.seSePaga).toBe(false)
    expect(r.numeros.beneficio_pior_caso.valor).toBeCloseTo(-1200, 10)
    // melhor caso: 30 × (21 − 40) = −570, negativo e visível
    expect(r.numeros.beneficio_melhor_caso.valor).toBeCloseTo(-570, 10)
  })
  it('não há "N de cada 10" quando nem f = 1 paga', () => {
    expect(r.numeros.beneficio_equilibrio_em_10).toBeUndefined()
  })
  it('c = g também não se paga', () => {
    expect(contaDoBeneficio({ ...cupom15, valor: 21 }).seSePaga).toBe(false)
  })
})

describe('§4.4, Inv. 5: a unidade', () => {
  it('ticket por comanda sem conversão lança ErroUnidade', () => {
    expect(() =>
      contaDoBeneficio({ ...cupom15, ticket: { valor: 140, unidade: 'comanda' } })
    ).toThrow(ErroUnidade)
  })
})

describe('§4.4, Inv. 6: sem piso em zero', () => {
  it('o pior caso é negativo e aparece negativo', () => {
    const r = contaDoBeneficio(cupom15)
    expect(r.numeros.beneficio_pior_caso.valor).toBeLessThan(0)
  })
})

describe('§4.4, Inv. 7: o cenário é do dono', () => {
  it('T·(cenarioF·g − c) com f = 0,5: 30 × (10,5 − 15) = −135', () => {
    const r = contaDoBeneficio(cupom15)
    expect(r.numeros.beneficio_cenario_semana.valor).toBeCloseTo(-135, 10)
  })
  it('com f = 1 o cenário é o melhor caso, com f = 0 é o pior', () => {
    expect(contaDoBeneficio({ ...cupom15, cenarioF: 1 }).numeros.beneficio_cenario_semana.valor)
      .toBeCloseTo(180, 10)
    expect(contaDoBeneficio({ ...cupom15, cenarioF: 0 }).numeros.beneficio_cenario_semana.valor)
      .toBeCloseTo(-450, 10)
  })
  it('o rótulo diz que o f é o que o dono escolheu', () => {
    const r = contaDoBeneficio(cupom15)
    expect(r.numeros.beneficio_cenario_semana.rotulo).toContain('você escolheu')
  })
})

describe('custo por resgate dos outros tipos (§2)', () => {
  it('item grátis, cortesia e leve 2 pague 1 usam o custo do item', () => {
    for (const tipo of ['item_gratis', 'cortesia', 'leve2pague1'] as const) {
      const r = contaDoBeneficio({ ...cupom15, tipo, valor: 0, custoItem: 9 })
      expect(r.numeros.beneficio_custo_por_resgate.valor).toBeCloseTo(9, 10)
    }
  })
  it('cartela usa o rateio: custo da recompensa ÷ visitas da cartela', () => {
    const r = contaDoBeneficio({
      ...cupom15,
      tipo: 'cartela',
      valor: 0,
      rateioCartela: { custoRecompensa: 30, visitasDaCartela: 6 }
    })
    expect(r.numeros.beneficio_custo_por_resgate.valor).toBeCloseTo(5, 10)
  })
  it('falta de dado do tipo lança em vez de supor zero', () => {
    expect(() => contaDoBeneficio({ ...cupom15, tipo: 'cortesia', valor: 0 })).toThrow()
    expect(() => contaDoBeneficio({ ...cupom15, tipo: 'cartela', valor: 0 })).toThrow()
  })
})

describe('entrada inválida e nomes', () => {
  it('teto zero, margem fora de 0..1 e cenário fora de 0..1 lançam', () => {
    expect(() => contaDoBeneficio({ ...cupom15, tetoSemana: 0 })).toThrow()
    expect(() => contaDoBeneficio({ ...cupom15, margem: 30 })).toThrow()
    expect(() => contaDoBeneficio({ ...cupom15, cenarioF: 1.5 })).toThrow()
  })
  it('toda chave devolvida está em NOMES_DE_NUMERO', () => {
    const r = contaDoBeneficio(cupom15)
    for (const k of Object.keys(r.numeros)) {
      expect(NOMES_DE_NUMERO as readonly string[]).toContain(k)
    }
  })
  it('é determinística', () => {
    expect(contaDoBeneficio(cupom15)).toEqual(contaDoBeneficio(cupom15))
  })
})
