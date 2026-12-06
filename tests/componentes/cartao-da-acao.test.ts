// Testes das travas da §7.2 que a TELA precisa provar.
//
// O vitest deste repositório não resolve o alias `@/`, então tudo aqui entra
// por caminho relativo. A renderização é `renderToStaticMarkup`, sem jsdom e
// sem biblioteca de testes de componente: o que a §7.2 pede é "o pior caso
// aparece antes do botão" e "acima do limite, aprovar leva dois cliques". O
// primeiro é ordem no HTML; o segundo é a máquina de decisão, que é pura.

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { fichasDoCartao } from '../../logica/fichas-do-cartao'

import { CartaoDaAcao } from '../../componentes/semana/CartaoDaAcao/CartaoDaAcao'
import {
  DECISAO_INICIAL,
  PERCENTUAL_PADRAO_DE_SEGUNDA_CONFIRMACAO,
  clicarAprovar,
  desfazer,
  precisaDeSegundaConfirmacao,
} from '../../logica/decisao-da-acao'
import { nomear } from '../../lib/motor/numeros'
import type { CartaoDaSemana } from '../../contratos/semana'
import type { NumeroNomeado } from '../../lib/motor/tipos'

const numeros: Record<string, NumeroNomeado> = {
  beneficio_pior_caso: nomear('beneficio_pior_caso', -450, 'BRL', 2, 'pior caso da semana'),
}

const cartao: CartaoDaSemana = {
  ordem: 2,
  frente: 'horario_vazio',
  etiqueta: 'Horário vazio',
  autonomia: 'dono_decide',
  tituloDoCartao: 'Terça e quarta no jantar são os seus turnos mais fracos',
  fraseAbertura: 'Cupom só nesses dias, com pedido mínimo.',
  regraDoMotor: 'O jantar de terça e quarta ficou bem abaixo do movimento normal da casa.',
  fichasCitadas: ['F-HOR-01'],
  numerosCitados: [],
  chavePiorCaso: 'beneficio_pior_caso',
  destinoDoAjuste: 'beneficio',
}

function renderizar(estado = DECISAO_INICIAL): string {
  return renderToStaticMarkup(
    createElement(CartaoDaAcao, {
      cartao,
      fichas: fichasDoCartao(cartao.frente, cartao.fichasCitadas),
      numeros,
      estado,
      casaId: 'cantina-do-bairro',
      aoAprovar: () => {},
      aoAjustar: () => {},
      aoRecusar: () => {},
      aoDesfazer: () => {},
    }),
  )
}

describe('§7.2 — o pior caso aparece antes do botão de aprovar', () => {
  it('mostra o pior caso formatado, com sinal negativo', () => {
    expect(renderizar()).toContain('-R$ 450,00')
  })

  it('põe o pior caso ANTES do botão de aprovar, não depois', () => {
    const html = renderizar()
    const ondeEstaOPiorCaso = html.indexOf('-R$ 450,00')
    const ondeEstaOBotao = html.indexOf('Aprovar')
    expect(ondeEstaOPiorCaso).toBeGreaterThan(-1)
    expect(ondeEstaOBotao).toBeGreaterThan(-1)
    expect(ondeEstaOPiorCaso).toBeLessThan(ondeEstaOBotao)
  })

  it('não esconde o pior caso dentro do "por que estou vendo isso"', () => {
    const html = renderizar()
    const fimDoDetalhe = html.indexOf('</details>')
    expect(html.indexOf('-R$ 450,00')).toBeGreaterThan(fimDoDetalhe)
  })
})

describe('§7.2 — segunda confirmação quando c passa do percentual do ticket', () => {
  const ticket = 70

  it('acima do limite, aprovar leva dois cliques', () => {
    // R$ 15 num ticket de R$ 70: 21,4% do ticket, acima dos 20% padrão.
    const custo = 15
    expect(precisaDeSegundaConfirmacao(custo, ticket)).toBe(true)

    const primeiro = clicarAprovar(DECISAO_INICIAL, true)
    expect(primeiro.decisao).toBe('pendente')
    expect(primeiro.esperandoConfirmacao).toBe(true)

    const segundo = clicarAprovar(primeiro, true)
    expect(segundo.decisao).toBe('aprovada')
    expect(segundo.esperandoConfirmacao).toBe(false)
  })

  it('abaixo do limite, aprovar leva um clique', () => {
    // R$ 12 num ticket de R$ 70: 17,1% do ticket.
    expect(precisaDeSegundaConfirmacao(12, ticket)).toBe(false)
    expect(clicarAprovar(DECISAO_INICIAL, false).decisao).toBe('aprovada')
  })

  it('exatamente no limite ainda é um clique', () => {
    const limite = ticket * (PERCENTUAL_PADRAO_DE_SEGUNDA_CONFIRMACAO / 100)
    expect(precisaDeSegundaConfirmacao(limite, ticket)).toBe(false)
  })

  it('o primeiro clique avisa na tela, e o aviso aparece antes do botão', () => {
    const html = renderizar({ decisao: 'pendente', esperandoConfirmacao: true })
    expect(html).toContain('Clique em aprovar de novo para confirmar.')
    expect(html).toContain('Confirmar e aprovar')
    expect(html.indexOf('de novo para confirmar')).toBeLessThan(
      html.indexOf('Confirmar e aprovar'),
    )
  })
})

describe('§7.3 — a decisão fica visível e dá para desfazer', () => {
  it('decidida, a tela diz o que gravou e oferece desfazer', () => {
    const html = renderizar({ decisao: 'aprovada', esperandoConfirmacao: false })
    expect(html).toContain('Decisão gravada')
    expect(html).toContain('Desfazer')
  })

  it('desfazer devolve a ação para pendente', () => {
    expect(desfazer()).toEqual(DECISAO_INICIAL)
  })
})

describe('§7.3 — "por que estou vendo isso" traz o motivo, o peso, o limite e a fonte', () => {
  it('mostra os quatro, no texto do dono', () => {
    const html = renderizar()
    expect(html).toContain('Por que estou vendo isso')
    expect(html).toContain(cartao.regraDoMotor)
    // O texto vem de `fichasDoCartao`, não de prosa repetida aqui.
    for (const ficha of fichasDoCartao(cartao.frente, cartao.fichasCitadas)) {
      expect(html).toContain(ficha.degrau)
      expect(html).toContain(ficha.limite)
      expect(ficha.limite.length).toBeGreaterThan(0)
      if (ficha.fonte) expect(html).toContain(ficha.fonte)
    }
  })

  it('não mostra código de ficha nem documento interno ao dono', () => {
    const html = renderizar()
    expect(html).not.toMatch(/F-[A-Z]+-\d|§|\bspec\b|motor|desta equipe|premissa do case/i)
  })
})

describe('o link para o "saiba mais"', () => {
  it('leva para a rota da ação, sem tirar os botões de decisão', () => {
    const html = renderizar()
    expect(html).toContain('href="/casa/cantina-do-bairro/acao/2"')
    expect(html).toContain('Entender esta ação')
    expect(html).toContain('Aprovar')
    expect(html).toContain('Ajustar')
    expect(html).toContain('Agora não')
  })

  it('fica depois do "por que estou vendo isso" e antes do pior caso', () => {
    const html = renderizar()
    const link = html.indexOf('Entender esta ação')
    expect(link).toBeGreaterThan(html.indexOf('</details>'))
    expect(link).toBeLessThan(html.indexOf('-R$ 450,00'))
  })
})
