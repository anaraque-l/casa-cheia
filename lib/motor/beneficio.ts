// lib/motor/beneficio.ts
//
// A conta do benefício — a §4.4 da spec, e a peça que vai além do painel.
//
// O painel conta o que aconteceu. Esta função diz **quanto custa, quanto pode
// voltar e a partir de que ponto o benefício se paga**. Ela não diz que
// aconteceu: o que aconteceu vem do grupo de controle (§4.5), e só ele aparece
// em Resultados como "aconteceu".
//
// As letras:
//   c = custo por resgate (§2)
//   g = ganho por visita a mais: max(ticket, minimoPedido) × margem
//   f = fração dos resgates que são visita a mais
//   T = teto de resgates na semana
//
// O resultado por resgate é f·g − c. Logo o benefício se paga quando f ≥ c/g.

import { nomear } from './numeros'
import { ErroUnidade } from './unidade'
import type { Medida, NumeroNomeado, TipoBeneficio } from './tipos'

export type EntradaBeneficio = {
  tipo: TipoBeneficio
  /** R$ para o cupom; percentual (10 é 10%) para o cashback. */
  valor: number
  minimoPedido: number | null
  /** A unidade é conferida: ticket por comanda sem conversão lança (Inv. 5). */
  ticket: Medida
  /** Fração de 0 a 1. */
  margem: number
  tetoSemana: number
  /** 0..1, escolhido pelo dono no controle deslizante. O agente nunca escolhe. */
  cenarioF: number
  /** Item grátis, cortesia e leve 2 pague 1: custo do item para a casa. */
  custoItem?: number
  /** Cartela: o rateio da §4.1 dá o c. */
  rateioCartela?: { custoRecompensa: number; visitasDaCartela: number }
}

function conferirNumero(valor: unknown, campo: string): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new ErroUnidade(`${campo} precisa ser número finito, e chegou ${JSON.stringify(valor)}`)
  }
  return valor
}

function conferirFracao(valor: unknown, campo: string): number {
  const n = conferirNumero(valor, campo)
  if (n < 0 || n > 1) {
    throw new ErroUnidade(`${campo} é fração de 0 a 1, e chegou ${n} — 30% se escreve 0,3`)
  }
  return n
}

/**
 * O custo por resgate, por tipo (§2).
 *
 * Nenhum tipo cai em zero por falta de dado: sem `custoItem` ou sem
 * `rateioCartela`, a função lança. Um custo suposto zero seria a conta mais
 * otimista possível aparecendo na tela como se fosse medida.
 */
function custoPorResgate(e: EntradaBeneficio, ticketPorPessoa: number): number {
  switch (e.tipo) {
    case 'cupom':
      return conferirNumero(e.valor, 'valor do cupom')
    case 'cashback':
      return (conferirNumero(e.valor, 'percentual do cashback') / 100) * ticketPorPessoa
    case 'item_gratis':
    case 'cortesia':
    case 'leve2pague1':
      if (typeof e.custoItem !== 'number') {
        throw new ErroUnidade(`o tipo ${e.tipo} precisa de custoItem, o custo para a casa`)
      }
      return conferirNumero(e.custoItem, 'custoItem')
    case 'cartela': {
      const r = e.rateioCartela
      if (!r) {
        throw new ErroUnidade('o tipo cartela precisa de rateioCartela (§4.1)')
      }
      const custo = conferirNumero(r.custoRecompensa, 'custoRecompensa')
      const visitas = conferirNumero(r.visitasDaCartela, 'visitasDaCartela')
      if (visitas <= 0) throw new ErroUnidade('visitasDaCartela precisa ser > 0')
      return custo / visitas
    }
    default: {
      const nunca: never = e.tipo
      throw new ErroUnidade(`tipo de benefício desconhecido: ${String(nunca)}`)
    }
  }
}

export function contaDoBeneficio(e: EntradaBeneficio): {
  /** `false` quando c ≥ g: nem com f = 1 o benefício se paga. */
  seSePaga: boolean
  /** c ÷ g. Acima de 1 quando não se paga — e então não vira número nomeado. */
  equilibrioF: number
  numeros: Record<string, NumeroNomeado>
} {
  if (!e?.ticket || (e.ticket.unidade !== 'comanda' && e.ticket.unidade !== 'pessoa')) {
    throw new ErroUnidade(`ticket sem unidade declarada: ${JSON.stringify(e?.ticket?.unidade)}`)
  }
  // Inv. 5: o motor trabalha em pessoa. Ticket por comanda não é convertido
  // aqui às escondidas — quem tem o fator de conversão é quem chama, e deixar
  // passar seria uma margem errada que não aparece na tela, só no resultado.
  if (e.ticket.unidade !== 'pessoa') {
    throw new ErroUnidade(
      'ticket por comanda: converta com ticketPorPessoa antes de chamar contaDoBeneficio'
    )
  }

  const ticket = conferirNumero(e.ticket.valor, 'ticket')
  const margem = conferirFracao(e.margem, 'margem')
  const cenarioF = conferirFracao(e.cenarioF, 'cenarioF')
  const teto = conferirNumero(e.tetoSemana, 'tetoSemana')
  if (!Number.isInteger(teto) || teto <= 0) {
    throw new ErroUnidade(`tetoSemana precisa ser inteiro > 0: ${String(e.tetoSemana)}`)
  }
  const minimo = e.minimoPedido == null ? 0 : conferirNumero(e.minimoPedido, 'minimoPedido')

  const c = custoPorResgate(e, ticket)
  // O mínimo do pedido aumenta g porque o resgate só acontece acima dele
  // (Inv. 3). Mínimo abaixo do ticket não muda nada.
  const g = Math.max(ticket, minimo) * margem

  const seSePaga = c < g
  const equilibrioF = g > 0 ? c / g : Infinity

  const numeros: Record<string, NumeroNomeado> = {
    beneficio_custo_por_resgate: nomear(
      'beneficio_custo_por_resgate',
      c,
      'BRL',
      2,
      'custo de cada resgate para a casa'
    ),
    beneficio_ganho_por_visita: nomear(
      'beneficio_ganho_por_visita',
      g,
      'BRL',
      2,
      'o que fica na casa a cada visita a mais'
    ),
    // Sem piso em zero (Inv. 6): o pior caso é negativo e aparece negativo.
    beneficio_pior_caso: nomear(
      'beneficio_pior_caso',
      -teto * c,
      'BRL',
      2,
      'pior caso da semana, se nenhum resgate for visita a mais'
    ),
    beneficio_melhor_caso: nomear(
      'beneficio_melhor_caso',
      teto * (g - c),
      'BRL',
      2,
      'melhor caso da semana, se todo resgate for visita a mais'
    ),
    beneficio_cenario_semana: nomear(
      'beneficio_cenario_semana',
      teto * (cenarioF * g - c),
      'BRL',
      2,
      'resultado da semana se f for o que você escolheu'
    ),
    beneficio_custo_maximo_semana: nomear(
      'beneficio_custo_maximo_semana',
      teto * c,
      'BRL',
      2,
      'o máximo que a casa gasta na semana com este benefício'
    )
  }

  if (seSePaga) {
    numeros.beneficio_equilibrio_f = nomear(
      'beneficio_equilibrio_f',
      equilibrioF,
      'probabilidade',
      3,
      'a partir desta fração de visitas a mais o benefício se paga'
    )
    // Arredondamento **para cima**: dizer 7 de cada 10 onde o equilíbrio é
    // 7,14 prometeria equilíbrio onde ele não existe. A folga de 1e-9 é para
    // o ponto flutuante não transformar um 5 exato em 6.
    numeros.beneficio_equilibrio_em_10 = nomear(
      'beneficio_equilibrio_em_10',
      Math.ceil(equilibrioF * 10 - 1e-9),
      'contagem',
      0,
      'de cada 10 resgates, quantos precisam ser visita a mais'
    )
  }

  return { seSePaga, equilibrioF, numeros }
}
