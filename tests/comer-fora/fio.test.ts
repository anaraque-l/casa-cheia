// O fio entre a decisão do dono e a plataforma.
//
// A afirmação que estes testes medem, em vez de deduzir: **a decisão do dono
// não depende da publicação.** Falha, recusa, ausência de segredo — nada disso
// pode virar erro para quem clicou.

import { describe, expect, it } from 'vitest'

import { publicarDecisao } from '../../lib/comer-fora/fio'
import { repositorioEmMemoria, type Repositorio } from '../../lib/comer-fora/repositorio'

const SEGREDO = 'segredo-de-teste-do-comer-fora'
const AGORA = new Date('2026-12-07T12:00:00.000Z')

const CARTAO = {
  slug: 'casa-cheia-exemplo',
  ordem: 1,
  semanaIso: '2026-W49',
  frente: 'horario_vazio' as const,
  decisao: 'ajustada' as const,
  ajuste: {
    tipo: 'cupom',
    valor: 12,
    minimoPedido: 40,
    tetoResgatesSemana: 60,
    validadeDias: 14,
    periodo: 'jantar',
    diasSemana: [2, 3],
  },
}

function ctx(extra: Partial<{ repositorio: Repositorio; segredo: string | null }> = {}) {
  return { repositorio: repositorioEmMemoria(), segredo: SEGREDO, agora: AGORA, ...extra }
}

describe('publicarDecisao', () => {
  it('publica o cartão ajustado e devolve o estado', async () => {
    const r = await publicarDecisao(ctx(), CARTAO)
    expect(r.publicou).toBe(true)
    if (r.publicou) {
      expect(r.id).toMatch(/^acao_[0-9a-f]{12}$/)
      expect(r.status).toBe('no_ar')
      expect(r.recusa).toBeNull()
    }
  })

  it('o mesmo cartão clicado duas vezes não vira duas ações', async () => {
    const compartilhado = ctx()
    const uma = await publicarDecisao(compartilhado, CARTAO)
    const outra = await publicarDecisao(compartilhado, CARTAO)
    if (!uma.publicou || !outra.publicou) throw new Error('as duas deveriam publicar')
    expect(outra.id).toBe(uma.id)
    expect(outra.repetida).toBe(true)
  })

  it('sem segredo, não tenta nada', async () => {
    const r = await publicarDecisao(ctx({ segredo: null }), CARTAO)
    expect(r).toEqual({ publicou: false, motivo: 'sem_segredo' })
  })

  it('não lança quando o armazém falha: devolve o motivo', async () => {
    const quebrado: Repositorio = {
      porId: async () => null,
      porChave: async () => {
        throw new Error('o armazém caiu')
      },
      guardar: async () => {},
      guardarEventos: async () => {},
    }
    const r = await publicarDecisao(ctx({ repositorio: quebrado }), CARTAO)
    expect(r).toEqual({ publicou: false, motivo: 'falhou' })
  })

  it('o cartão só aprovado não publica, e isso não é falha', async () => {
    const r = await publicarDecisao(ctx(), { ...CARTAO, decisao: 'aprovada', ajuste: null })
    expect(r).toEqual({ publicou: false, motivo: 'cartao_sem_parametros' })
  })

  it('recusa da plataforma volta como recusa, não como erro', async () => {
    const r = await publicarDecisao(ctx(), {
      ...CARTAO,
      ajuste: { ...CARTAO.ajuste, valor: 90 },
    })
    expect(r.publicou).toBe(true)
    if (r.publicou) {
      expect(r.status).toBe('recusada')
      expect(r.recusa).toBe('beneficio_acima_do_teto')
    }
  })
})
