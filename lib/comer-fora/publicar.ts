// lib/comer-fora/publicar.ts
//
// Publicar a ação aprovada e ler o estado dela. Fonte da verdade:
// docs/spec-api-conexao-comer-fora.md §4, §5 e §6.
//
// Toda a lógica fica aqui, fora das rotas, e **o relógio entra por
// parâmetro**, como no motor: é o que torna janela, status e idempotência
// testáveis sem esperar o tempo passar.

import { filtrarTextoLivre } from '../privacidade/texto-livre'
import { PedidoDePublicacao, problemasDoZod, type ProblemaDoPedido } from './contrato'
import { identificadorDaAcao } from './assinatura'
import type { Repositorio } from './repositorio'
import type { AcaoPublicada, Janela, MotivoDaRecusa, StatusDaAcao, TipoDeAcao } from './tipos'

/**
 * A janela vale sete dias a partir do pedido, para casar com a semana do
 * produto. É escolha deste simulador, não número do briefing.
 */
export const DIAS_DA_JANELA = 7

const UM_DIA_EM_MS = 24 * 60 * 60 * 1000

/**
 * Os tetos da plataforma simulada. Existem para que o caminho da recusa esteja
 * construído e testado antes de haver uma plataforma de verdade com regras
 * comerciais próprias; os números são de partida, do case.
 */
export const TETOS_DA_PLATAFORMA = {
  /** R$ por resgate, ou pontos percentuais no cashback, como `BeneficioLido` documenta. */
  valorDoBeneficio: 50,
  metaCartela: 12,
  tiragemDoDisplay: 30,
} as const

export type Recusa = { motivo: MotivoDaRecusa; frase: string }

/** Pura, e só olha os parâmetros: a mesma ação é recusada sempre, ou nunca. */
export function recusaDaPlataforma(pedido: PedidoDePublicacao): MotivoDaRecusa | null {
  switch (pedido.tipo) {
    case 'cupom_em_horario':
      return pedido.parametros.valor > TETOS_DA_PLATAFORMA.valorDoBeneficio
        ? 'beneficio_acima_do_teto'
        : null
    case 'troca_de_cartela':
      return pedido.parametros.metaCartela > TETOS_DA_PLATAFORMA.metaCartela
        ? 'cartela_longa_demais'
        : null
    case 'display_no_salao':
      return pedido.parametros.quantidade > TETOS_DA_PLATAFORMA.tiragemDoDisplay
        ? 'tiragem_acima_do_teto'
        : null
    case 'mensagem_perto_do_premio':
      return null
  }
}

export const FRASE_DA_RECUSA: Record<MotivoDaRecusa, string> = {
  beneficio_acima_do_teto: `a plataforma não publica benefício acima de ${TETOS_DA_PLATAFORMA.valorDoBeneficio} por resgate`,
  cartela_longa_demais: `a plataforma não aceita cartela com meta acima de ${TETOS_DA_PLATAFORMA.metaCartela} visitas`,
  tiragem_acima_do_teto: `a plataforma não envia mais de ${TETOS_DA_PLATAFORMA.tiragemDoDisplay} peças por pedido`,
}

export type ResultadoDaPublicacao =
  | { ok: true; acao: AcaoPublicada; repetida: boolean }
  | { ok: false; erro: 'pedido_invalido'; problemas: ProblemaDoPedido[] }
  | { ok: false; erro: 'chave_ja_usada'; motivo: string }

export type ContextoDaPublicacao = {
  repositorio: Repositorio
  segredo: string
  /** O instante do pedido. Entra por parâmetro; esta camada não tem relógio. */
  agora: Date
}

function janelaAPartirDe(agora: Date): Janela {
  return {
    inicio: agora.toISOString(),
    fim: new Date(agora.getTime() + DIAS_DA_JANELA * UM_DIA_EM_MS).toISOString(),
  }
}

/**
 * O par de intenções da chave: duas publicações com a mesma chave só são a
 * mesma ação se tipo, ordem e parâmetros também forem iguais. Comparação por
 * JSON porque os parâmetros são objetos rasos, de chaves fixas pelo schema.
 */
function mesmaIntencao(guardada: AcaoPublicada, pedido: PedidoDePublicacao): boolean {
  return (
    guardada.tipo === pedido.tipo &&
    guardada.ordem === pedido.ordem &&
    JSON.stringify(guardada.parametros) === JSON.stringify(pedido.parametros)
  )
}

export async function publicarAcao(
  ctx: ContextoDaPublicacao,
  corpo: unknown
): Promise<ResultadoDaPublicacao> {
  const lido = PedidoDePublicacao.safeParse(corpo)
  if (!lido.success) return { ok: false, erro: 'pedido_invalido', problemas: problemasDoZod(lido.error) }

  const pedido = lido.data

  // O filtro de dado pessoal vem antes de qualquer outra coisa: o texto
  // recusado não é guardado nem chega ao repositório (spec §9).
  if (pedido.tipo === 'mensagem_perto_do_premio') {
    const filtro = filtrarTextoLivre(pedido.parametros.texto)
    if (!filtro.limpo) {
      return {
        ok: false,
        erro: 'pedido_invalido',
        problemas: filtro.achados.map((a) => ({
          campo: 'parametros.texto',
          problema: `o texto da mensagem não pode conter ${a.tipo}`,
        })),
      }
    }
  }

  const jaExiste = await ctx.repositorio.porChave(pedido.slug, pedido.chaveDeIdempotencia)
  if (jaExiste) {
    if (!mesmaIntencao(jaExiste, pedido)) {
      return {
        ok: false,
        erro: 'chave_ja_usada',
        motivo: 'esta chave de idempotência já publicou outra ação para esta casa',
      }
    }
    return { ok: true, acao: jaExiste, repetida: true }
  }

  const acao: AcaoPublicada = {
    id: identificadorDaAcao(ctx.segredo, pedido),
    slug: pedido.slug,
    ordem: pedido.ordem,
    tipo: pedido.tipo as TipoDeAcao,
    parametros: pedido.parametros,
    chaveDeIdempotencia: pedido.chaveDeIdempotencia,
    janela: janelaAPartirDe(ctx.agora),
    recusa: recusaDaPlataforma(pedido),
  }
  await ctx.repositorio.guardar(acao)
  return { ok: true, acao, repetida: false }
}

/**
 * O status é **derivado**: nada muda linha no repositório com o tempo. Recusa
 * é decidida na publicação e ganha do relógio.
 */
export function statusDaAcao(acao: AcaoPublicada, agora: Date): StatusDaAcao {
  if (acao.recusa) return 'recusada'
  const instante = agora.getTime()
  if (instante < Date.parse(acao.janela.inicio)) return 'agendada'
  if (instante >= Date.parse(acao.janela.fim)) return 'encerrada'
  return 'no_ar'
}
