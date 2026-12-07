// logica/acao-do-ajuste.ts — de qual ação da semana o dono veio para o editor
//
// O "Ajustar" do cartão abre o editor com `?acao=<ordem>`. Isso vem do
// endereço, então qualquer um pode escrever qualquer coisa ali: a ordem só
// vale se for uma ação desta casa, nesta semana, cujo ajuste é neste editor.
// Fora disso, o editor abre sem ação, e a decisão fica só na tela.

import type { CasaDeExemplo } from '../contratos/semana'
import type { AcaoDoAjuste } from '../componentes/semana/DecisaoDoAjuste'

export function acaoDoAjuste(
  casa: CasaDeExemplo,
  doEndereco: string | string[] | undefined,
  editor: 'beneficio' | 'cartela',
): AcaoDoAjuste | null {
  if (typeof doEndereco !== 'string' || !/^[1-3]$/.test(doEndereco)) return null
  const ordem = Number(doEndereco)
  const cartao = casa.cartoes.find((c) => c.ordem === ordem && c.destinoDoAjuste === editor)
  if (!cartao) return null
  const ajuste = cartao.ajusteGravado?.editor === editor ? cartao.ajusteGravado : null
  return { ordem, decisao: cartao.decisao ?? 'pendente', ajuste }
}
