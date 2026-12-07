// O contrato da publicação: o que a API aceita, o que recusa e o que recusa
// **sem ser erro**. Nada aqui toca a rede nem o modelo.

import { describe, expect, it } from 'vitest'

import { publicarAcao, recusaDaPlataforma, statusDaAcao } from '../../lib/comer-fora/publicar'
import { repositorioEmMemoria } from '../../lib/comer-fora/repositorio'

const SEGREDO = 'segredo-de-teste-do-comer-fora'
const AGORA = new Date('2026-12-07T12:00:00.000Z')

function contexto() {
  return { repositorio: repositorioEmMemoria(), segredo: SEGREDO, agora: AGORA }
}

const CUPOM = {
  slug: 'casa-cheia-exemplo',
  ordem: 1,
  tipo: 'cupom_em_horario',
  parametros: { diaSemana: 2, periodo: 'jantar', percentualDesconto: 15, limiteDeResgates: 40 },
  chaveDeIdempotencia: 'casa-cheia-exemplo-2026-W49-1',
}

describe('o contrato de cada tipo de ação', () => {
  it('aceita os quatro tipos com os parâmetros deles', async () => {
    const pedidos = [
      CUPOM,
      {
        ...CUPOM,
        tipo: 'mensagem_perto_do_premio',
        parametros: { selosFaltando: 1, texto: 'Falta um selo para o seu prêmio. Te esperamos.' },
        chaveDeIdempotencia: 'chave-mensagem-01',
      },
      {
        ...CUPOM,
        tipo: 'troca_de_cartela',
        parametros: { totalSelosAtual: 10, totalSelosNovo: 8, mantemSelosAcumulados: true },
        chaveDeIdempotencia: 'chave-cartela-01',
      },
      {
        ...CUPOM,
        tipo: 'display_no_salao',
        parametros: { peca: 'mesa', quantidade: 12 },
        chaveDeIdempotencia: 'chave-display-01',
      },
    ]

    const ctx = contexto()
    for (const pedido of pedidos) {
      const r = await publicarAcao(ctx, pedido)
      expect(r.ok, `${pedido.tipo} deveria ser aceito`).toBe(true)
    }
  })

  it('recusa parâmetro de outro tipo', async () => {
    const r = await publicarAcao(contexto(), {
      ...CUPOM,
      tipo: 'display_no_salao',
      parametros: { diaSemana: 2, periodo: 'jantar', percentualDesconto: 15, limiteDeResgates: 40 },
    })
    expect(r.ok).toBe(false)
    if (!r.ok && r.erro === 'pedido_invalido') expect(r.problemas.length).toBeGreaterThan(0)
  })

  it('recusa campo desconhecido em vez de ignorar', async () => {
    const r = await publicarAcao(contexto(), {
      ...CUPOM,
      parametros: { ...CUPOM.parametros, clienteId: 'abc' },
    })
    expect(r.ok).toBe(false)
  })

  it('recusa desconto fora da faixa e ordem fora da semana', async () => {
    const fora = await publicarAcao(contexto(), {
      ...CUPOM,
      parametros: { ...CUPOM.parametros, percentualDesconto: 90 },
    })
    expect(fora.ok).toBe(false)

    const ordem = await publicarAcao(contexto(), { ...CUPOM, ordem: 9 })
    expect(ordem.ok).toBe(false)
  })

  it('recusa id interno no lugar do slug público', async () => {
    const r = await publicarAcao(contexto(), { ...CUPOM, slug: 'Casa_Cheia_42' })
    expect(r.ok).toBe(false)
    if (!r.ok && r.erro === 'pedido_invalido') {
      expect(r.problemas.some((p) => p.campo === 'slug')).toBe(true)
    }
  })

  it('recusa dado pessoal no texto da mensagem, e não o guarda', async () => {
    const ctx = contexto()
    const r = await publicarAcao(ctx, {
      ...CUPOM,
      tipo: 'mensagem_perto_do_premio',
      parametros: { selosFaltando: 2, texto: 'Fale com a gente em contato@casa.com.br, falta pouco.' },
      chaveDeIdempotencia: 'chave-com-email-01',
    })
    expect(r.ok).toBe(false)
    if (!r.ok && r.erro === 'pedido_invalido') {
      expect(r.problemas[0].campo).toBe('parametros.texto')
    }
    expect(await ctx.repositorio.porChave(CUPOM.slug, 'chave-com-email-01')).toBeNull()
  })
})

describe('a recusa da plataforma simulada', () => {
  it('é 201 com status recusada, não erro', async () => {
    const r = await publicarAcao(contexto(), {
      ...CUPOM,
      parametros: { ...CUPOM.parametros, percentualDesconto: 55 },
    })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.acao.recusa).toBe('desconto_acima_do_teto')
      expect(statusDaAcao(r.acao, AGORA)).toBe('recusada')
    }
  })

  it('só depende dos parâmetros: a mesma ação é recusada sempre', () => {
    const pedido = {
      ...CUPOM,
      parametros: { ...CUPOM.parametros, percentualDesconto: 55 },
    } as never
    expect(recusaDaPlataforma(pedido)).toBe(recusaDaPlataforma(pedido))
  })

  it('tem um motivo por tipo com teto', async () => {
    const cartela = await publicarAcao(contexto(), {
      ...CUPOM,
      tipo: 'troca_de_cartela',
      parametros: { totalSelosAtual: 8, totalSelosNovo: 16, mantemSelosAcumulados: false },
    })
    const display = await publicarAcao(contexto(), {
      ...CUPOM,
      tipo: 'display_no_salao',
      parametros: { peca: 'vitrine', quantidade: 40 },
    })
    if (cartela.ok) expect(cartela.acao.recusa).toBe('cartela_longa_demais')
    if (display.ok) expect(display.acao.recusa).toBe('tiragem_acima_do_teto')
  })
})

describe('o status, derivado do relógio', () => {
  it('vai de agendada a encerrada sem ninguém mexer no repositório', async () => {
    const r = await publicarAcao(contexto(), CUPOM)
    if (!r.ok) throw new Error('a publicação deveria ter dado certo')

    const antes = new Date(Date.parse(r.acao.janela.inicio) - 1000)
    const dentro = new Date(Date.parse(r.acao.janela.inicio) + 1000)
    const depois = new Date(Date.parse(r.acao.janela.fim) + 1000)

    expect(statusDaAcao(r.acao, antes)).toBe('agendada')
    expect(statusDaAcao(r.acao, dentro)).toBe('no_ar')
    expect(statusDaAcao(r.acao, depois)).toBe('encerrada')
  })

  it('abre uma janela de sete dias a partir do pedido', async () => {
    const r = await publicarAcao(contexto(), CUPOM)
    if (!r.ok) throw new Error('a publicação deveria ter dado certo')
    const dias = (Date.parse(r.acao.janela.fim) - Date.parse(r.acao.janela.inicio)) / 86_400_000
    expect(dias).toBe(7)
  })
})
