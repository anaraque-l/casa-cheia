// A pergunta da semana passada: quem vê, o que pede e o que promete.

import { describe, it, expect, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { nomear } from '../../lib/motor/numeros'
import {
  OPCOES_DE_UTILIDADE,
  pedeDetalhe,
  respostaAoDono,
  perguntaDaAvaliacao,
} from '../../logica/avaliacao-da-semana'
// A Server Action não roda aqui: o teste só renderiza o formulário.
vi.mock('../../app/acoes-do-dono', () => ({ responderAvaliacao: vi.fn() }))

import { AvaliacaoDaSemana } from '../../componentes/semana/AvaliacaoDaSemana/AvaliacaoDaSemana'

const semanas = (n: number) => ({
  casa_semanas_de_uso: nomear('casa_semanas_de_uso', n, 'semana', 0, 'semanas de Comer Fora'),
})

describe('o que se pergunta', () => {
  it('na primeira semana, a pergunta é sobre as sugestões que a casa acabou de receber', () => {
    expect(perguntaDaAvaliacao(semanas(1))).toBe('As sugestões desta primeira semana ajudaram?')
    expect(perguntaDaAvaliacao({})).toBe('As sugestões desta primeira semana ajudaram?')
  })

  it('a partir da segunda semana, e com meses de uso, é sobre a semana passada', () => {
    expect(perguntaDaAvaliacao(semanas(6))).toBe('As sugestões da semana passada ajudaram?')
    expect(
      perguntaDaAvaliacao({
        casa_meses_de_uso: nomear('casa_meses_de_uso', 3, 'contagem', 0, 'meses de Comer Fora'),
      })
    ).toBe('As sugestões da semana passada ajudaram?')
  })
})

describe('as respostas', () => {
  it('são três, e só quem não achou útil é convidado a dizer o que faltou', () => {
    expect(OPCOES_DE_UTILIDADE.map((o) => o.valor)).toEqual(['ajudou', 'em_parte', 'nao_ajudou'])
    expect(pedeDetalhe(null)).toBe(false)
    expect(pedeDetalhe('ajudou')).toBe(false)
    expect(pedeDetalhe('em_parte')).toBe(true)
    expect(pedeDetalhe('nao_ajudou')).toBe(true)
  })

  it('o agradecimento não promete o que a tela não faz', () => {
    for (const o of OPCOES_DE_UTILIDADE) {
      expect(respostaAoDono(o.valor)).not.toMatch(/gravad|salv|enviad/i)
    }
  })
})

describe('a pergunta na tela', () => {
  const html = renderToStaticMarkup(createElement(AvaliacaoDaSemana, {
      casaId: 'cantina-do-bairro',
      pergunta: 'As sugestões da semana passada ajudaram?',
    }))

  it('é um grupo de opções com legenda, um título e as três respostas', () => {
    expect(html).toContain('<h3 id="avaliacao">As sugestões da semana passada ajudaram?</h3>')
    expect(html).toMatch(/<fieldset[^>]*>\s*<legend/)
    expect(html.match(/type="radio"/g)).toHaveLength(3)
  })

  it('diz antes do botão o que é salvo e o que não é, e o botão espera uma resposta', () => {
    const aviso = html.indexOf('Salvamos só a opção marcada. O texto do campo não é guardado.')
    const botao = html.indexOf('type="submit"')
    expect(aviso).toBeGreaterThan(-1)
    expect(aviso).toBeLessThan(botao)
    expect(html).toMatch(/type="submit"[^>]*disabled/)
  })
})
