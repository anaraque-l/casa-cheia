// tests/motor/pareado.test.ts — as sete invariantes da §3.4 da spec
//
// ----------------------------------------------------------------------------
// DIVERGÊNCIA DECLARADA, para quem for ler a §3.4 ao lado deste arquivo
// ----------------------------------------------------------------------------
// A Invariante 7 diz que com menos de 6 diferenças a função devolve intervalo
// infinito **e `p = 1`**. As Invariantes 5 e 6 pedem, para n = 5 e n = 4, um
// `p` exato: 0,375 e 0,125. As três não cabem juntas.
//
// Implementado: o `p` verdadeiro sempre, e o intervalo infinito **derivado**.
// A razão é que o intervalo infinito não precisa de guarda nenhuma — abaixo de
// 6 diferenças o piso do p é maior que 0,05, logo nenhum tau é rejeitado e a
// bisseção sai sozinha para os dois infinitos. E `p = 1` diria ao dono "não
// houve efeito", que é a mensagem errada: o que houve é que o desenho não tinha
// como responder, e quem diz isso é o `pMinimo` ao lado.
//
// Se a spec quiser mesmo o `p = 1`, é uma linha. Está anotado, não escondido.
// ----------------------------------------------------------------------------

import { describe, it, expect } from 'vitest'
import {
  estimarCarryover,
  estimarPareado,
  intervaloPorPermutacao,
  ErroPareado,
  MINIMO_DE_DIFERENCAS
} from '../../lib/motor/pareado'
import type { ParFechado } from '../../lib/motor/pareado'

const opcoes = { seed: 7, confianca: 0.95 }

/** Seis diferenças todas positivas: o caso em que o teste consegue rejeitar. */
const SEIS_FORTES = [3, 4, 2, 5, 3, 4]

describe('estimarPareado', () => {
  it('a diferença é ligado menos desligado, e o efeito é a média', () => {
    const pares: ParFechado[] = [
      { turnoId: 'almoco', par: 1, ligado: 30, desligado: 22, ligadoPrimeiro: true },
      { turnoId: 'jantar', par: 1, ligado: 41, desligado: 39, ligadoPrimeiro: false }
    ]
    const r = estimarPareado(pares)
    expect(r.d).toEqual([8, 2])
    expect(r.efeito).toBe(5)
    expect(r.numeros.clientes_a_mais.valor).toBe(5)
  })

  it('o n conta par-turno, não semana: dois turnos rendem duas diferenças', () => {
    // é o que faz 8 diferenças fecharem em 4 semanas em vez de 8
    const pares: ParFechado[] = []
    for (let semana = 1; semana <= 4; semana++) {
      pares.push({
        turnoId: 'almoco',
        par: semana,
        ligado: 20,
        desligado: 18,
        ligadoPrimeiro: semana % 2 === 1
      })
      pares.push({
        turnoId: 'jantar',
        par: semana,
        ligado: 30,
        desligado: 27,
        ligadoPrimeiro: semana % 2 === 0
      })
    }
    expect(estimarPareado(pares).pares).toBe(8)
  })

  it('par sem os dois braços lança em vez de somar lixo', () => {
    const torto = [
      { turnoId: 'almoco', par: 1, ligado: 30 }
    ] as unknown as ParFechado[]
    expect(() => estimarPareado(torto)).toThrow(ErroPareado)
  })
})

describe('§3.4, Inv. 5: o caso escrito à mão, com igualdade exata', () => {
  // d = [2, -1, 3, 0, 1]. Soma observada = 5. São 32 trocas de sinal.
  // O zero não muda soma nenhuma, então cada combinação de sinais sobre
  // (2, 1, 3, 1) aparece duas vezes. As 16 somas são:
  //   +3: [7, 5, 5, 3] e [3, 1, 1, -1]
  //   -3: [1, -1, -1, -3] e [-3, -5, -5, -7]
  // Com |soma| >= 5: 7, 5, 5, -5, -5, -7  →  6 das 16, logo 12 das 32.
  // p = 12 / 32 = 0,375. Conta feita fora do código.
  const d = [2, -1, 3, 0, 1]

  it('p bate exatamente com a enumeração feita à mão', () => {
    const r = intervaloPorPermutacao(d, opcoes)
    expect(r.p).toBe(0.375)
    expect(r.exato).toBe(true)
    expect(r.repeticoes).toBeNull()
  })

  it('acima de 16 diferenças o motor sorteia e diz que sorteou', () => {
    const dezessete = Array.from({ length: 17 }, (_, i) => (i % 3) - 1 + 2)
    const r = intervaloPorPermutacao(dezessete, { ...opcoes, repeticoes: 500 })
    expect(r.exato).toBe(false)
    expect(r.repeticoes).toBe(500)
    // (b + 1) / (m + 1) nunca devolve zero, porque o padrão observado conta
    expect(r.p).toBeGreaterThanOrEqual(1 / 501)
    expect(r.p).toBeGreaterThan(0)
  })
})

describe('§3.4, Inv. 6: o piso do p é devolvido, não descoberto', () => {
  it('pMinimo bate com 2^(1-n) na tabela escrita à mão, de 3 a 10', () => {
    const tabela: Record<number, number> = {
      3: 0.25,
      4: 0.125,
      5: 0.0625,
      6: 0.03125,
      7: 0.015625,
      8: 0.0078125,
      9: 0.00390625,
      10: 0.001953125
    }
    for (const [n, piso] of Object.entries(tabela)) {
      const d = Array.from({ length: Number(n) }, () => 3)
      expect(intervaloPorPermutacao(d, opcoes).pMinimo).toBeCloseTo(piso, 12)
    }
  })

  it('o caso mais favorável que existe com 4 pares não desce de 0,125', () => {
    // d = [5, 5, 5, 5]: só os dois padrões de sinal uniforme empatam com o
    // observado, logo p = 2/16 = 0,125 — e é o menor que este desenho comporta
    const r = intervaloPorPermutacao([5, 5, 5, 5], opcoes)
    expect(r.pMinimo).toBe(0.125)
    expect(r.p).toBe(0.125)
    expect(r.p).toBeGreaterThanOrEqual(r.pMinimo)
  })

  it('nenhum desenho devolve p abaixo do próprio piso', () => {
    for (let n = 3; n <= 12; n++) {
      const d = Array.from({ length: n }, () => 9)
      const r = intervaloPorPermutacao(d, opcoes)
      expect(r.p).toBeGreaterThanOrEqual(r.pMinimo - 1e-12)
    }
  })
})

describe('§3.4, Inv. 7: poucas diferenças não respondem, e não lançam', () => {
  it('abaixo de 6 diferenças o intervalo sai infinito dos dois lados', () => {
    for (let n = 1; n < MINIMO_DE_DIFERENCAS; n++) {
      const d = Array.from({ length: n }, () => 5)
      const r = intervaloPorPermutacao(d, opcoes)
      expect(r.intervalo.baixo).toBe(-Infinity)
      expect(r.intervalo.alto).toBe(Infinity)
    }
  })

  it('o infinito vem da aritmética, não de uma guarda: o piso é maior que 0,05', () => {
    for (let n = 1; n < MINIMO_DE_DIFERENCAS; n++) {
      const d = Array.from({ length: n }, () => 5)
      expect(intervaloPorPermutacao(d, opcoes).pMinimo).toBeGreaterThan(0.05)
    }
  })

  it('com 6 diferenças fortes o intervalo fecha e exclui o zero', () => {
    const r = intervaloPorPermutacao(SEIS_FORTES, opcoes)
    expect(Number.isFinite(r.intervalo.baixo)).toBe(true)
    expect(Number.isFinite(r.intervalo.alto)).toBe(true)
    expect(r.intervalo.baixo).toBeGreaterThan(0)
  })
})

describe('§3.4, Inv. 1 a 4: reprodutibilidade, simetria, escala e ponto', () => {
  it('Inv. 1: mesma entrada e mesma seed dão o mesmo intervalo', () => {
    const a = intervaloPorPermutacao(SEIS_FORTES, opcoes)
    const b = intervaloPorPermutacao(SEIS_FORTES, opcoes)
    expect(a.intervalo).toEqual(b.intervalo)
    expect(a.p).toBe(b.p)
  })

  it('Inv. 2: trocar o sinal de tudo espelha o intervalo em torno do zero', () => {
    const a = intervaloPorPermutacao(SEIS_FORTES, opcoes)
    const b = intervaloPorPermutacao(SEIS_FORTES.map((x) => -x), opcoes)
    expect(Math.abs(b.intervalo.alto + a.intervalo.baixo)).toBeLessThan(1e-9)
    expect(Math.abs(b.intervalo.baixo + a.intervalo.alto)).toBeLessThan(1e-9)
    expect(b.p).toBe(a.p)
  })

  it('Inv. 3: multiplicar por k multiplica os extremos e não mexe no p', () => {
    const k = 7
    const a = intervaloPorPermutacao(SEIS_FORTES, opcoes)
    const b = intervaloPorPermutacao(SEIS_FORTES.map((x) => x * k), {
      ...opcoes,
      passoBusca: 1e-3 * k
    })
    expect(b.p).toBe(a.p)
    expect(Math.abs(b.intervalo.baixo - a.intervalo.baixo * k)).toBeLessThan(0.01 * k)
    expect(Math.abs(b.intervalo.alto - a.intervalo.alto * k)).toBeLessThan(0.01 * k)
  })

  it('Inv. 4: o efeito observado sempre cai dentro do intervalo', () => {
    for (const d of [SEIS_FORTES, [2, -1, 3, 0, 1], [1, -4, 2, 7, -2, 3, 5, 1]]) {
      const media = d.reduce((s, x) => s + x, 0) / d.length
      const r = intervaloPorPermutacao(d, opcoes)
      expect(media).toBeGreaterThanOrEqual(r.intervalo.baixo)
      expect(media).toBeLessThanOrEqual(r.intervalo.alto)
    }
  })

  it('o intervalo carrega a confiança que foi pedida', () => {
    expect(intervaloPorPermutacao(SEIS_FORTES, opcoes).intervalo.confianca).toBe(0.95)
  })
})

describe('§3.4: nenhum número nomeado sai daqui', () => {
  it('p, pMinimo e os extremos não têm nome em NOMES_DE_NUMERO', () => {
    // enquanto o nome não existir, a tela não pode escrever esses números —
    // a trava da §4.4 confere nomes, e número sem nome é o que ela barra
    const r = intervaloPorPermutacao(SEIS_FORTES, opcoes)
    expect(r.numeros).toEqual({})
  })

  it('entrada vazia ou não finita lança em vez de devolver NaN', () => {
    expect(() => intervaloPorPermutacao([], opcoes)).toThrow(ErroPareado)
    expect(() => intervaloPorPermutacao([1, NaN, 3], opcoes)).toThrow(ErroPareado)
    expect(() => intervaloPorPermutacao([1, 2, 3], { seed: 1, confianca: 1 })).toThrow(
      ErroPareado
    )
  })
})

// ---------------------------------------------------------------------------
// §3.4, Invariantes 7 a 10 — o guarda-corpo de arrasto
// ---------------------------------------------------------------------------

/** Monta pares com a diferença e a ordem que o caso pede. */
function pares(ligadoPrimeiro: boolean, d: number, quantos: number): ParFechado[] {
  return Array.from({ length: quantos }, (_, i) => ({
    turnoId: 'almoco',
    par: i + 1,
    ligado: 10 + d,
    desligado: 10,
    ligadoPrimeiro
  }))
}

describe('§3.4, Inv. 7: o arrasto tem caso à mão nos dois sentidos', () => {
  it('quatro pares de d = 6 na frente e quatro de d = 2 atrás dão +4', () => {
    const r = estimarCarryover([...pares(true, 6, 4), ...pares(false, 2, 4)], 4)
    expect(r.dLigadoPrimeiro).toBe(6)
    expect(r.dDesligadoPrimeiro).toBe(2)
    expect(r.diferencaDeOrdem).toBe(4)
  })

  it('com os grupos trocados dá −4, e o sinal é o diagnóstico', () => {
    // positivo aponta esgotamento, negativo aponta boca a boca. Trocar os dois
    // inverteria o diagnóstico sem mudar nenhum número da tela.
    const r = estimarCarryover([...pares(true, 2, 4), ...pares(false, 6, 4)], 4)
    expect(r.diferencaDeOrdem).toBe(-4)
  })
})

describe('§3.4, Inv. 8 e 10: o limiar é relativo ao efeito', () => {
  const oitoPares = [...pares(true, 6, 4), ...pares(false, 2, 4)]

  it('com efeito 4 o arrasto explica sozinho o resultado: suspeito', () => {
    const r = estimarCarryover(oitoPares, 4)
    expect(r.suspeito).toBe(true)
    expect(r.motivo).toBe('diferenca_supera_efeito')
  })

  it('com efeito 6 o arrasto não explica sozinho: não suspeito', () => {
    const r = estimarCarryover(oitoPares, 6)
    expect(r.suspeito).toBe(false)
    expect(r.motivo).toBeNull()
  })

  it('Inv. 10: efeito perto de zero dispara sempre, e isso é esperado', () => {
    // uma leitura de efeito quase nulo já é inconclusiva pela §3.7, então
    // derrubar o nível dela não muda nada que o dono veja
    const r = estimarCarryover(oitoPares, 0.4)
    expect(r.suspeito).toBe(true)
  })
})

describe('§3.4, Inv. 9: sorteio de ordem única não passa calado', () => {
  it('todos os pares na mesma ordem zeram as médias e confessam o motivo', () => {
    const r = estimarCarryover(pares(true, 5, 8), 4)
    expect(r.dLigadoPrimeiro).toBeNull()
    expect(r.dDesligadoPrimeiro).toBeNull()
    expect(r.diferencaDeOrdem).toBeNull()
    expect(r.suspeito).toBe(true)
    expect(r.motivo).toBe('ordem_unica')
  })

  it('vale também quando todos saíram desligado primeiro', () => {
    expect(estimarCarryover(pares(false, 5, 8), 4).motivo).toBe('ordem_unica')
  })
})

describe('§3.4: o arrasto é guarda-corpo, não teste', () => {
  it('não devolve p, e não devolve número nomeado', () => {
    const r = estimarCarryover([...pares(true, 6, 4), ...pares(false, 2, 4)], 4)
    expect(r).not.toHaveProperty('p')
    expect(r.numeros).toEqual({})
  })

  it('lista vazia ou efeito não finito lança', () => {
    expect(() => estimarCarryover([], 4)).toThrow(ErroPareado)
    expect(() => estimarCarryover(pares(true, 5, 4), NaN)).toThrow(ErroPareado)
  })
})
