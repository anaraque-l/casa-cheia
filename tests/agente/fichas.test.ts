import { describe, expect, it } from 'vitest'

import {
  FICHAS,
  ErroFicha,
  fichasPara,
  validarCitacoes
} from '../../lib/agente/fichas'
import type { Frente } from '../../lib/motor/semana'

const TODAS_AS_FRENTES: Frente[] = ['cartela', 'horario_vazio', 'salao', 'retorno']

describe('a base de fichas', () => {
  it('nenhuma ficha existe sem fonte e sem limite', () => {
    for (const f of FICHAS) {
      expect(f.fonte.trim(), `ficha ${f.id} sem fonte`).not.toBe('')
      expect(f.limite.trim(), `ficha ${f.id} sem limite`).not.toBe('')
      expect(f.afirmacao.trim(), `ficha ${f.id} sem afirmação`).not.toBe('')
    }
  })

  it('todo id é único', () => {
    const ids = FICHAS.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('toda ficha serve ao menos uma frente, e só frentes que existem', () => {
    for (const f of FICHAS) {
      expect(f.frente.length, `ficha ${f.id} sem frente`).toBeGreaterThan(0)
      for (const fr of f.frente) expect(TODAS_AS_FRENTES).toContain(fr)
    }
  })

  it('só as fichas de conduta são transversais, e toda F-HUM é uma delas', () => {
    for (const f of FICHAS) {
      expect(f.transversal, `ficha ${f.id}`).toBe(f.id.startsWith('F-HUM-'))
    }
    expect(FICHAS.filter((f) => f.transversal).length).toBeGreaterThan(0)
  })

  it('toda frente tem ao menos uma ficha de evidência, não só conduta', () => {
    for (const fr of TODAS_AS_FRENTES) {
      const evidencias = FICHAS.filter((f) => !f.transversal && f.frente.includes(fr))
      expect(evidencias.length, `frente ${fr} só tem ficha de conduta`).toBeGreaterThan(0)
    }
  })

  it('toda ficha tem data de revisão no formato AAAA-MM-DD', () => {
    for (const f of FICHAS) expect(f.revisarEm).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('a ficha de premissa do briefing não é apresentada como fato do mercado', () => {
    const premissa = FICHAS.find((f) => f.id === 'F-SALAO-02')
    expect(premissa).toBeDefined()
    expect(premissa!.fonte.toLowerCase()).toContain('briefing')
    expect(premissa!.limite.toLowerCase()).toContain('premissa')
  })

  it('a ficha de Nunes e Drèze traz direção, e nunca número', () => {
    const so_direcao = FICHAS.find((f) => f.id === 'F-CART-04')
    expect(so_direcao).toBeDefined()
    expect(so_direcao!.numero).toBeNull()
  })
})

describe('fichasPara', () => {
  it('devolve só fichas daquela frente', () => {
    for (const frente of TODAS_AS_FRENTES) {
      const selecionadas = fichasPara(frente)
      expect(selecionadas.length, `frente ${frente} sem ficha`).toBeGreaterThan(0)
      for (const f of selecionadas) expect(f.frente).toContain(frente)
    }
  })

  it('a frente da cartela leva as três afirmações de Kivetz', () => {
    const ids = fichasPara('cartela').map((f) => f.id)
    expect(ids).toContain('F-CART-01')
    expect(ids).toContain('F-CART-02')
    expect(ids).toContain('F-CART-03')
  })

  it('toda frente leva as fichas de humano no circuito', () => {
    for (const frente of TODAS_AS_FRENTES) {
      const ids = fichasPara(frente).map((f) => f.id)
      expect(ids.some((id) => id.startsWith('F-HUM-')), `frente ${frente}`).toBe(true)
    }
  })

  it('devolve cópia: mexer no resultado não mexe na base', () => {
    const antes = fichasPara('cartela').length
    fichasPara('cartela').pop()
    expect(fichasPara('cartela').length).toBe(antes)
  })
})

describe('validarCitacoes', () => {
  const enviadas = fichasPara('cartela')

  it('aceita resposta que cita id enviado', () => {
    const r = validarCitacoes(
      { frentes: ['cartela'], fichasCitadas: ['F-CART-01'] },
      enviadas
    )
    expect(r.valida).toBe(true)
    expect(r.motivos).toEqual([])
  })

  it('recusa id inventado', () => {
    const r = validarCitacoes(
      { frentes: ['cartela'], fichasCitadas: ['F-CART-99'] },
      enviadas
    )
    expect(r.valida).toBe(false)
    expect(r.motivos.join(' ')).toContain('F-CART-99')
  })

  it('recusa id que existe na base mas não foi enviado', () => {
    const deOutraFrente = FICHAS.find(
      (f) => !f.frente.includes('cartela') && !f.id.startsWith('F-HUM-')
    )
    expect(deOutraFrente).toBeDefined()
    const r = validarCitacoes(
      { frentes: ['cartela'], fichasCitadas: [deOutraFrente!.id] },
      enviadas
    )
    expect(r.valida).toBe(false)
  })

  it('recusa afirmação sobre uma frente sem nenhuma ficha dela', () => {
    const r = validarCitacoes({ frentes: ['cartela'], fichasCitadas: [] }, enviadas)
    expect(r.valida).toBe(false)
    expect(r.motivos.join(' ')).toContain('cartela')
  })

  it('recusa frente que o motor não elegeu, mesmo com ficha certa', () => {
    const r = validarCitacoes(
      { frentes: ['horario_vazio'], fichasCitadas: ['F-CART-01'] },
      enviadas
    )
    expect(r.valida).toBe(false)
  })

  it('junta os motivos em vez de parar no primeiro', () => {
    const r = validarCitacoes(
      { frentes: ['cartela', 'retorno'], fichasCitadas: ['F-CART-99'] },
      enviadas
    )
    expect(r.motivos.length).toBeGreaterThan(1)
  })

  it('resposta sem frente nenhuma é recusada, não aceita em silêncio', () => {
    const r = validarCitacoes({ frentes: [], fichasCitadas: [] }, enviadas)
    expect(r.valida).toBe(false)
  })

  it('lista vazia de fichas enviadas é erro de programação, não de resposta', () => {
    expect(() =>
      validarCitacoes({ frentes: ['cartela'], fichasCitadas: ['F-CART-01'] }, [])
    ).toThrow(ErroFicha)
  })
})
