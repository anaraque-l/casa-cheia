// tests/motor/emd.test.ts — as sete invariantes da §3.8 da spec
//
// Todos os números esperados foram calculados fora do código e escritos à mão.

import { describe, it, expect } from 'vitest'
import {
  desvioPadraoDiario,
  emdDid,
  emdPareado,
  multiplicadorPareado,
  ErroEmd,
  PISO_DE_PARES
} from '../../lib/motor/emd'
import { K_EFEITO_MINIMO } from '../../lib/motor/padroes'

describe('§3.8, Inv. 1 e 2: a conta do diferença em diferenças', () => {
  it('sigma 10 no desenho 16/32/12/24 dá erro-padrão ≈ 4,68 e emd ≈ 13,1', () => {
    // 1/16 + 1/32 + 1/12 + 1/24 = 0,21875; raiz = 0,467707; × 10 = 4,67707
    // × 2,8 = 13,0958
    const r = emdDid(10, {
      diasAlvoAntes: 16,
      diasAlvoDepois: 32,
      diasCompAntes: 12,
      diasCompDepois: 24
    })
    expect(r.erroPadrao).toBeCloseTo(4.677, 3)
    expect(r.emd).toBeCloseTo(13.096, 2)
    expect(Math.abs(r.emd - 13)).toBeLessThan(0.2)
  })

  it('sigma 10 no desenho 4/8/4/8 dá emd ≈ 24,25', () => {
    // 0,25 + 0,125 + 0,25 + 0,125 = 0,75; raiz = 0,866025; × 10 = 8,66025
    // × 2,8 = 24,2487
    const r = emdDid(10, {
      diasAlvoAntes: 4,
      diasAlvoDepois: 8,
      diasCompAntes: 4,
      diasCompDepois: 8
    })
    expect(r.emd).toBeCloseTo(24.249, 2)
    expect(Math.round(r.emd)).toBe(24)
  })

  it('contador de dias zerado lança em vez de devolver infinito', () => {
    expect(() =>
      emdDid(10, {
        diasAlvoAntes: 0,
        diasAlvoDepois: 8,
        diasCompAntes: 4,
        diasCompDepois: 8
      })
    ).toThrow(ErroEmd)
  })
})

describe('§3.8, Inv. 3: o pareado tem a sua própria conta e o seu próprio caso', () => {
  // d = [2, 6, 4, 8]: média 5; desvios -3, 1, -1, 3; quadrados 9+1+1+9 = 20;
  // dividido por n-1 = 3  →  6,6667; raiz = 2,58199 (desvio amostral)
  // erro-padrão = 2,58199 / raiz(8) = 2,58199 / 2,82843 = 0,912871
  // emd = 3,261 × 0,912871 = 2,97687
  const d = [2, 6, 4, 8]

  it('desvio amostral em n − 1, não em n', () => {
    expect(desvioPadraoDiario(d)).toBeCloseTo(2.58199, 4)
  })

  it('com 8 pares planejados o emd é ≈ 2,98', () => {
    const r = emdPareado(d, 8)
    expect(r.erroPadrao).toBeCloseTo(0.9129, 3)
    expect(r.emd).toBeCloseTo(2.98, 2)
    expect(Math.abs(r.emd - 2.98)).toBeLessThan(0.02)
  })

  it('um dia só não dá desvio amostral, e isso lança', () => {
    expect(() => desvioPadraoDiario([5])).toThrow(ErroEmd)
  })
})

describe('§3.8, Inv. 3b: paresParaEfeito devolve a mais exigente das duas contas', () => {
  const r = emdPareado([2, 6, 4, 8], 8)

  it('para efeito 4 a potência fecha em 6, mas o piso manda: devolve 8', () => {
    // 3,490 × 2,58199 / raiz(6) = 9,0112 / 2,44949 = 3,679 ≤ 4  →  potência: 6
    // piso da §3.4: 8  →  resultado: 8
    expect(r.paresParaEfeito(4)).toBe(PISO_DE_PARES)
    expect(r.paresParaEfeito(4)).toBe(8)
  })

  it('para efeito pequeno é a potência que manda, e ela pede muito mais que 8', () => {
    // 3,261 × 2,58199 / raiz(n) ≤ 1  →  raiz(n) ≥ 8,4198  →  n ≥ 70,9  →  71
    expect(r.paresParaEfeito(1)).toBe(71)
    expect(r.paresParaEfeito(1)).toBeGreaterThan(PISO_DE_PARES)
  })

  it('nunca devolve abaixo do piso, qualquer que seja o efeito', () => {
    for (const efeito of [0.5, 1, 2, 4, 10, 50, 1000]) {
      expect(r.paresParaEfeito(efeito)).toBeGreaterThanOrEqual(PISO_DE_PARES)
    }
  })

  it('efeito não positivo lança em vez de devolver o piso disfarçado', () => {
    expect(() => r.paresParaEfeito(0)).toThrow(ErroEmd)
    expect(() => r.paresParaEfeito(-3)).toThrow(ErroEmd)
  })
})

describe('§3.8, Inv. 4: o pareado conversa com o E1b', () => {
  it('com 8 pares o emd é menor que o efeito 4 que o eval planta', () => {
    const r = emdPareado([2, 6, 4, 8], 8)
    expect(r.emd).toBeLessThan(4)
  })
})

describe('§3.8, Inv. 5: mais dias e mais pares nunca pioram', () => {
  it('aumentar qualquer contador de dias não aumenta o emd do DiD', () => {
    const base = {
      diasAlvoAntes: 16,
      diasAlvoDepois: 32,
      diasCompAntes: 12,
      diasCompDepois: 24
    }
    const emdBase = emdDid(10, base).emd
    for (const campo of Object.keys(base) as (keyof typeof base)[]) {
      const maior = { ...base, [campo]: base[campo] + 10 }
      expect(emdDid(10, maior).emd).toBeLessThanOrEqual(emdBase + 1e-12)
    }
  })

  it('aumentar os pares planejados nunca aumenta o emd do pareado', () => {
    const d = [2, 6, 4, 8]
    let anterior = Infinity
    for (const pares of [4, 6, 8, 12, 20, 40]) {
      const atual = emdPareado(d, pares).emd
      expect(atual).toBeLessThanOrEqual(anterior + 1e-12)
      anterior = atual
    }
  })
})

describe('§3.8, Inv. 6: o número vai para a tela', () => {
  it('o emd é nomeado como efeito_minimo_detectavel, em pessoa', () => {
    for (const r of [
      emdDid(10, {
        diasAlvoAntes: 16,
        diasAlvoDepois: 32,
        diasCompAntes: 12,
        diasCompDepois: 24
      }),
      emdPareado([2, 6, 4, 8], 8)
    ]) {
      const n = r.numeros.efeito_minimo_detectavel
      expect(n).toBeDefined()
      expect(n.unidade).toBe('pessoa')
      expect(n.valor).toBeCloseTo(r.emd, 10)
    }
  })
})

describe('§3.8, Inv. 7: k é declarado, e não é o mesmo nos dois', () => {
  it('no DiD o default é 2,8, que é z(0,975) + z(0,80)', () => {
    expect(K_EFEITO_MINIMO).toBe(2.8)
    const comDefault = emdDid(10, {
      diasAlvoAntes: 16,
      diasAlvoDepois: 32,
      diasCompAntes: 12,
      diasCompDepois: 24
    }).emd
    const explicito = emdDid(
      10,
      { diasAlvoAntes: 16, diasAlvoDepois: 32, diasCompAntes: 12, diasCompDepois: 24 },
      2.8
    ).emd
    expect(comDefault).toBe(explicito)
  })

  it('no pareado o multiplicador é a t: 4,161 / 3,490 / 3,261', () => {
    expect(multiplicadorPareado(4)).toBe(4.161)
    expect(multiplicadorPareado(6)).toBe(3.49)
    expect(multiplicadorPareado(8)).toBe(3.261)
  })

  it('o multiplicador cai quando os pares sobem, e nunca desce da normal', () => {
    expect(multiplicadorPareado(4)).toBeGreaterThan(multiplicadorPareado(6))
    expect(multiplicadorPareado(6)).toBeGreaterThan(multiplicadorPareado(8))
    for (const n of [2, 4, 5, 6, 7, 8, 20, 100]) {
      expect(multiplicadorPareado(n)).toBeGreaterThan(K_EFEITO_MINIMO)
    }
  })

  it('fora da tabela erra para o lado de exigir mais, nunca de prometer mais', () => {
    // 5 pares usa o multiplicador de 4, que é maior que o correto para 5;
    // 100 pares usa o de 8, também maior. Nos dois casos o emd sai conservador.
    expect(multiplicadorPareado(5)).toBe(multiplicadorPareado(4))
    expect(multiplicadorPareado(7)).toBe(multiplicadorPareado(6))
    expect(multiplicadorPareado(100)).toBe(multiplicadorPareado(8))
  })

  it('o multiplicador usado volta na saída, porque é ele que explica o número', () => {
    expect(emdPareado([2, 6, 4, 8], 8).multiplicador).toBe(3.261)
  })

  it('não existe parâmetro k no pareado: quem passasse 2,8 teria número otimista', () => {
    expect(emdPareado.length).toBe(2)
  })
})
