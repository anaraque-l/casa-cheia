// lib/comer-fora/fio.ts
//
// O fio entre a decisão do dono e a plataforma. Fonte da verdade:
// docs/spec-api-conexao-comer-fora.md §4 e §11.
//
// **A regra que manda aqui: a decisão do dono nunca depende disto.** A
// aprovação já foi gravada quando este código roda; se a publicação falhar,
// for recusada ou nem acontecer, a resposta da tela é a mesma. Por isso nada
// daqui lança, e o resultado é um relato, não um erro.
//
// A publicação é feita contra o mesmo armazém que as rotas de
// `app/api/comer-fora/` servem — a ação publicada aqui aparece no
// `GET /api/comer-fora/acoes/<id>`. Numa integração de verdade, é exatamente
// aqui que entraria o cliente HTTP para o endereço da plataforma; o que muda é
// o transporte, não o contrato, que é o mesmo dos dois lados.

import { publicarAcao, statusDaAcao } from './publicar'
import { pedidoDaPlataforma, type CartaoDecidido, type MotivoDeNaoPublicar } from './traducao'
import type { Repositorio } from './repositorio'
import type { MotivoDaRecusa } from './tipos'

export type RelatoDaPublicacao =
  | { publicou: true; id: string; status: string; repetida: boolean; recusa: MotivoDaRecusa | null }
  | { publicou: false; motivo: MotivoDeNaoPublicar | 'sem_segredo' | 'falhou' }

export type ContextoDoFio = {
  repositorio: Repositorio
  /** Nulo quando `SEGREDO_COMER_FORA` não está configurado: aí o fio não tenta. */
  segredo: string | null
  agora: Date
}

/**
 * Traduz o cartão e publica, quando dá. Nunca lança: a lista de motivos é a
 * resposta, inclusive para falha inesperada.
 */
export async function publicarDecisao(
  ctx: ContextoDoFio,
  cartao: CartaoDecidido
): Promise<RelatoDaPublicacao> {
  if (!ctx.segredo) return { publicou: false, motivo: 'sem_segredo' }

  const traducao = pedidoDaPlataforma(cartao)
  if (!traducao.publica) return { publicou: false, motivo: traducao.motivo }

  try {
    const r = await publicarAcao(
      { repositorio: ctx.repositorio, segredo: ctx.segredo, agora: ctx.agora },
      traducao.pedido
    )
    if (!r.ok) return { publicou: false, motivo: 'falhou' }
    return {
      publicou: true,
      id: r.acao.id,
      status: statusDaAcao(r.acao, ctx.agora),
      repetida: r.repetida,
      recusa: r.acao.recusa,
    }
  } catch {
    // Qualquer coisa inesperada do lado da plataforma simulada morre aqui. A
    // decisão do dono já está gravada e não pode ser desfeita por isso.
    return { publicou: false, motivo: 'falhou' }
  }
}
