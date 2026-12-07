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

/**
 * Quantas palavras seguidas, repetidas entre o fecho e o que veio antes,
 * contam como o fecho reescrevendo a abertura.
 *
 * Sete. O defeito medido em produção em 07/12/2026 repetiu dez palavras
 * seguidas ("o cliente já começa a cartela com selos de presente"), então
 * sete pega com folga. Abaixo disso começam as repetições honestas do
 * português — "peça ao garçom para lembrar da cartela" tem sete e pode
 * aparecer duas vezes sem ser defeito, mas o fecho é só a última frase, e
 * repetir uma ação inteira ali já é reescrever.
 */
export const PALAVRAS_DE_REPETICAO = 7

/** As palavras da frase, sem pontuação nem marcador, para comparar. */
function palavras(texto: string): string[] {
  return normalizar(texto)
    .replace(/\{\{[^}]*\}\}/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

/**
 * O fecho que só reescreve a abertura, medido em produção em 07/12/2026: o
 * cartão abria com "o cliente já começa a cartela com selos de presente" e
 * fechava com a mesma frase depois de "Aceite este cartão e". Era o prompt
 * que mandava, nos dois lugares; o prompt mudou, e esta trava é quem
 * garante, porque pedir ao modelo não garante nada.
 *
 * Compara só a última frase com as anteriores, que é a forma do defeito, em
 * vez de procurar repetição em qualquer lugar: assim um eco curto e honesto
 * no meio do texto não reprova o cartão inteiro.
 *
 * Devolve o trecho repetido, para o motivo dizer qual é, ou `null`.
 */
export function fechoRepeteAbertura(texto: string): string | null {
  const frases = texto
    .split(/(?<=[.!?])\s+/)
    .map((f) => f.trim())
    .filter(Boolean)
  if (frases.length < 2) return null
  const fecho = palavras(frases[frases.length - 1])
  const antes = palavras(frases.slice(0, -1).join(' '))
  const n = PALAVRAS_DE_REPETICAO
  for (let i = 0; i + n <= fecho.length; i++) {
    const trecho = fecho.slice(i, i + n)
    for (let j = 0; j + n <= antes.length; j++) {
      if (trecho.every((palavra, k) => palavra === antes[j + k])) return trecho.join(' ')
    }
  }
  return null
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

  // O fecho que só reescreve a abertura. Reprovar aqui faz o escritor tentar
  // de novo e, se insistir, cair no reserva — texto repetido não chega ao dono.
  const repetido = fechoRepeteAbertura(c.fraseComMarcador)
  if (repetido) {
    motivos.push(`o fecho repete a abertura: "${repetido}"`)
  }

  // §7.2 — dado curto: sem veredito do motor, o texto não dá veredito.
  for (const v of vereditoSemDado(texto, c.numeros)) {
    motivos.push(`veredito "${v}" sem o motor ter dado veredito`)
  }

  return motivos
}
