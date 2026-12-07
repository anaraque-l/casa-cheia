// evals/casas.ts
//
// As quatro casas do gerador (`scripts/gerar-casas.ts`), no formato que
// `montarSemana` pede, **sem banco**. Era `tests/agente/semana-de-exemplo.ts`;
// mudou para cá porque a avaliação também precisa delas, e a avaliação não é
// teste: `scripts/eval-ia.ts` lia as casas da Neon, e por isso não rodava
// offline. `tests/agente/semana-de-exemplo.ts` continua existindo e reexporta
// daqui, para não mexer em teste que não é desta frente.
//
// A repartição do controle por semana é a mesma do seed (`repartir`), então a
// semana montada aqui é a mesma que o banco semeado devolve — e
// `tests/agente/pre-calcular.test.ts` confere isso.

import { gerarCasas, type CasaSintetica } from '../scripts/gerar-casas'
import { repartir } from '../scripts/seed'
import type { DadosDaCasa } from '../lib/agente/semana-da-casa'

/**
 * A data de referência da avaliação. Entra em `montarSemana` para tirar as
 * fichas vencidas; é fixa de propósito, porque `Date.now()` num dataset de
 * avaliação faria o mesmo caso mudar de resultado sozinho.
 */
export const HOJE = '2026-12-06'

/** O slug de cada casa do gerador, na ordem em que `gerarCasas` as devolve. */
export const SLUGS_DAS_CASAS = ['cantina', 'cafe', 'bistro', 'pizzaria'] as const
export type SlugDaCasa = (typeof SLUGS_DAS_CASAS)[number]

export function dadosDe(casa: CasaSintetica): DadosDaCasa {
  const c = casa.controle
  const b = casa.beneficioMedido
  const historico =
    c && b
      ? [
          {
            frente: b.frente,
            beneficio: {
              tipo: b.tipo,
              valor: b.valor,
              minimoPedido: b.minimoPedido,
              tetoResgatesSemana: b.tetoResgatesSemana,
              custoUnitario: b.custoUnitario,
            },
            semanas: (() => {
              const k = c.semanasAcumuladas
              const [nT, vT, nC, vC, res] = [
                c.elegiveisTratados, c.visitasTratados, c.elegiveisControle, c.visitasControle, c.resgates,
              ].map((total) => repartir(total, k))
              return Array.from({ length: k }, (_, i) => ({
                elegiveisTratados: nT[i],
                visitasTratados: vT[i],
                elegiveisControle: nC[i],
                visitasControle: vC[i],
                resgates: res[i],
              }))
            })(),
          },
        ]
      : []

  return {
    margem: casa.margem,
    ticket: { valor: casa.ticketPorPessoa, unidade: 'pessoa' },
    cartela: {
      totalSelos: casa.totalSelos,
      selosBoasVindas: casa.temSeloBoasVindas ? 1 : 0,
      distribuicao: casa.distribuicao,
      vencendoEm7Dias: Object.values(casa.vencendoPorSelo ?? {}).reduce((a, b) => a + b, 0),
    },
    decidiuSobreTroca: false,
    horarios: { mapa: casa.mapa, semanas: casa.semanasDeUso },
    usaDisplay: null,
    historico,
  }
}

/** As quatro casas, pelo slug da rota. */
export function casasDeExemplo(): Record<SlugDaCasa, DadosDaCasa> {
  const [cantina, cafe, bistro, pizzaria] = gerarCasas()
  return { cantina: dadosDe(cantina), cafe: dadosDe(cafe), bistro: dadosDe(bistro), pizzaria: dadosDe(pizzaria) }
}
