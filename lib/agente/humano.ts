// lib/agente/humano.ts
//
// Quando o cartão precisa do dono. É regra de código, não opinião do modelo.
//
// O ponto de partida é a autonomia da frente (lib/motor/semana.ts): tudo que
// gasta dinheiro já nasce `dono_decide`. Esta regra só sobe o cartão para o
// dono, nunca desce. Três coisas sobem:
//
// - **custa dinheiro**: o cartão traz conta de benefício;
// - **evidência fraca**: o cartão fala de ganho com número que não foi medido,
//   ou com medida que ainda atravessa o zero;
// - **ainda não sei**: o dado da semana não passou no contrato, ou a medida do
//   sorteio ainda não tem gente bastante para ler.
//
// O modelo também pode pedir o dono (`pedir_dono` na resposta). Ele só pode
// pedir: não existe campo para dispensar, e a autonomia que vale continua
// sendo a que este arquivo calcula.

import type { NumeroNomeado } from '../motor/tipos'
import type { Autonomia, Frente } from '../motor/semana'
import { AUTONOMIA_POR_FRENTE } from '../motor/semana'
import { ELEGIVEIS_MINIMOS_NO_CONTROLE } from '../motor/controle'
import { confiancaDe, medidaInconclusiva } from '../dados/confianca'

export const MOTIVOS_PARA_O_DONO = [
  'custa_dinheiro',
  'evidencia_fraca',
  'ainda_nao_sei',
  'pedido_do_modelo',
] as const
export type MotivoParaODono = (typeof MOTIVOS_PARA_O_DONO)[number]

/** Como cada motivo aparece para o dono, no "por que você decide". */
export const TEXTO_DO_MOTIVO: Readonly<Record<MotivoParaODono, string>> = {
  custa_dinheiro: 'mexe em dinheiro da casa',
  evidencia_fraca: 'o ganho ainda não foi medido na sua casa',
  ainda_nao_sei: 'ainda falta dado para ler esta semana com segurança',
  pedido_do_modelo: 'o assistente pediu sua decisão',
}

/** Os números que dizem quanto a ação rende. Contagem da casa não é ganho. */
function falaDeGanho(nome: string): boolean {
  return /^(beneficio|controle|resultado)_/.test(nome)
}

export type EntradaDaRegra = {
  frente: Frente
  numeros: Readonly<Record<string, NumeroNomeado>>
  /** O dado da semana não passou no contrato (lib/dados/contrato.ts). */
  dadoInvalido?: boolean
  /** Elegíveis do grupo de controle somados, quando o cartão traz medida. */
  elegiveisNoControle?: number
}

export type QuemDecide = { autonomia: Autonomia; motivos: MotivoParaODono[] }

/** A autonomia do cartão pela regra de código. Só sobe; nunca desce. */
export function quemDecide(e: EntradaDaRegra): QuemDecide {
  const motivos: MotivoParaODono[] = []
  const nomes = Object.keys(e.numeros)

  if (nomes.some((n) => /^beneficio_/.test(n))) motivos.push('custa_dinheiro')

  const ganhos = nomes.filter(falaDeGanho)
  const algumMedido = ganhos.some((n) => confiancaDe(n) === 'medido')
  if ((ganhos.length > 0 && !algumMedido) || medidaInconclusiva(e.numeros)) motivos.push('evidencia_fraca')

  const controlePequeno =
    e.elegiveisNoControle !== undefined && e.elegiveisNoControle < ELEGIVEIS_MINIMOS_NO_CONTROLE
  if (e.dadoInvalido || controlePequeno) motivos.push('ainda_nao_sei')

  const base = AUTONOMIA_POR_FRENTE[e.frente]
  return { autonomia: motivos.length > 0 ? 'dono_decide' : base, motivos }
}

/**
 * O pedido do modelo entra por aqui e só pode subir. `pediu` falso, ausente
 * ou qualquer outra coisa deixa a autonomia como o código decidiu.
 */
export function aplicarPedidoDoModelo(q: QuemDecide, pediu: unknown): QuemDecide {
  if (pediu !== true) return q
  return {
    autonomia: 'dono_decide',
    motivos: q.motivos.includes('pedido_do_modelo') ? q.motivos : [...q.motivos, 'pedido_do_modelo'],
  }
}
