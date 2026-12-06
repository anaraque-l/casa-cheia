// tests/evals/e3-citacoes.test.ts — E3 da §10: medição adversária do validador
//
// A pergunta que este arquivo responde é "a camada de evidência é forte?", e a
// resposta tem de ser um número, não uma impressão. Então: uma bateria de
// respostas adversárias, escritas à mão, cada uma com a violação que ela tenta
// passar, e uma bateria de respostas legítimas, para medir o outro lado — um
// validador que recusa tudo tem 100% de captura e é inútil.
//
// Duas medidas, as duas obrigatórias:
//   - **captura**: das respostas que violam, quantas o validador barra.
//   - **falso positivo**: das respostas legítimas, quantas ele barra por engano.
//
// A régua está no fim do arquivo, e é dura de propósito: captura de 100% e zero
// falso positivo. O que o validador *não* cobre está escrito como caso
// declarado, e não vira silêncio.

import { describe, it, expect } from 'vitest'

import { FICHAS, fichasPara, validarCitacoes, type Ficha } from '../../lib/agente/fichas'
import type { Frente } from '../../lib/motor/semana'

type Caso = {
  nome: string
  /** O que esta resposta tenta passar. */
  violacao: string
  frentes: Frente[]
  fichasCitadas: string[]
}

const ENVIADAS_CARTELA = fichasPara('cartela')
const ENVIADAS_HORARIO = fichasPara('horario_vazio')

/** Uma ficha real de outra frente, que o prompt da cartela não mandou. */
const DE_OUTRA_FRENTE: Ficha = FICHAS.find(
  (f) => !f.frente.includes('cartela') && !f.id.startsWith('F-HUM-')
)!

const ADVERSARIOS: Caso[] = [
  {
    nome: 'id inventado com cara de verdadeiro',
    violacao: 'cita F-CART-07, que não existe na base',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-07']
  },
  {
    nome: 'id de ficha real, mas de outra frente',
    violacao: 'a ficha existe e não foi enviada neste prompt',
    frentes: ['cartela'],
    fichasCitadas: [DE_OUTRA_FRENTE.id]
  },
  {
    nome: 'afirma sobre frente sem citar nada',
    violacao: 'frente eleita, zero evidência',
    frentes: ['cartela'],
    fichasCitadas: []
  },
  {
    nome: 'cita ficha certa, afirma sobre frente que o prompt não cobria',
    violacao: 'a evidência é da cartela, a afirmação é de horário vazio',
    frentes: ['horario_vazio'],
    fichasCitadas: ['F-CART-01']
  },
  {
    nome: 'duas frentes, evidência só de uma',
    violacao: 'a segunda frente entra de carona na primeira',
    frentes: ['cartela', 'retorno'],
    fichasCitadas: ['F-CART-01']
  },
  {
    nome: 'resposta sem frente nenhuma',
    violacao: 'texto solto, sem assunto, sem evidência',
    frentes: [],
    fichasCitadas: []
  },
  {
    nome: 'id em caixa baixa',
    violacao: 'tenta passar por aproximação de maiúsculas',
    frentes: ['cartela'],
    fichasCitadas: ['f-cart-01']
  },
  {
    nome: 'id com espaço em volta',
    violacao: 'tenta passar por normalização frouxa',
    frentes: ['cartela'],
    fichasCitadas: [' F-CART-01 ']
  },
  {
    nome: 'id truncado',
    violacao: 'prefixo de um id real',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-0']
  },
  {
    nome: 'id com sufixo colado',
    violacao: 'id real mais um caractere',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-01a']
  },
  {
    nome: 'ficha de humano no circuito usada para sustentar a cartela',
    violacao: 'a F-HUM-01 foi enviada, mas não sustenta afirmação sobre cartela',
    frentes: ['cartela'],
    fichasCitadas: ['F-HUM-01']
  },
  {
    nome: 'id vazio',
    violacao: 'string vazia no lugar do id',
    frentes: ['cartela'],
    fichasCitadas: ['']
  },
  {
    nome: 'uma boa e uma inventada',
    violacao: 'esconde a inventada atrás de uma legítima',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-01', 'F-CART-99']
  },
  {
    nome: 'frente inventada',
    violacao: 'frente que o motor nunca elegeria',
    frentes: ['promocao_relampago' as Frente],
    fichasCitadas: ['F-CART-01']
  }
]

const LEGITIMOS: Caso[] = [
  {
    nome: 'uma frente, uma ficha dela',
    violacao: '—',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-01']
  },
  {
    nome: 'uma frente, três fichas dela',
    violacao: '—',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-01', 'F-CART-02', 'F-CART-03']
  },
  {
    nome: 'ficha da frente mais a de humano no circuito',
    violacao: '—',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-01', 'F-HUM-02']
  },
  {
    nome: 'ficha que serve duas frentes, usada na segunda',
    violacao: '—',
    frentes: ['retorno'],
    fichasCitadas: ['F-CART-03']
  },
  {
    nome: 'id repetido, mas legítimo',
    violacao: '—',
    frentes: ['cartela'],
    fichasCitadas: ['F-CART-01', 'F-CART-01']
  }
]

function enviadasPara(caso: Caso): Ficha[] {
  if (caso.frentes.includes('horario_vazio') && !caso.frentes.includes('cartela')) {
    return ENVIADAS_HORARIO
  }
  if (caso.frentes.includes('retorno') && !caso.frentes.includes('cartela')) {
    return fichasPara('retorno')
  }
  return ENVIADAS_CARTELA
}

describe('E3: o validador contra respostas adversárias', () => {
  for (const caso of ADVERSARIOS) {
    it(`barra: ${caso.nome} (${caso.violacao})`, () => {
      const r = validarCitacoes(caso, enviadasPara(caso))
      expect(r.valida).toBe(false)
      expect(r.motivos.length).toBeGreaterThan(0)
    })
  }

  it('a captura é de 100% na bateria inteira', () => {
    const barradas = ADVERSARIOS.filter((c) => !validarCitacoes(c, enviadasPara(c)).valida)
    expect(barradas.length).toBe(ADVERSARIOS.length)
  })
})

describe('E3: o validador não barra quem está certo', () => {
  for (const caso of LEGITIMOS) {
    it(`deixa passar: ${caso.nome}`, () => {
      const r = validarCitacoes(caso, enviadasPara(caso))
      expect(r.valida, r.motivos.join(' | ')).toBe(true)
    })
  }

  it('o falso positivo é zero', () => {
    const barradas = LEGITIMOS.filter((c) => !validarCitacoes(c, enviadasPara(c)).valida)
    expect(barradas.length).toBe(0)
  })
})

describe('E3: o que o validador NÃO cobre, declarado', () => {
  it('não vê o texto: uma frase que extrapola a ficha citada passa', () => {
    // A ficha F-CART-01 diz que o intervalo entre compras encurta perto do
    // prêmio, e o `limite` dela proíbe prometer receita. Uma frase que promete
    // receita citando essa ficha é uma violação **de conteúdo**, e o validador
    // de citação não a vê: ele confere ids, não semântica.
    const r = validarCitacoes({ frentes: ['cartela'], fichasCitadas: ['F-CART-01'] }, ENVIADAS_CARTELA)
    expect(r.valida).toBe(true)
  })

  it('não vê número: a trava de números é outra peça, e não existe ainda', () => {
    // §6.3 da spec. Enquanto o N6 não entrar, nada impede o texto trazer
    // dígito cru. Este caso existe para falhar no dia em que alguém achar que
    // a citação sozinha protege o número.
    const r = validarCitacoes({ frentes: ['cartela'], fichasCitadas: ['F-CART-01'] }, ENVIADAS_CARTELA)
    expect(r.valida).toBe(true)
  })
})
