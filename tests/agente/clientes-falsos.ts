// tests/agente/clientes-falsos.ts
//
// Os clientes falsos do modelo. Nenhum toca a rede: cada um devolve uma fila de
// respostas prontas e guarda os pedidos que recebeu, para o teste conferir o que
// a segunda tentativa leva.
//
// As respostas partem do texto reserva da própria entrada, que passa em tudo, e
// estragam um ponto de cada vez. Assim cada caso reprova pelo motivo que diz o
// nome, e não por um acidente de texto.

import type { ClienteLlm, PedidoAoModelo } from '../../lib/agente/cliente'
import type { EntradaDoAgente } from '../../lib/agente/prompt'
import { textoReserva } from '../../lib/agente/reserva'
import type { RespostaAgente } from '../../lib/agente/schema'

/** O id do modelo nos testes. O de verdade vem de `MODELO_AGENTE`. */
export const MODELO_DE_TESTE = 'modelo-de-teste'

export type ClienteGravado = ClienteLlm & { pedidos: PedidoAoModelo[] }

/** Responde, em ordem, o que está na fila. Fila vazia é erro do teste. */
export function clienteFalso(respostas: Array<string | Error>): ClienteGravado {
  const fila = [...respostas]
  const pedidos: PedidoAoModelo[] = []
  return {
    modelo: MODELO_DE_TESTE,
    pedidos,
    async responder(pedido) {
      pedidos.push(pedido)
      const r = fila.shift()
      if (r === undefined) throw new Error('o cliente falso não tinha mais resposta')
      if (r instanceof Error) throw r
      return r
    },
  }
}

function copia(entrada: EntradaDoAgente): RespostaAgente {
  return structuredClone(textoReserva(entrada))
}

/** Boa: o reserva com outro título, para se distinguir dele. */
export function respostaBoa(entrada: EntradaDoAgente): string {
  const r = copia(entrada)
  for (const c of r.cartoes) c.titulo = `Escrito pelo modelo: ${c.titulo}`.slice(0, 80)
  return JSON.stringify(r)
}

/** Número cru: o primeiro marcador de frase vira o dígito do valor. */
export function respostaComNumeroCru(entrada: EntradaDoAgente): string {
  const r = copia(entrada)
  const c = r.cartoes.find((x) => /\{\{[a-z0-9_]+\}\}/.test(x.frase_abertura))
  if (!c) throw new Error('nenhuma frase do reserva tem marcador para estragar')
  c.frase_abertura = c.frase_abertura.replace(/\{\{[a-z0-9_]+\}\}/, '25')
  return JSON.stringify(r)
}

/** Ficha inventada: um id que não existe no acervo. */
export function respostaComFichaInventada(entrada: EntradaDoAgente): string {
  const r = copia(entrada)
  r.cartoes[0].fichas_citadas = [...r.cartoes[0].fichas_citadas, 'F-INV-99']
  return JSON.stringify(r)
}

/** Promessa: "garante", que nenhuma ficha autoriza. */
export function respostaComPromessa(entrada: EntradaDoAgente): string {
  const r = copia(entrada)
  r.cartoes[0].titulo = 'Isso garante casa cheia'
  return JSON.stringify(r)
}

/** Os três defeitos juntos, para conferir que a segunda tentativa leva todos. */
export function respostaComTudoErrado(entrada: EntradaDoAgente): string {
  const r = JSON.parse(respostaComNumeroCru(entrada)) as RespostaAgente
  r.cartoes[0].fichas_citadas = [...r.cartoes[0].fichas_citadas, 'F-INV-99']
  r.cartoes[0].titulo = 'Isso garante casa cheia'
  return JSON.stringify(r)
}
