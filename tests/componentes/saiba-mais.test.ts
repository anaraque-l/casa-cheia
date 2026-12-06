// A página "saiba mais" de uma ação, renderizada com uma casa de exemplo.
//
// Mesmo método de `cartao-da-acao.test.ts`: `renderToStaticMarkup`, sem jsdom.
// O que se cobra é ordem no HTML: as seis seções em sequência, o degrau antes
// do número do impacto e o pior caso antes de qualquer melhor caso.

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SaibaMais } from '../../componentes/oportunidade/SaibaMais/SaibaMais'
import { oportunidadeDaAcao, ROTULO_DO_DEGRAU } from '../../lib/agente/oportunidade'
import { fichasDoCartao } from '../../logica/fichas-do-cartao'
import { acaoDoCartao } from '../../logica/oportunidade-do-cartao'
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
      '1. O que vimos',
      '2. O que os dados mostram',
      '3. Como chegamos lá',
      '4. Por que importa',
      '5. O que fazer',
      '6. Como acompanhar',
    ].map((t) => html.indexOf(t))
    expect(titulos.every((i) => i > -1)).toBe(true)
    expect([...titulos].sort((a, b) => a - b)).toEqual(titulos)
    expect(html.match(/<h2/g)).toHaveLength(1)
    expect(html.match(/<h3/g)).toHaveLength(6)
    expect(html).not.toContain('<h1')
  })

  it('o que vimos traz o título e a frase do cartão', () => {
    const html = renderizar()
    expect(html).toContain(cartao.tituloDoCartao)
    expect(html).toContain(cartao.fraseAbertura)
  })

  it('como chegamos lá traz a regra do motor e cada ficha com degrau, fonte e limite', () => {
    const html = renderizar()
    const { comoConcluimos } = oportunidadeDaAcao(acaoDoCartao(cartao, numeros))
    expect(html).toContain(comoConcluimos.regraDoMotor)
    for (const ficha of fichasDoCartao(cartao.frente, cartao.fichasCitadas)) {
      expect(html).toContain(ficha.degrau)
      expect(html).toContain(ficha.fonte)
      expect(html).toContain(ficha.limite)
    }
  })

  it('o que fazer diz quem decide, e o acompanhamento leva a Resultados', () => {
    const html = renderizar()
    expect(html).toContain('Quem decide:')
    expect(html).toContain(`href="/casa/${casaId}/resultados"`)
    expect(html).toContain(`href="/casa/${casaId}"`)
  })
})

describe('saiba mais — o peso antes do número', () => {
  it('o degrau da evidência aparece antes de qualquer número de impacto', () => {
    const html = renderizar()
    const degrau = html.indexOf(ROTULO_DO_DEGRAU.estimado)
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
    expect(html).toContain('Sem número de impacto para a sua casa ainda')
    expect(html).not.toContain('R$')
  })
})
