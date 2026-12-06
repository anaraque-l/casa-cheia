// O texto das fichas para o dono e o bloco de número grande.

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FICHAS } from '../../lib/agente/fichas'
import { fichasDoCartao, fichasSemTextoDoDono, TEXTO_DO_DONO } from '../../logica/fichas-do-cartao'
import { Indicador } from '../../componentes/semana/Indicador/Indicador'
import { nomear } from '../../lib/motor/numeros'

const JARGAO = /F-[A-Z]+-\d|§|\bspec\b|motor|desta equipe|premissa do case|briefing/i

describe('texto das fichas para o dono', () => {
  it('toda ficha do acervo tem texto para o dono', () => {
    expect(fichasSemTextoDoDono()).toEqual([])
  })

  it('nenhum texto do dono traz código, spec ou jargão de bastidor', () => {
    for (const [id, t] of Object.entries(TEXTO_DO_DONO)) {
      expect(`${t.afirmacao} ${t.limite} ${t.fonte ?? ''}`, id).not.toMatch(JARGAO)
      expect(t.limite.trim().length, id).toBeGreaterThan(0)
    }
  })

  it('critério e hipótese não mostram fonte; estudo e regra mostram', () => {
    for (const f of FICHAS) {
      const [naTela] = fichasDoCartao(f.frente[0], [f.id])
      if (f.tipo === 'criterio' || f.tipo === 'premissa') expect(naTela.fonte, f.id).toBeNull()
      else expect(naTela.fonte, f.id).toBeTruthy()
    }
  })

  it('o peso da hipótese não se passa por fato', () => {
    const [premissa] = fichasDoCartao('salao', ['F-SALAO-02'])
    expect(premissa.degrau).toBe('Hipótese a confirmar')
  })
})

describe('Indicador', () => {
  const terca = nomear('horarios_checkins_terca_jantar', 6, 'contagem', 0, 'check-ins na terça, no jantar')
  const sabado = nomear('horarios_checkins_sabado_jantar', 44, 'contagem', 0, 'check-ins no sábado, no jantar')

  it('mostra o número, a comparação e a leitura', () => {
    const html = renderToStaticMarkup(
      createElement(Indicador, { numero: terca, contra: sabado, leitura: 'Sobra mesa.' }),
    )
    expect(html).toContain(terca.formatado)
    expect(html).toContain(`contra ${sabado.formatado}`)
    expect(html).toContain('Sobra mesa.')
  })

  it('o alerta também é texto, não só cor', () => {
    const html = renderToStaticMarkup(createElement(Indicador, { numero: terca, alerta: true }))
    expect(html).toContain('Ponto de atenção')
  })
})
