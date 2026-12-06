// lib/dados/confianca.ts
//
// Etapa "declarar confiança" do tratamento da semana: de onde vem cada
// número, dito num nível que o modelo, a tela e o código leem igual.
//
// Quatro níveis, do mais forte ao mais fraco:
//
// - `medido`: saiu do sorteio do Comer Fora, comparando quem recebeu com quem
//   não recebeu. É o único nível que sustenta "trouxe", "aumentou", "rendeu".
// - `contado`: contagem direta do que aconteceu na casa (check-ins, selos,
//   cartelas). É fato da casa, mas não é efeito de ação nenhuma.
// - `estimado`: conta do benefício, feita com o ticket e a margem que o dono
//   informou e um cenário. Diz "pode", nunca "vai".
// - `premissa`: número sem medida da casa. Nome que ninguém classificou cai
//   aqui, de propósito: o desconhecido é tratado como o mais fraco.

import type { NumeroNomeado } from '../motor/tipos'

export const NIVEIS_DE_CONFIANCA = ['medido', 'contado', 'estimado', 'premissa'] as const
export type Confianca = (typeof NIVEIS_DE_CONFIANCA)[number]

/** Como cada nível aparece escrito para o modelo e para o dono. */
export const ROTULO_DA_CONFIANCA: Readonly<Record<Confianca, string>> = {
  medido: 'medido na casa contra quem não recebeu',
  contado: 'contado na casa, sem dizer o efeito de nada',
  estimado: 'estimativa da conta do benefício',
  premissa: 'premissa, sem medida da casa',
}

const POR_PREFIXO: readonly [RegExp, Confianca][] = [
  [/^(controle|resultado)_/, 'medido'],
  [/^(cartela|horarios|casa)_/, 'contado'],
  [/^beneficio_/, 'estimado'],
]

/** O nível de confiança de um número, pelo nome. Determinística. */
export function confiancaDe(nome: string): Confianca {
  for (const [re, nivel] of POR_PREFIXO) if (re.test(nome)) return nivel
  return 'premissa'
}

/**
 * O intervalo medido atravessa o zero: o sorteio ainda não separou o efeito
 * do acaso. A medida existe, mas não sustenta ganho.
 */
export function medidaInconclusiva(numeros: Readonly<Record<string, NumeroNomeado>>): boolean {
  const baixo = numeros['controle_f_baixo']
  return baixo !== undefined && baixo.valor <= 0
}

/**
 * O nível que pode ser dito como ganho. `medido` com intervalo atravessando o
 * zero desce para `estimado`: o número existe, o ganho ainda não.
 */
export function confiancaNoCartao(
  nome: string,
  numeros: Readonly<Record<string, NumeroNomeado>>
): Confianca {
  const nivel = confiancaDe(nome)
  return nivel === 'medido' && medidaInconclusiva(numeros) ? 'estimado' : nivel
}
