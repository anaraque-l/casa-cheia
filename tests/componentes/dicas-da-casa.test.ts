// O catálogo de dicas: quando cada uma aparece.
//
// O que ele tem que garantir: a casa sem histórico vê a dica geral (nunca a
// extra, que fala de turno com contorno); a casa com mapa que decide vê a extra
// só quando há turno cheio e turno fraco; e a categoria filtra.

import { describe, expect, it } from 'vitest'
import { dicasDaCasa } from '../../logica/dicas-da-casa'

const ids = (c: Parameters<typeof dicasDaCasa>[0]) => dicasDaCasa(c).map((d) => d.id)

describe('dicasDaCasa', () => {
  it('primeira semana, sem mapa que decide: só a dica geral', () => {
    const r = dicasDaCasa({ mapaDecide: false, turnosCheios: 0, turnosFracos: 0 })
    expect(r.map((d) => d.escopo)).toEqual(['geral'])
  })

  it('mapa que decide, com turno cheio e fraco: a extra, e não a geral', () => {
    expect(ids({ mapaDecide: true, turnosCheios: 3, turnosFracos: 2 })).toEqual([
      'horarios-promocao-presencial-extra',
    ])
  })

  it('mapa que decide sem turno cheio, ou sem turno fraco: nenhuma dica', () => {
    expect(ids({ mapaDecide: true, turnosCheios: 0, turnosFracos: 2 })).toEqual([])
    expect(ids({ mapaDecide: true, turnosCheios: 3, turnosFracos: 0 })).toEqual([])
  })

  it('a categoria filtra o catálogo', () => {
    const c = { mapaDecide: false, turnosCheios: 0, turnosFracos: 0 }
    expect(dicasDaCasa(c, 'horarios')).toHaveLength(1)
  })

  it('texto de dica não leva número digitado (a tela só mostra o que o motor nomeou)', () => {
    const todas = [
      ...dicasDaCasa({ mapaDecide: false, turnosCheios: 0, turnosFracos: 0 }),
      ...dicasDaCasa({ mapaDecide: true, turnosCheios: 1, turnosFracos: 1 }),
    ]
    for (const d of todas) expect(`${d.titulo} ${d.texto}`).not.toMatch(/\d/)
  })
})
