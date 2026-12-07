// tests/comer-fora/frase-na-tela.test.ts — a linha que o dono lê quando a ação sai da tela
//
// Import por caminho relativo: o vitest deste projeto não resolve `@/`.

import { describe, expect, it } from 'vitest'
import { estadoDaPublicacao, fraseDoComerFora, type PublicacaoNaTela } from '../../logica/frase-do-comer-fora'
import { FRASE_DA_RECUSA } from '../../lib/comer-fora/publicar'

const ESTADOS: PublicacaoNaTela[] = [
  'publicada',
  'repetida',
  'beneficio_acima_do_teto',
  'cartela_longa_demais',
  'tiragem_acima_do_teto',
]

describe('frase do Comer Fora na tela', () => {
  it('toda recusa da plataforma tem frase de dono', () => {
    // Se amanhã nascer um motivo novo de recusa, ele precisa chegar à tela com
    // texto próprio em vez de sumir.
    for (const motivo of Object.keys(FRASE_DA_RECUSA)) {
      expect(ESTADOS).toContain(motivo)
    }
  })

  it('cada estado tem uma frase curta e em português', () => {
    for (const estado of ESTADOS) {
      const frase = fraseDoComerFora(estado)
      expect(frase.length).toBeGreaterThan(20)
      expect(frase.length).toBeLessThanOrEqual(90)
      expect(frase).toMatch(/Comer Fora/)
      expect(frase.endsWith('.')).toBe(true)
    }
  })

  it('não leva jargão interno nem número sem origem', () => {
    for (const estado of ESTADOS) {
      const frase = fraseDoComerFora(estado)
      expect(frase).not.toMatch(/spec|§|motor|ficha|premissa|degrau|F-[A-Z]{3}-\d/i)
      // Número em tela do dono só entra com a origem junto; o limite da
      // plataforma é valor do simulador, então ele não aparece na frase.
      expect(frase).not.toMatch(/\d/)
    }
  })

  it('separa publicada de repetida', () => {
    expect(fraseDoComerFora('publicada')).not.toBe(fraseDoComerFora('repetida'))
    expect(fraseDoComerFora('publicada')).toMatch(/^Pronto/)
  })
})

describe('do relato do fio para a tela', () => {
  it('silencia quando não houve publicação', () => {
    for (const motivo of ['sem_segredo', 'falhou', 'cartao_sem_parametros', 'decisao_que_nao_publica'] as const) {
      expect(estadoDaPublicacao({ publicou: false, motivo })).toBeNull()
    }
  })

  it('diz publicada na primeira vez e repetida na segunda', () => {
    const base = { publicou: true as const, id: 'acao_0123456789ab', status: 'no_ar', recusa: null }
    expect(estadoDaPublicacao({ ...base, repetida: false })).toBe('publicada')
    expect(estadoDaPublicacao({ ...base, repetida: true })).toBe('repetida')
  })

  it('a recusa da plataforma passa na frente da repetição', () => {
    const r = estadoDaPublicacao({
      publicou: true,
      id: 'acao_0123456789ab',
      status: 'recusada',
      repetida: true,
      recusa: 'beneficio_acima_do_teto',
    })
    expect(r).toBe('beneficio_acima_do_teto')
    expect(fraseDoComerFora(r!)).toMatch(/não publicou/)
  })
})
