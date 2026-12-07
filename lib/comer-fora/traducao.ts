// lib/comer-fora/traducao.ts
//
// Do cartão decidido pelo dono para o pedido que a plataforma entende.
//
// **O que este arquivo descobriu, e por isso ele existe assim.** O cartão da
// semana é gravado em `lib/agente/gravar.ts` com `beneficio_proposto` nulo e
// sem `beneficio_id`: ele carrega a frente, a variante, o texto para o dono e
// os números citados — e **nenhum parâmetro operacional**. Não tem o dia do
// cupom, o valor, o teto de resgates, o texto que o cliente leria nem a
// tiragem da peça.
//
// Quem tem esses parâmetros é o **ajuste**: `AjusteDoBeneficio` e
// `AjusteDaCartela`, em `lib/db/decisao.ts`, são o que o dono monta no editor,
// campo por campo. Por isso o contrato do simulador espelha esses dois
// schemas, e por isso a tradução de um "aprovar" seco **recusa**, em vez de
// inventar número na hora do clique. Número sem origem não entra na tela nem
// no prompt deste projeto; não vai entrar numa publicação.
//
// Recusar aqui não é falha: é a lista do que falta para uma integração de
// verdade, escrita em código e coberta por teste.

import { AjusteDaCartela, AjusteDoBeneficio } from '../db/decisao'
import type { PedidoDePublicacao } from './contrato'
import type { Frente } from './tipos'

/** Por que um cartão decidido não vira publicação. */
export type MotivoDeNaoPublicar =
  | 'cartao_sem_parametros'
  | 'ajuste_fora_do_contrato'
  | 'frente_sem_parametros_no_produto'
  | 'decisao_que_nao_publica'

export const FRASE_DE_NAO_PUBLICAR: Record<MotivoDeNaoPublicar, string> = {
  cartao_sem_parametros:
    'o cartão aprovado não carrega os parâmetros da ação; hoje só o ajuste do dono os tem',
  ajuste_fora_do_contrato: 'o ajuste do dono não tem a forma que a plataforma aceita',
  frente_sem_parametros_no_produto:
    'esta frente ainda não tem, no produto, os parâmetros que a plataforma pediria',
  decisao_que_nao_publica: 'só ação aprovada ou ajustada vai para a plataforma',
}

export type Traducao =
  | { publica: true; pedido: PedidoDePublicacao }
  | { publica: false; motivo: MotivoDeNaoPublicar }

export type CartaoDecidido = {
  slug: string
  ordem: number
  frente: Frente
  decisao: 'aprovada' | 'ajustada' | 'recusada' | 'pendente'
  /** O que o dono montou no editor. Nulo quando ele só aprovou. */
  ajuste: unknown
  /** A semana do cartão, que entra na chave de idempotência. */
  semanaIso: string
}

/**
 * A chave de idempotência de um cartão: casa, semana e ordem. É o que
 * identifica a intenção — o mesmo cartão da mesma semana é a mesma ação, por
 * mais vezes que o dono clique.
 */
export function chaveDoCartao(cartao: Pick<CartaoDecidido, 'slug' | 'semanaIso' | 'ordem'>): string {
  return `${cartao.slug}-${cartao.semanaIso}-${cartao.ordem}`
}

/** Pura: mesma entrada, mesma saída, sem relógio e sem banco. */
export function pedidoDaPlataforma(cartao: CartaoDecidido): Traducao {
  if (cartao.decisao !== 'aprovada' && cartao.decisao !== 'ajustada') {
    return { publica: false, motivo: 'decisao_que_nao_publica' }
  }

  // Aprovar sem ajustar não carrega parâmetro nenhum: o cartão é texto e
  // números citados. Publicar aqui seria inventar o dia, o valor e o teto.
  if (cartao.ajuste == null) return { publica: false, motivo: 'cartao_sem_parametros' }

  const comuns = {
    slug: cartao.slug,
    ordem: cartao.ordem,
    chaveDeIdempotencia: chaveDoCartao(cartao),
  }

  if (cartao.frente === 'horario_vazio' || cartao.frente === 'retorno') {
    const b = AjusteDoBeneficio.safeParse(cartao.ajuste)
    if (!b.success) return { publica: false, motivo: 'ajuste_fora_do_contrato' }
    return {
      publica: true,
      pedido: {
        ...comuns,
        tipo: 'cupom_em_horario',
        // Campo a campo, sem conversão: o contrato do simulador foi escrito
        // para caber neste objeto exatamente como o editor o monta.
        parametros: {
          tipo: b.data.tipo,
          valor: b.data.valor,
          minimoPedido: b.data.minimoPedido,
          tetoResgatesSemana: b.data.tetoResgatesSemana,
          validadeDias: b.data.validadeDias,
          periodo: b.data.periodo,
          diasSemana: b.data.diasSemana,
        },
      },
    }
  }

  if (cartao.frente === 'cartela') {
    const c = AjusteDaCartela.safeParse(cartao.ajuste)
    if (!c.success || c.data.metaCartela === undefined) {
      return { publica: false, motivo: 'ajuste_fora_do_contrato' }
    }
    return {
      publica: true,
      pedido: {
        ...comuns,
        tipo: 'troca_de_cartela',
        parametros: {
          metaCartela: c.data.metaCartela,
          seloInicial: c.data.seloInicial ?? null,
        },
      },
    }
  }

  // `salao`: a peça e a tiragem não existem em lugar nenhum do produto hoje.
  // O contrato da rota as tem, porque uma integração de verdade as pediria;
  // o produto é que ainda não as coleta.
  return { publica: false, motivo: 'frente_sem_parametros_no_produto' }
}
