// A pergunta "as sugestões da semana passada ajudaram?", sem banco.
//
// Neste case a resposta vive só na aba aberta, como as decisões da semana.
// Guardar pede tabela nova, e migration na Neon da demonstração não está
// liberada. Quando estiver, o formato da resposta é este: três opções e um
// detalhe opcional.

import type { NumeroNomeado } from '../lib/motor/tipos'

export type Utilidade = 'ajudou' | 'em_parte' | 'nao_ajudou'

export const OPCOES_DE_UTILIDADE: readonly { valor: Utilidade; rotulo: string }[] = [
  { valor: 'ajudou', rotulo: 'Sim, ajudou' },
  { valor: 'em_parte', rotulo: 'Em parte' },
  { valor: 'nao_ajudou', rotulo: 'Não ajudou' },
]

/** Só quem não achou útil é convidado a dizer o que faltou. Quem achou, não precisa escrever nada. */
export function pedeDetalhe(u: Utilidade | null): boolean {
  return u === 'em_parte' || u === 'nao_ajudou'
}

export function respostaAoDono(u: Utilidade): string {
  if (u === 'ajudou') return 'Obrigado. O Casa Cheia segue nessa linha nas próximas semanas.'
  return 'Obrigado. É com essa resposta que o Casa Cheia ajusta o que sugere.'
}

/**
 * Toda casa é perguntada. Na primeira semana ainda não há semana passada, e a
 * pergunta é sobre as sugestões que a casa acabou de receber.
 */
export function perguntaDaAvaliacao(numeros: Readonly<Record<string, NumeroNomeado>>): string {
  const semanas = numeros['casa_semanas_de_uso']
  const primeira = !numeros['casa_meses_de_uso'] && (semanas === undefined || semanas.valor <= 1)
  return primeira
    ? 'As sugestões desta primeira semana ajudaram?'
    : 'As sugestões da semana passada ajudaram?'
}
