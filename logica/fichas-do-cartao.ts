// A ponte entre o cartão da semana e a base de fichas do agente (§6.2).
//
// O cartão guarda só os **ids citados**, que é o mesmo contrato que o agente
// usa quando responde e que `validarCitacoes` confere. A tela resolve os ids
// contra `fichasPara(frente)`, e não contra a base inteira: uma ficha de
// cartela não pode sustentar um cartão de horário vazio, e deixar passar seria
// evidência citada fora do assunto — que é exatamente o que a §6.2 proíbe.

import { fichasPara } from '../lib/agente/fichas'
import type { Ficha, TipoDeFicha } from '../lib/agente/fichas'
import type { FichaNaTela, Frente } from '../contratos/semana'

/**
 * O `tipo` da ficha dito ao dono.
 *
 * O rótulo não repete o nome do campo de propósito: "premissa" e "critério"
 * são palavras de quem construiu o produto, e o que o dono precisa saber é o
 * quanto aquilo pesa. "Premissa do case" e "Estudo publicado" dizem isso; o
 * mapa é exaustivo, então ficha de tipo novo quebra o build em vez de chegar
 * à tela sem degrau.
 */
const DEGRAU_DA_FICHA: Readonly<Record<TipoDeFicha, string>> = {
  estudo: 'Estudo publicado',
  regra: 'Regra do Comer Fora',
  criterio: 'Critério desta equipe',
  premissa: 'Premissa do case',
}

export class ErroDeFicha extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeFicha'
  }
}

/**
 * As fichas de um cartão, na ordem em que ele as cita.
 *
 * Id desconhecido, ou id de outra frente, **lança**: a página é estática, então
 * o erro aparece no build e não vira cartão sem evidência na tela do dono.
 */
export function fichasDoCartao(
  frente: Frente,
  citadas: readonly string[]
): FichaNaTela[] {
  const base = fichasPara(frente)
  return citadas.map((id) => {
    const achada: Ficha | undefined = base.find((f) => f.id === id)
    if (!achada) {
      throw new ErroDeFicha(
        `ficha ${id} não sustenta a frente ${frente} — veja lib/agente/fichas.ts`
      )
    }
    return {
      id: achada.id,
      degrau: DEGRAU_DA_FICHA[achada.tipo],
      afirmacao: achada.afirmacao,
      fonte: achada.fonte,
      limite: achada.limite,
    }
  })
}
