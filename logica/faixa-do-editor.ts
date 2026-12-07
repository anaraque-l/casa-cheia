/**
 * Faixa dos campos que o dono digita no editor de benefício.
 *
 * O `min` do HTML não barra número digitado à mão: o que o dono escreve chega
 * inteiro na conta e no cupom. Sem faixa, "-5" em "Vale por (dias)" sai
 * impresso na peça como "-5 dias", teto negativo virava 1 em silêncio e o
 * valor do desconto não tinha limite nenhum. Aqui a faixa diz o que a conta
 * usa, e o aviso conta ao dono o que foi usado no lugar.
 */
export type Faixa = { readonly min: number; readonly max: number }

export const FAIXAS = {
  /** Valor do desconto, custo do item ou percentual do cashback. */
  valor: { min: 1, max: 500 },
  /** Pedido mínimo. Zero é válido: significa sem mínimo. */
  minimo: { min: 0, max: 1000 },
  /** Teto de resgates na semana. Sem teto não há pior caso. */
  teto: { min: 1, max: 500 },
  /** Validade do cupom, em dias. */
  validade: { min: 1, max: 180 },
  /** Ticket médio por pessoa. */
  ticket: { min: 1, max: 1000 },
  /** Margem do prato, em percentual. */
  margem: { min: 1, max: 100 },
} as const satisfies Record<string, Faixa>

export type CampoDoEditor = keyof typeof FAIXAS

/** O número que a conta usa: o digitado, trazido para dentro da faixa. */
export function naFaixa(bruto: number, faixa: Faixa): number {
  if (!Number.isFinite(bruto)) return faixa.min
  return Math.min(faixa.max, Math.max(faixa.min, bruto))
}

/** O aviso para o dono quando o digitado não é o usado. `null` quando são o mesmo. */
export function avisoDaFaixa(bruto: number, faixa: Faixa): string | null {
  const usado = naFaixa(bruto, faixa)
  if (usado === bruto) return null
  return `Este campo vai de ${faixa.min} a ${faixa.max}. A conta e o cupom estão usando ${usado}.`
}
