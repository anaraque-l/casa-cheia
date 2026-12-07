// lib/agente/config.ts
//
// O único arquivo onde o modelo do agente pode ser nomeado (§4.5, invariante
// 7). E mesmo aqui ele não é escrito: chega por `MODELO_AGENTE`. Trocar de
// modelo é trocar uma variável, sem recompilar.

import { EsquemaAmbiente } from '../ambiente'

/**
 * A versão do prompt. Vai para `acao.versao_prompt` em toda linha, do modelo
 * ou do reserva, para que um texto da tela sempre diga de que prompt nasceu.
 * Sobe a cada mudança no texto do sistema, no formato do pedido ou nos
 * modelos do texto reserva.
 */
export const VERSAO_PROMPT = 'semana-n6-v12'

/**
 * A versão do motor que elegeu as frentes e calculou os números. Vai para
 * `acao.versao_motor`, junto com o hash da entrada: com os dois, qualquer
 * cartão se reproduz do mesmo dado. Sobe a cada mudança de regra ou de conta
 * em `lib/motor/` ou em `lib/agente/semana-da-casa.ts`.
 */
export const VERSAO_MOTOR = 'motor-2026-12-06'

/**
 * Lê `MODELO_AGENTE` e confere a forma com o mesmo esquema do ambiente.
 * Devolve `null` quando a variável não existe: quem chama decide se isso é
 * erro (pedir o modelo e não ter) ou só o caminho do reserva.
 */
export function modeloDoAgente(
  env: Record<string, string | undefined> = process.env
): string | null {
  const bruto = env.MODELO_AGENTE
  if (bruto === undefined || bruto === '') return null
  const r = EsquemaAmbiente.shape.MODELO_AGENTE.safeParse(bruto)
  if (!r.success) {
    throw new Error(`MODELO_AGENTE malformada: ${r.error.issues.map((i) => i.message).join('; ')}`)
  }
  return r.data
}

/**
 * Lê `MODELO_JUIZ`, o modelo que dá nota ao texto (`lib/agente/juiz.ts`). Mesma
 * forma de `MODELO_AGENTE`. Opcional: sem ela, o pré-cálculo roda sem juiz.
 */
export function modeloDoJuiz(
  env: Record<string, string | undefined> = process.env
): string | null {
  return modeloDoAgente({ MODELO_AGENTE: env.MODELO_JUIZ })
}
