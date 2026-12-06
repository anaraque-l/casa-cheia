// lib/motor/semana.ts
//
// Montar a semana — a §4.7 da spec.
//
// **Quem elege a frente é o motor, nunca o LLM** (§6.1). A regra é
// determinística e está na ordem da tabela da spec: as três primeiras
// situações que casarem viram as três ações da semana. O LLM só escreve a
// frase de abertura depois, e não tem o campo `autonomia` no esquema dele.

import type { Periodo } from './tipos'

export type Frente = 'cartela' | 'horario_vazio' | 'salao' | 'retorno'
export type Autonomia = 'ia_sozinha' | 'dono_decide'

/**
 * §7.1 — a autonomia vem do dinheiro em jogo, e é constante do motor.
 *
 * Tudo que propõe benefício é `dono_decide`: cupom, troca de cartela,
 * mensagem que sai pelo CRM e comparação que pode desligar um benefício. Só o
 * rascunho da peça do salão é `ia_sozinha`, porque não gasta dinheiro da casa
 * e não sai para cliente nenhum sem o dono imprimir.
 */
export const AUTONOMIA_POR_FRENTE: Readonly<Record<Frente, Autonomia>> = {
  cartela: 'dono_decide',
  horario_vazio: 'dono_decide',
  salao: 'ia_sozinha',
  retorno: 'dono_decide'
}

/** §7.2 — semanas seguidas abaixo do equilíbrio que param de propor a ação. */
export const SEMANAS_ABAIXO_PARA_PARAR = 2

/** §4.7 — o limite de clientes perto do prêmio que chama a frente de cartela. */
export const PERTO_DO_PREMIO_MINIMO = 5

/** O máximo de ações de uma semana. Três cartões, nunca quatro. */
export const ACOES_POR_SEMANA = 3

export type LeituraDaCasa = {
  cartela: {
    total: number
    aUmDoPremio: number
    vencendoEm7Dias: number
    temSeloBoasVindas: boolean
    /** Se a casa já decidiu sobre a troca, a proposta não volta toda semana. */
    decidiuSobreTroca: boolean
  }
  horarios: {
    vazios: { diaSemana: number; periodo: Periodo }[]
    /** Da §4.3: acima de zero, o mapa ainda não decide nada. */
    semanasFaltantes: number
  }
  /** `null` quer dizer que o dono ainda não marcou se usa o display. */
  salao: { usaDisplay: boolean | null }
  beneficios: { frente: Frente; semanasAbaixoDoEquilibrio: number }[]
}

export type FrenteElegivel = {
  frente: Frente
  /** Texto fixo do motor, para o "por que estou vendo isso" da §7.3. */
  motivo: string
  autonomia: Autonomia
}

/**
 * Elege de 0 a 3 frentes, na ordem da tabela da §4.7.
 *
 * **Sobre a lista vazia.** A tabela da spec termina com "nada casou, ou falta
 * dado → não mexer esta semana, ainda não sei", e é isso que a lista vazia
 * quer dizer. A Inv. 1 ("nunca vazia") vale no espaço das casas que têm algum
 * gatilho ligado, que é onde o teste das 200 casas sintéticas a exercita; uma
 * casa com a cartela cheia de gente longe do prêmio, sem horário vazio, com o
 * display em uso e nenhum benefício ruim é justamente a casa em que o produto
 * não deve inventar ação. [INFERÊNCIA] a spec não diz o que uma casa assim
 * receberia, e inventar uma frente para ela contrariaria a última linha da
 * própria tabela.
 */
export function elegerFrentes(casa: LeituraDaCasa): FrenteElegivel[] {
  const parada = new Set(
    (casa?.beneficios ?? [])
      .filter((b) => b.semanasAbaixoDoEquilibrio >= SEMANAS_ABAIXO_PARA_PARAR)
      .map((b) => b.frente)
  )

  const candidatas: { frente: Frente; motivo: string; casa: boolean }[] = [
    {
      frente: 'cartela',
      // Sem a contagem no texto: ela pode ser pequena, e contagem pequena de
      // cliente não sai exata (lib/dados/protecao.ts).
      motivo: 'tem clientes a um selo do prêmio, ou com selo vencendo em 7 dias',
      casa:
        casa.cartela.aUmDoPremio >= PERTO_DO_PREMIO_MINIMO ||
        casa.cartela.vencendoEm7Dias > 0
    },
    {
      frente: 'cartela',
      motivo: 'a cartela não dá selo de boas-vindas, e a casa ainda não decidiu sobre a troca',
      casa: !casa.cartela.temSeloBoasVindas && !casa.cartela.decidiuSobreTroca
    },
    {
      frente: 'horario_vazio',
      motivo: 'há horário com poucos check-ins, e já há mapa suficiente para ler',
      casa: casa.horarios.semanasFaltantes === 0 && casa.horarios.vazios.length > 0
    },
    {
      frente: 'salao',
      motivo: 'a casa não usa o display do kit, ou ainda não marcou',
      casa: casa.salao.usaDisplay !== true
    },
    {
      frente: 'retorno',
      motivo: `um benefício está abaixo do equilíbrio há ${SEMANAS_ABAIXO_PARA_PARAR} semanas`,
      casa: parada.size > 0
    }
  ]

  return candidatas
    .filter((c) => c.casa)
    // §7.2: a frente que já falhou duas semanas seguidas não é proposta de
    // novo. O que entra no lugar é a frente de retorno, que compara benefícios
    // — o produto nunca manda desligar sem oferecer o que entra no lugar.
    .filter((c) => c.frente === 'retorno' || !parada.has(c.frente))
    .slice(0, ACOES_POR_SEMANA)
    .map(({ frente, motivo }) => ({
      frente,
      motivo,
      autonomia: AUTONOMIA_POR_FRENTE[frente]
    }))
}
