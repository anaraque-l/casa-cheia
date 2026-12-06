// lib/agente/travas.ts
//
// As travas da §7.1 e da §7.2 que valem para o cartão pronto, antes de ele
// ir para o banco. Rodam no texto do modelo e no texto reserva, igual.
//
// As que já moram em outro lugar não se repetem aqui:
// - a parada depois de duas semanas abaixo do equilíbrio é `elegerFrentes`,
//   e quem lê o histórico do banco é `semanasAbaixoDoEquilibrio`;
// - o número divergente é `travarNumeros`;
// - a segunda confirmação e o pior caso visível antes do botão são da tela;
// - nenhum dado pessoal é `payloadDoModelo`.

import { AUTONOMIA_POR_FRENTE } from '../motor/semana'
import type { Autonomia, Frente } from '../motor/semana'
import type { NumeroNomeado } from '../motor/tipos'

export type CartaoParaTravar = {
  frente: Frente
  autonomia: Autonomia
  titulo: string
  /** Com marcador, antes da troca pelo número: é o marcador que diz a origem. */
  fraseComMarcador: string
  numeros: Record<string, NumeroNomeado>
  /** O benefício que o cartão liga ao ser aprovado. Hoje o agente não propõe nenhum. */
  beneficioProposto?: unknown
}

/**
 * Expressões de veredito. Só podem aparecer quando o motor deu veredito, e o
 * motor só dá veredito com o intervalo de `f` calculado (§4.5, Inv. 1 e 2).
 */
const VEREDITO = [
  'acima do equilíbrio',
  'abaixo do equilíbrio',
  'acima do ponto de equilíbrio',
  'abaixo do ponto de equilíbrio',
  'se pagou',
  'não se pagou',
  'deu certo',
  'deu errado',
  'funcionou',
  'não funcionou',
] as const

function normalizar(texto: string): string {
  return texto.toLocaleLowerCase('pt-BR')
}

/** O dicionário tem veredito quando tem o intervalo de `f`. */
export function temVeredito(numeros: Record<string, NumeroNomeado>): boolean {
  return 'controle_f_baixo' in numeros && 'controle_f_alto' in numeros
}

/** Veredito escrito sem o motor ter veredito: a trava do dado curto, no texto. */
export function vereditoSemDado(texto: string, numeros: Record<string, NumeroNomeado>): string[] {
  if (temVeredito(numeros)) return []
  const t = normalizar(texto)
  return VEREDITO.filter((v) => t.includes(v))
}

/** As travas do cartão. Devolve um motivo por violação; lista vazia é aprovado. */
export function travasDoCartao(c: CartaoParaTravar): string[] {
  const motivos: string[] = []

  // §7.1 — a autonomia é do motor, pela frente, e nunca afrouxa. Subir para
  // o dono é permitido: é o que a regra de lib/agente/humano.ts faz.
  if (c.autonomia === 'ia_sozinha' && AUTONOMIA_POR_FRENTE[c.frente] !== 'ia_sozinha') {
    motivos.push(`autonomia ${c.autonomia} na frente ${c.frente}, que é ${AUTONOMIA_POR_FRENTE[c.frente]}`)
  }
  if (c.beneficioProposto != null && c.autonomia !== 'dono_decide') {
    motivos.push('benefício proposto em cartão que a IA decide sozinha (§7.1)')
  }

  // §7.2 — teto semanal: conta de benefício no cartão exige o pior caso e o
  // custo máximo da semana, que só existem com teto > 0.
  const temConta = Object.keys(c.numeros).some((n) => n.startsWith('beneficio_'))
  if (temConta) {
    const pior = c.numeros.beneficio_pior_caso
    const maximo = c.numeros.beneficio_custo_maximo_semana
    if (!pior || !maximo) {
      motivos.push('conta de benefício sem o pior caso e o custo máximo da semana (§7.2)')
    } else if (!(maximo.valor > 0) || Math.abs(pior.valor + maximo.valor) > 0.005) {
      motivos.push('o pior caso tem de ser o custo máximo com sinal negativo, e o teto, maior que zero')
    }
    if (c.autonomia !== 'dono_decide') {
      motivos.push('conta de benefício em cartão que a IA decide sozinha (§7.1)')
    }
  }

  // O melhor caso nunca aparece sozinho: quem lê o lado bom lê o ruim junto.
  const texto = `${c.titulo} ${c.fraseComMarcador}`
  if (texto.includes('{{beneficio_melhor_caso}}') && !texto.includes('{{beneficio_pior_caso}}')) {
    motivos.push('o texto cita o melhor caso sem o pior caso ao lado')
  }

  // §7.2 — dado curto: sem veredito do motor, o texto não dá veredito.
  for (const v of vereditoSemDado(texto, c.numeros)) {
    motivos.push(`veredito "${v}" sem o motor ter dado veredito`)
  }

  return motivos
}
