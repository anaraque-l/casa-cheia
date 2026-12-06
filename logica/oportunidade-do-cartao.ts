// A ponte entre o cartão da semana e o contrato das seis perguntas do back
// (`lib/agente/oportunidade.ts`), para a página "saiba mais".
//
// O back recebe a ação como ela fica gravada no banco: frente, variante,
// autonomia, título, frase, fichas e o dicionário de números **daquele
// cartão**. O front, enquanto lê do mock, tem um dicionário só para a casa
// inteira. Este adaptador corta o dicionário da casa no que o cartão usa: os
// números que ele cita e o pior caso que ele mostra antes do botão.
//
// O corte importa. O degrau da evidência é decidido pelos números que chegam:
// passar o dicionário da casa faria um cartão de salão herdar o pior caso do
// cupom e aparecer como "estimado", com o número de outra ação.

import type { AcaoParaOportunidade } from '../lib/agente/oportunidade'
import type { NumeroNomeado } from '../lib/motor/tipos'
import type { CartaoDaSemana, CasaDeExemplo } from '../contratos/semana'

export class ErroDeCartao extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeCartao'
  }
}

/**
 * Monta a entrada de `oportunidadeDaAcao` a partir de um cartão da semana.
 *
 * Número citado que não está no dicionário **lança**: a página é estática, então
 * o erro aparece no build e não vira "saiba mais" com dado faltando.
 */
export function acaoDoCartao(
  cartao: CartaoDaSemana,
  numerosDaCasa: Readonly<Record<string, NumeroNomeado>>,
): AcaoParaOportunidade {
  const chaves = [...cartao.numerosCitados]
  if (cartao.chavePiorCaso && !chaves.includes(cartao.chavePiorCaso)) {
    chaves.push(cartao.chavePiorCaso)
  }

  const numeros: Record<string, NumeroNomeado> = {}
  for (const chave of chaves) {
    const n = numerosDaCasa[chave]
    if (!n) {
      throw new ErroDeCartao(
        `o cartão ${cartao.ordem} (${cartao.frente}) cita ${chave}, que não está nos números da casa`,
      )
    }
    numeros[chave] = n
  }

  return {
    frente: cartao.frente,
    variante: cartao.variante ?? null,
    autonomia: cartao.autonomia,
    titulo: cartao.tituloDoCartao,
    fraseAbertura: cartao.fraseAbertura,
    fichasCitadas: cartao.fichasCitadas,
    numerosCitados: cartao.numerosCitados,
    numeros,
  }
}

/** O cartão da URL `/casa/[id]/acao/[ordem]`. A ordem chega como texto. */
export function cartaoPorOrdem(
  casa: CasaDeExemplo,
  ordem: string,
): CartaoDaSemana | undefined {
  return casa.cartoes.find((c) => String(c.ordem) === ordem)
}
