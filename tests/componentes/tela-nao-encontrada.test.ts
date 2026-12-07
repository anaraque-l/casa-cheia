// A tela de "não encontrado": em português, com o prazo vindo da constante e o caminho de volta à entrada.
//
// Mesmo método de `saiba-mais.test.ts`: `renderToStaticMarkup`, sem jsdom.

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { TelaNaoEncontrada } from '../../componentes/telas/TelaNaoEncontrada/TelaNaoEncontrada'
import { PRAZO_DA_CASA_CRIADA_EM_DIAS } from '../../lib/db/cadastro'

const daCasa = renderToStaticMarkup(createElement(TelaNaoEncontrada, { daCasa: true }))
const generica = renderToStaticMarkup(createElement(TelaNaoEncontrada))

describe('TelaNaoEncontrada', () => {
  it('da casa: diz os dois motivos e cita o prazo da constante', () => {
    expect(daCasa).toContain('Não achamos esta casa')
    expect(daCasa).toContain('apagado a casa')
    expect(daCasa).toContain(`${PRAZO_DA_CASA_CRIADA_EM_DIAS} dias`)
  })

  it('as duas levam de volta à entrada', () => {
    for (const html of [daCasa, generica]) {
      expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Voltar para a entrada<\/a>/)
    }
  })

  it('genérica: não fala de casa nem de prazo', () => {
    expect(generica).toContain('Não achamos esta página')
    expect(generica).not.toContain('dias')
  })

  it('nada de inglês nem de jargão interno', () => {
    for (const html of [daCasa, generica]) {
      expect(html).not.toMatch(/This page|could not be found|404/i)
      expect(html).not.toMatch(/spec|motor|ficha|premissa/i)
    }
  })
})
