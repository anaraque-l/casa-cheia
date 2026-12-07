// A tradução do cartão decidido para o pedido da plataforma.
//
// O que estes testes fixam é uma **medição**, não uma preferência: o cartão da
// semana é gravado sem parâmetro operacional (`lib/agente/gravar.ts` insere
// `beneficio_proposto` nulo e nenhum `beneficio_id`), então aprovar sem
// ajustar não tem o que publicar. Quem tem os parâmetros é o ajuste do dono.
//
// Se um dia o cartão passar a carregar o benefício proposto, é este arquivo
// que muda primeiro — e é por isso que ele existe.

import { describe, expect, it } from 'vitest'

import { chaveDoCartao, pedidoDaPlataforma } from '../../lib/comer-fora/traducao'

const AJUSTE_DO_BENEFICIO = {
  tipo: 'cupom' as const,
  valor: 12,
  minimoPedido: 40,
  tetoResgatesSemana: 60,
  validadeDias: 14,
  periodo: 'jantar' as const,
  diasSemana: [2, 3],
}

const BASE = {
  slug: 'casa-cheia-exemplo',
  ordem: 1,
  semanaIso: '2026-W49',
  frente: 'horario_vazio' as const,
  decisao: 'ajustada' as const,
  ajuste: AJUSTE_DO_BENEFICIO,
}

describe('o que publica', () => {
  it('traduz o ajuste do benefício campo a campo, sem converter nada', () => {
    const t = pedidoDaPlataforma(BASE)
    expect(t.publica).toBe(true)
    if (!t.publica) return
    expect(t.pedido.tipo).toBe('cupom_em_horario')
    expect(t.pedido.parametros).toEqual(AJUSTE_DO_BENEFICIO)
  })

  it('traduz a frente de retorno pelo mesmo caminho', () => {
    const t = pedidoDaPlataforma({ ...BASE, frente: 'retorno' })
    expect(t.publica).toBe(true)
  })

  it('traduz o ajuste da cartela', () => {
    const t = pedidoDaPlataforma({
      ...BASE,
      frente: 'cartela',
      ajuste: { metaCartela: 8, seloInicial: 1 },
    })
    expect(t.publica).toBe(true)
    if (t.publica) expect(t.pedido.parametros).toEqual({ metaCartela: 8, seloInicial: 1 })
  })

  it('aceita ajuste parcial da cartela, com selo inicial ausente', () => {
    const t = pedidoDaPlataforma({ ...BASE, frente: 'cartela', ajuste: { metaCartela: 8 } })
    expect(t.publica).toBe(true)
    if (t.publica) expect(t.pedido.parametros).toEqual({ metaCartela: 8, seloInicial: null })
  })

  it('dá a mesma chave de idempotência para o mesmo cartão da mesma semana', () => {
    const t = pedidoDaPlataforma(BASE)
    if (t.publica) expect(t.pedido.chaveDeIdempotencia).toBe(chaveDoCartao(BASE))
    expect(chaveDoCartao(BASE)).toBe('casa-cheia-exemplo-2026-W49-1')
  })
})

describe('o que não publica, e por quê', () => {
  it('aprovar sem ajustar não publica: o cartão não carrega parâmetro', () => {
    const t = pedidoDaPlataforma({ ...BASE, decisao: 'aprovada', ajuste: null })
    expect(t).toEqual({ publica: false, motivo: 'cartao_sem_parametros' })
  })

  it('o salão não publica: a peça e a tiragem não existem no produto', () => {
    const t = pedidoDaPlataforma({ ...BASE, frente: 'salao' })
    expect(t).toEqual({ publica: false, motivo: 'frente_sem_parametros_no_produto' })
  })

  it('ajuste fora do contrato não publica', () => {
    const t = pedidoDaPlataforma({ ...BASE, ajuste: { valor: 12 } })
    expect(t).toEqual({ publica: false, motivo: 'ajuste_fora_do_contrato' })
  })

  it('recusada e pendente não publicam', () => {
    for (const decisao of ['recusada', 'pendente'] as const) {
      expect(pedidoDaPlataforma({ ...BASE, decisao })).toEqual({
        publica: false,
        motivo: 'decisao_que_nao_publica',
      })
    }
  })

  it('não inventa número em nenhum caminho: ou traduz o ajuste, ou recusa', () => {
    const semAjuste = pedidoDaPlataforma({ ...BASE, decisao: 'aprovada', ajuste: null })
    expect(semAjuste.publica).toBe(false)
    // Com ajuste, todo valor publicado veio do ajuste, e nenhum outro.
    const com = pedidoDaPlataforma(BASE)
    if (com.publica) {
      expect(Object.values(com.pedido.parametros)).toEqual(Object.values(AJUSTE_DO_BENEFICIO))
    }
  })
})
