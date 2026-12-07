// evals/ajustes.ts
//
// Os ajustes nomeados que o dataset aplica a uma casa do gerador.
//
// **Por que existem.** O dataset precisa cobrir casos que o gerador não
// produz: casa sem margem, dado fora do contrato, semana em que nada casou.
// Escrever a entrada inteira à mão no JSON seria copiar o motor para dentro do
// dado — e no dia em que o motor mudasse, o dataset continuaria medindo a
// versão antiga. Então o JSON diz **de que casa partir e o que mudar nela**, e
// a entrada sai do gerador, sempre com a semente fixa.
//
// Cada ajuste é uma função pura sobre `DadosDaCasa`. Nenhum lê relógio, rede
// ou banco. O nome de cada um aparece em `evals/casos.json`; nome que não
// estiver aqui faz o dataset reprovar na carga, de propósito.

import type { DadosDaCasa } from '../lib/agente/semana-da-casa'

type Ajuste = (d: DadosDaCasa) => DadosDaCasa

const copia = (d: DadosDaCasa): DadosDaCasa => structuredClone(d)

export const AJUSTES: Readonly<Record<string, Ajuste>> = Object.freeze({
  /** A casa como o gerador a entrega. */
  nenhum: (d) => d,

  /** O dono marcou que usa o display: a frente de salão sai da semana. */
  usa_display: (d) => ({ ...copia(d), usaDisplay: true }),

  /** Sem margem, a conta do benefício não sai e o cartão vai sem ela. */
  sem_margem: (d) => ({ ...copia(d), margem: null }),

  /** Ticket por comanda: a §Inv. 5 proíbe converter às escondidas. */
  ticket_por_comanda: (d) => {
    const n = copia(d)
    if (n.ticket) n.ticket = { valor: n.ticket.valor, unidade: 'comanda' }
    return n
  },

  /** Casa sem cartela ligada: a tela diz "ainda não sei" onde as cartelas param. */
  sem_cartela: (d) => ({ ...copia(d), cartela: null }),

  /** Sem check-in nenhum: o mapa de horários não decide nada. */
  sem_mapa: (d) => ({ ...copia(d), horarios: { mapa: [], semanas: 0 } }),

  /** Margem fora de (0,1): o contrato do dado reprova a semana inteira. */
  margem_fora_da_faixa: (d) => ({ ...copia(d), margem: 1.4 }),

  /**
   * Mais resgates do que visitas de quem recebeu. É impossível por construção,
   * e o contrato do dado tem uma regra só para isso.
   */
  resgates_impossiveis: (d) => {
    const n = copia(d)
    for (const h of n.historico) for (const s of h.semanas) s.resgates = s.visitasTratados + 50
    return n
  },

  /**
   * A casa em que nada casou (§4.7, última linha): display em uso, cartela sem
   * ninguém perto do prêmio e já decidida, mapa insuficiente e nenhum
   * benefício parado. A semana sai sem cartão, e o produto não inventa ação.
   */
  nada_casou: (d) => ({
    ...copia(d),
    usaDisplay: true,
    decidiuSobreTroca: true,
    cartela: { totalSelos: 6, selosBoasVindas: 1, distribuicao: [{ selos: 1, clientes: 40 }], vencendoEm7Dias: 0 },
    horarios: { mapa: [], semanas: 0 },
    historico: [],
  }),

  /**
   * Margem apertada: 25% em vez dos 30% da Cantina. A conta do cupom continua
   * saindo, e o equilíbrio sobe de 0,714 para 0,857 — quase nove de cada dez
   * resgates teriam de ser visita a mais para o cupom se pagar. É o caso de
   * orçamento: há número de dinheiro no cartão, e ele é ruim.
   *
   * O valor não é redondo por acaso. Abaixo de 25% a frente de horário vazio
   * sai da semana (o benefício passa a contar duas semanas abaixo do
   * equilíbrio, e a §7.2 para de propô-la), e o caso deixaria de ser sobre
   * orçamento para ser sobre a parada. Medido em 07/12/2026, varrendo a margem
   * de 0,30 a 0,08.
   */
  margem_apertada: (d) => ({ ...copia(d), margem: 0.25 }),

  /** Nenhuma ação medida: a frente de retorno não tem do que falar. */
  sem_historico: (d) => ({ ...copia(d), historico: [] }),

  /**
   * Ticket altíssimo e margem no mínimo que o contrato aceita: os números do
   * benefício vão para o extremo da faixa sem sair dela.
   */
  extremo_de_dinheiro: (d) => ({
    ...copia(d),
    margem: 0.01,
    ticket: { valor: 9999, unidade: 'pessoa' },
  }),

  /** Cartela enorme e cheia de gente a um selo do prêmio, com selo vencendo. */
  extremo_de_cartela: (d) => {
    const n = copia(d)
    n.cartela = {
      totalSelos: 6,
      selosBoasVindas: 1,
      distribuicao: [
        { selos: 1, clientes: 9000 },
        { selos: 5, clientes: 4000 },
      ],
      vencendoEm7Dias: 3500,
    }
    return n
  },
})

export type NomeDoAjuste = keyof typeof AJUSTES

export function ajustePor(nome: string): Ajuste {
  const a = AJUSTES[nome]
  if (!a) throw new Error(`ajuste desconhecido em evals/casos.json: ${nome}. Os que existem: ${Object.keys(AJUSTES).join(', ')}`)
  return a
}
