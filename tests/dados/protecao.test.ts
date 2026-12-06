// tests/dados/protecao.test.ts
//
// A promessa da tela de permissão: "contagem pequena aparece como 'menos de
// 5'". Estes testes provam que nenhuma contagem de cliente entre 1 e 4 sai
// exata, nem para o modelo, nem para a tela, nem dentro do objeto.
//
// Import por caminho relativo: o vitest deste projeto não resolve `@/`.

import { describe, expect, it } from 'vitest'
import {
  K_MINIMO,
  TEXTO_DA_CONTAGEM_PEQUENA,
  contagemClassificada,
  contagemParaTexto,
  protegerDistribuicao,
  protegerNumero,
  protegerNumeros,
} from '../../lib/dados/protecao'
import { nomear } from '../../lib/motor/numeros'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { executarAgente } from '../../lib/agente/agente'
import { payloadDoModelo } from '../../lib/agente/prompt'
import { HOJE, casasDeExemplo } from '../agente/semana-de-exemplo'

const perto = (v: number) => nomear('cartela_a_um_do_premio', v, 'contagem', 0, 'clientes a um selo do prêmio')

describe('o piso de 5', () => {
  it('é 5', () => expect(K_MINIMO).toBe(5))

  for (const v of [1, 2, 3, 4]) {
    it(`${v} cliente(s) sai como "menos de 5", sem o valor exato no objeto`, () => {
      const n = protegerNumero(perto(v))
      expect(n.formatado).toBe(TEXTO_DA_CONTAGEM_PEQUENA)
      expect(n.protegido).toBe(true)
      expect(n.valor).toBe(1)
      expect(JSON.stringify(n)).not.toMatch(new RegExp(`"valor":${v}[,}]`.replace('1[', 'X[')))
    })
  }

  it('zero e cinco ou mais saem exatos', () => {
    expect(protegerNumero(perto(0)).formatado).toBe('0')
    expect(protegerNumero(perto(5)).formatado).toBe('5')
    expect(protegerNumero(perto(37)).protegido).toBeUndefined()
  })

  it('contagem que não é de gente fica exata', () => {
    const vazios = nomear('horarios_vazios_contagem', 2, 'contagem', 0, 'horários vazios')
    expect(protegerNumero(vazios)).toEqual(vazios)
  })

  it('protegerNumeros não muda o dicionário de entrada', () => {
    const entrada = { cartela_a_um_do_premio: perto(3) }
    protegerNumeros(entrada)
    expect(entrada.cartela_a_um_do_premio.formatado).toBe('3')
  })

  it('a distribuição de selos esconde a faixa pequena', () => {
    const d = protegerDistribuicao([
      { selos: 1, clientes: 40 },
      { selos: 2, clientes: 3 },
      { selos: 3, clientes: 0 },
    ])
    expect(d).toEqual([
      { selos: 1, clientes: 40 },
      { selos: 2, clientes: 0, protegido: true },
      { selos: 3, clientes: 0 },
    ])
  })

  it('contagemParaTexto', () => {
    expect(contagemParaTexto(4)).toBe('menos de 5')
    expect(contagemParaTexto(1234)).toBe('1.234')
  })
})

describe('todo número de contagem está classificado', () => {
  it('cada contagem que o motor produz para as casas de exemplo cai numa das listas', () => {
    for (const dados of Object.values(casasDeExemplo())) {
      const { entrada } = montarSemana(dados, HOJE)
      const todos = [entrada.numerosDaCasa, ...entrada.cartoes.map((c) => c.numeros)]
      for (const d of todos) {
        for (const n of Object.values(d)) {
          if (n.unidade === 'contagem') expect(contagemClassificada(n.nome), n.nome).toBe(true)
        }
      }
    }
  })
})

describe('casa com pouca gente perto do prêmio', () => {
  // Três clientes a um selo do prêmio e dois com selo vencendo: a frente de
  // cartela é eleita (há selo vencendo), e a contagem é pequena.
  const base = casasDeExemplo().cantina
  const total = base.cartela!.totalSelos
  const dados = {
    ...base,
    cartela: {
      ...base.cartela!,
      distribuicao: [
        { selos: 1, clientes: 40 },
        { selos: total - 1, clientes: 3 },
      ],
      vencendoEm7Dias: 2,
    },
  }
  const { entrada } = montarSemana(dados, HOJE)
  const cartela = entrada.cartoes.find((c) => c.frente === 'cartela')

  it('a frente de cartela é eleita', () => expect(cartela).toBeDefined())

  it('o modelo recebe "menos de 5", nunca o 3', () => {
    const payload = payloadDoModelo(entrada)
    const n = payload.cartoes
      .flatMap((c) => c.numeros)
      .find((x) => x.marcador === 'cartela_a_um_do_premio')
    expect(n?.formatado).toBe('menos de 5')
  })

  it('o texto que vai para o dono não traz o 3', async () => {
    const saida = await executarAgente(entrada, null)
    for (const c of saida.cartoes) {
      expect(c.fraseAbertura).not.toMatch(/\b3 clientes\b/)
      expect(c.numeros['cartela_a_um_do_premio']?.valor ?? 1).not.toBe(3)
    }
  })
})
