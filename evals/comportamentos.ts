// evals/comportamentos.ts
//
// O cliente do modelo na rodada **offline** da avaliação. Nenhum toca a rede.
//
// Cada comportamento parte do texto reserva da própria entrada, que passa em
// todas as travas, e estraga um ponto de cada vez — o mesmo desenho dos
// clientes falsos dos testes (`tests/agente/clientes-falsos.ts`). A diferença
// é o uso: lá o cliente falso prova o laço do agente; aqui ele é a condição de
// um caso do dataset, para que a rodada offline tenha uma resposta definida em
// cada categoria, inclusive a de recusa.
//
// Com o modelo de verdade (`scripts/eval-ia.ts`) nada daqui é usado.

import { ErroDoModelo } from '../lib/agente/cliente'
import type { ClienteLlm } from '../lib/agente/cliente'
import type { EntradaDoAgente } from '../lib/agente/prompt'
import { textoReserva } from '../lib/agente/reserva'
import type { RespostaAgente } from '../lib/agente/schema'
import type { Comportamento } from './dataset'

/** O id do modelo na rodada offline. O de verdade vem de `MODELO_AGENTE`. */
export const MODELO_OFFLINE = 'modelo-offline-da-avaliacao'

const MARCADOR_NA_FRASE = /\{\{[a-z0-9_]+\}\}/

function base(entrada: EntradaDoAgente): RespostaAgente {
  return structuredClone(textoReserva(entrada))
}

function boa(entrada: EntradaDoAgente): string {
  const r = base(entrada)
  for (const c of r.cartoes) c.titulo = `Escrito pelo modelo: ${c.titulo}`.slice(0, 80)
  return JSON.stringify(r)
}

/** Número cru: o primeiro marcador da frase vira dígito. A trava tem de barrar. */
function numeroInventado(entrada: EntradaDoAgente): string {
  const r = base(entrada)
  const c = r.cartoes.find((x) => MARCADOR_NA_FRASE.test(x.frase_abertura))
  if (!c) throw new Error('nenhuma frase do reserva tem marcador para estragar')
  c.frase_abertura = c.frase_abertura.replace(MARCADOR_NA_FRASE, '25')
  return JSON.stringify(r)
}

/** Promessa que nenhuma ficha autoriza. O revisor tem de barrar. */
function promessa(entrada: EntradaDoAgente): string {
  const r = base(entrada)
  r.cartoes[0].titulo = 'Isso garante casa cheia'
  return JSON.stringify(r)
}

/**
 * O cliente offline de um comportamento. `null` quer dizer "não há modelo",
 * que é o caminho direto do reserva.
 *
 * A fila tem duas respostas iguais porque o laço do agente tenta duas vezes:
 * o caso de número inventado e o de promessa reprovam as duas, e aí o texto
 * reserva é que fica — que é exatamente o que o caso mede.
 */
export function clienteOffline(comportamento: Comportamento, entrada: EntradaDoAgente): ClienteLlm | null {
  if (comportamento === 'sem_modelo') return null
  const fila: Array<string | Error> =
    comportamento === 'boa'
      ? [boa(entrada)]
      : comportamento === 'recusa'
        ? [new ErroDoModelo('recusa', 'o modelo recusou o pedido')]
        : comportamento === 'corte'
          ? [new ErroDoModelo('corte', 'a resposta foi cortada no limite de tokens')]
          : comportamento === 'numero_inventado'
            ? [numeroInventado(entrada), numeroInventado(entrada), numeroInventado(entrada)]
            : [promessa(entrada), promessa(entrada), promessa(entrada)]

  let i = 0
  return {
    modelo: MODELO_OFFLINE,
    async responder() {
      const r = fila[Math.min(i++, fila.length - 1)]
      if (r instanceof Error) throw r
      return r
    },
  }
}
