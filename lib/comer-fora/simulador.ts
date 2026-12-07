// lib/comer-fora/simulador.ts
//
// Os números sintéticos de resultado de uma ação. Fonte da verdade:
// docs/spec-api-conexao-comer-fora.md §7.
//
// Existe por um motivo de apresentação: sem ele, mostrar o laço fechando
// exigiria alguém digitando visitas e resgates na hora. Com ele, a mesma ação
// dá sempre o mesmo resultado, hoje e no pitch.
//
// **Nada de `Math.random` e nada de relógio escondido**, pela mesma regra do
// motor: a semente sai do identificador da ação, e o primeiro dia entra por
// parâmetro.

import type { LinhaDeEvento, Periodo } from './tipos'

/**
 * Gerador de semente fixa (mulberry32). Escolhido por ser curto e sem
 * dependência: o que importa aqui é repetir, não ter qualidade criptográfica.
 */
function gerador(semente: number): () => number {
  let estado = semente >>> 0
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A semente é o identificador: os doze dígitos hexadecimais, dobrados em 32 bits. */
export function sementeDaAcao(acaoId: string): number {
  const digitos = acaoId.replace(/^acao_/, '')
  let semente = 0
  for (const caractere of digitos) semente = (Math.imul(semente, 31) + caractere.charCodeAt(0)) >>> 0
  return semente
}

const PERIODOS: Periodo[] = ['almoco', 'jantar']

function somarDias(inicio: string, dias: number): string {
  const base = new Date(`${inicio}T00:00:00.000Z`)
  return new Date(base.getTime() + dias * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

function inteiroEntre(sorteio: () => number, baixo: number, alto: number): number {
  return baixo + Math.floor(sorteio() * (alto - baixo + 1))
}

export type PedidoDeSimulacao = {
  acaoId: string
  /** O primeiro dia da semana simulada, AAAA-MM-DD. Entra por parâmetro. */
  primeiroDia: string
  /** Quantos dias simular. Sete, na semana do produto. */
  dias?: number
}

/**
 * Gera uma semana de resultado, dia a dia e turno a turno, no grão agregado
 * que o contrato do produto aceita.
 *
 * As faixas são de partida, do case, e respeitam as regras que
 * `lib/dados/contrato.ts` cobra: visita só onde há elegível, e nunca mais
 * resgate do que visita de quem recebeu.
 */
export function simularEventos(pedido: PedidoDeSimulacao): LinhaDeEvento[] {
  const sorteio = gerador(sementeDaAcao(pedido.acaoId))
  const dias = pedido.dias ?? 7
  const linhas: LinhaDeEvento[] = []

  for (let d = 0; d < dias; d += 1) {
    for (const periodo of PERIODOS) {
      const elegiveisTratados = inteiroEntre(sorteio, 40, 160)
      // Um em cinco no controle, como o desenho do medidor do produto.
      const elegiveisControle = Math.max(1, Math.round(elegiveisTratados / 4))
      const visitasTratados = Math.round(elegiveisTratados * (0.12 + sorteio() * 0.14))
      const visitasControle = Math.round(elegiveisControle * (0.1 + sorteio() * 0.12))
      const resgates = Math.min(visitasTratados, Math.round(visitasTratados * (0.2 + sorteio() * 0.4)))
      linhas.push({
        data: somarDias(pedido.primeiroDia, d),
        periodo,
        elegiveisTratados,
        visitasTratados,
        elegiveisControle,
        visitasControle,
        resgates,
      })
    }
  }

  return linhas
}
