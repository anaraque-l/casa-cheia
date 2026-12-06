// A página "saiba mais" de uma ação, renderizada com uma casa de exemplo.
//
// Mesmo método de `cartao-da-acao.test.ts`: `renderToStaticMarkup`, sem jsdom.
// O que se cobra é ordem no HTML: as seis seções em sequência, o degrau antes
// do número do impacto e o pior caso antes de qualquer melhor caso.

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SaibaMais } from '../../componentes/oportunidade/SaibaMais/SaibaMais'
import { oportunidadeDaAcao } from '../../lib/agente/oportunidade'
import { fichasDoCartao } from '../../logica/fichas-do-cartao'
import { acaoDoCartao, DEGRAU_PARA_O_DONO } from '../../logica/oportunidade-do-cartao'
import { nomear } from '../../lib/motor/numeros'
import type { CartaoDaSemana } from '../../contratos/semana'
import type { NumeroNomeado } from '../../lib/motor/tipos'

const casaId = 'cantina-do-bairro'

const numeros: Record<string, NumeroNomeado> = Object.fromEntries(
  [
    nomear('horarios_checkins_terca_jantar', 6, 'contagem', 0, 'check-ins na terça, no jantar'),
    nomear('beneficio_pior_caso', -450, 'BRL', 2, 'pior caso da semana, no teto'),
    nomear('beneficio_custo_maximo_semana', 450, 'BRL', 2, 'custo máximo da semana'),
    nomear('beneficio_equilibrio_em_10', 8, 'contagem', 0, 'de cada 10 resgates para se pagar'),
  ].map((n) => [n.nome, n]),
)

const cartao: CartaoDaSemana = {
  ordem: 2,
  frente: 'horario_vazio',
  etiqueta: 'Horário vazio',
  variante: 'horario_vazio',
  autonomia: 'dono_decide',
  tituloDoCartao: 'Terça no jantar é o seu turno mais fraco',
  fraseAbertura: 'Cupom só nesse turno, com pedido mínimo.',
  regraDoMotor: 'Regra do horário vazio.',
  fichasCitadas: ['F-HOR-01', 'F-IFOOD-03'],
  // O cartão cita o custo e o equilíbrio: são números de impacto, e a página
  // tem que mostrá-los só depois do degrau.
  numerosCitados: ['horarios_checkins_terca_jantar', 'beneficio_custo_maximo_semana', 'beneficio_equilibrio_em_10'],
  chavePiorCaso: 'beneficio_pior_caso',
  destinoDoAjuste: 'beneficio',
}

function renderizar(c: CartaoDaSemana = cartao): string {
  const oportunidade = oportunidadeDaAcao(acaoDoCartao(c, numeros))
  return renderToStaticMarkup(
    createElement(SaibaMais, {
      casaId,
      cartao: c,
      oportunidade,
      fichas: fichasDoCartao(c.frente, c.fichasCitadas),
      piorCaso: c.chavePiorCaso ? numeros[c.chavePiorCaso] : undefined,
    }),
  )
}

describe('saiba mais — as seis seções', () => {
  it('aparecem na ordem, como h3 debaixo de um único h2', () => {
    const html = renderizar()
    const titulos = [
      'O que vimos',
      'Por que importa',
      'De onde vem essa sugestão',
      'O que fazer',
      'O que esperar',
      'Como você vai saber',
    ].map((t) => html.indexOf(`<h3>${t}</h3>`))
    expect(titulos.every((i) => i > -1)).toBe(true)
    expect([...titulos].sort((a, b) => a - b)).toEqual(titulos)
    expect(html.match(/<h2/g)).toHaveLength(1)
    expect(html.match(/<h3/g)).toHaveLength(6)
    expect(html).not.toContain('<h1')
    // Os passos são uma lista ordenada: a ordem não depende só do número pintado.
    expect(html.match(/<li class="cc-etapa"/g)).toHaveLength(6)
  })

  it('o que vimos traz o título e a frase do cartão', () => {
    const html = renderizar()
    expect(html).toContain(cartao.tituloDoCartao)
    expect(html).toContain(cartao.fraseAbertura)
  })

  it('de onde vem traz o motivo do cartão e cada evidência com peso, limite e fonte', () => {
    const html = renderizar()
    expect(html).toContain(cartao.regraDoMotor)
    for (const ficha of fichasDoCartao(cartao.frente, cartao.fichasCitadas)) {
      expect(html).toContain(ficha.degrau)
      expect(html).toContain(ficha.limite)
      if (ficha.fonte) expect(html).toContain(ficha.fonte)
    }
  })

  it('o que fazer diz quem decide, e o acompanhamento leva a Resultados', () => {
    const html = renderizar()
    const { acao } = oportunidadeDaAcao(acaoDoCartao(cartao, numeros))
    expect(html).toContain(acao.quemDecide)
    expect(html).toContain(`href="/casa/${casaId}/resultados"`)
    expect(html).toContain(`href="/casa/${casaId}"`)
  })
})

describe('saiba mais — o peso antes do número', () => {
  it('o degrau da evidência aparece antes de qualquer número de impacto', () => {
    const html = renderizar()
    const degrau = html.indexOf(DEGRAU_PARA_O_DONO.estimado)
    expect(degrau).toBeGreaterThan(-1)
    for (const chave of ['beneficio_pior_caso', 'beneficio_custo_maximo_semana', 'beneficio_equilibrio_em_10']) {
      const onde = html.indexOf(numeros[chave].formatado)
      expect(onde, chave).toBeGreaterThan(degrau)
    }
  })

  it('o pior caso aparece antes de qualquer melhor caso', () => {
    const html = renderizar()
    const pior = html.indexOf('-R$ 450,00')
    expect(pior).toBeGreaterThan(-1)
    expect(pior).toBeLessThan(html.indexOf('R$ 450,00', pior + 1))
    const melhor = html.indexOf('melhor caso')
    if (melhor > -1) expect(pior).toBeLessThan(melhor)
  })

  it('sem número de impacto, a página diz isso em vez de prometer', () => {
    const salao: CartaoDaSemana = {
      ...cartao,
      ordem: 3,
      frente: 'salao',
      etiqueta: 'Salão',
      variante: 'salao',
      autonomia: 'ia_sozinha',
      fichasCitadas: ['F-SALAO-01'],
      numerosCitados: [],
      chavePiorCaso: null,
      destinoDoAjuste: null,
    }
    const html = renderizar(salao)
    expect(html).toContain('Ainda não há número de resultado para a sua casa')
    expect(html).not.toContain('R$')
  })
})

describe('saiba mais — fala com o dono, não com o time', () => {
  it('não mostra código de ficha, spec, motor nem jargão de bastidor', () => {
    const html = renderizar()
    expect(html).not.toMatch(/F-[A-Z]+-\d|§|\bspec\b|motor|desta equipe|premissa do case|grupo de controle/i)
  })
})
