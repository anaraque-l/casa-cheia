// lib/comer-fora/assinatura.ts
//
// O HMAC do caminho de volta e o identificador da ação. Fonte da verdade:
// docs/spec-api-conexao-comer-fora.md §6 e §7.
//
// Mesmo espírito de `lib/privacidade/limite-uso.ts`: o segredo entra por
// parâmetro, nunca é lido de `process.env` aqui dentro, e nada do que sai
// destas funções repete o segredo ou a assinatura esperada.

import { createHmac, timingSafeEqual } from 'node:crypto'

/** Dígitos do identificador. Doze hex dão 48 bits: sobra para a demonstração. */
const DIGITOS_DO_ID = 12

export const PREFIXO_DA_ASSINATURA = 'sha256='

export const CABECALHO_DA_ASSINATURA = 'x-comer-fora-assinatura'

function hmac(segredo: string, mensagem: string): string {
  return createHmac('sha256', segredo).update(mensagem, 'utf8').digest('hex')
}

/**
 * O identificador da ação, derivado do pedido em vez de sorteado — é o que faz
 * a idempotência cair de graça e o teste ser determinístico.
 *
 * O slug não entra em claro: como sai de HMAC com o segredo, o id pode
 * circular em log sem dizer de que casa se trata.
 */
export function identificadorDaAcao(
  segredo: string,
  pedido: { slug: string; ordem: number; tipo: string; chaveDeIdempotencia: string }
): string {
  const mensagem = [pedido.slug, pedido.ordem, pedido.tipo, pedido.chaveDeIdempotencia].join('\n')
  return `acao_${hmac(segredo, mensagem).slice(0, DIGITOS_DO_ID)}`
}

/** A assinatura de um corpo cru, no formato que o cabeçalho carrega. */
export function assinarCorpo(segredo: string, corpoCru: string): string {
  return `${PREFIXO_DA_ASSINATURA}${hmac(segredo, corpoCru)}`
}

export type VeredictoDaAssinatura =
  | { valida: true }
  | { valida: false; motivo: 'ausente' | 'malformada' | 'nao_confere' }

/**
 * Confere a assinatura do corpo cru.
 *
 * Comparação em tempo constante: `===` em texto sai no primeiro caractere
 * diferente, e o tempo da resposta conta quanto do prefixo acertou.
 */
export function conferirAssinatura(
  segredo: string,
  corpoCru: string,
  cabecalho: string | null | undefined
): VeredictoDaAssinatura {
  if (!cabecalho?.trim()) return { valida: false, motivo: 'ausente' }
  if (!cabecalho.startsWith(PREFIXO_DA_ASSINATURA)) return { valida: false, motivo: 'malformada' }

  const recebida = cabecalho.slice(PREFIXO_DA_ASSINATURA.length)
  if (!/^[0-9a-f]{64}$/.test(recebida)) return { valida: false, motivo: 'malformada' }

  const esperada = hmac(segredo, corpoCru)
  const iguais = timingSafeEqual(Buffer.from(recebida, 'hex'), Buffer.from(esperada, 'hex'))
  return iguais ? { valida: true } : { valida: false, motivo: 'nao_confere' }
}

/** A frase de cada motivo. Nenhuma delas repete o segredo nem a assinatura esperada. */
export const FRASE_DA_ASSINATURA: Record<'ausente' | 'malformada' | 'nao_confere', string> = {
  ausente: `o pacote de eventos precisa do cabeçalho ${CABECALHO_DA_ASSINATURA}`,
  malformada: `o cabeçalho ${CABECALHO_DA_ASSINATURA} precisa ser ${PREFIXO_DA_ASSINATURA}<64 dígitos hexadecimais>`,
  nao_confere: 'a assinatura não confere com o corpo recebido',
}
