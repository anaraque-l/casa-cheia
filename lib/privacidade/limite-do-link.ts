// lib/privacidade/limite-do-link.ts — o guarda, ligado ao pedido de verdade
//
// A cola entre a Server Action e `guarda-escrita.ts`: lê o endereço dos
// cabeçalhos, o sal do ambiente e o dia de Brasília, e abre o banco da Neon.
// A regra mora em `guarda-escrita.ts`, que é o que o teste exercita.
//
// Uso numa Server Action:
//
//   const r = await comLimiteDoLink('cadastro', () => cadastrarCasa(...))
//   if (!r.liberada) return { criou: false, motivo: r.motivo }

import { headers } from 'next/headers'

import { bancoDrizzleNeon } from '../db/cliente'
import { protegerEscrita, type EscritaProtegida, type TipoDeEscrita } from './guarda-escrita'
import { diaEmBrasilia, ipDosCabecalhos } from './origem-do-pedido'

/**
 * Fora da produção (`next dev` na máquina), o pedido pode chegar sem endereço;
 * aí todo mundo conta como o mesmo visitante local. Em produção, sem endereço
 * a escrita é barrada.
 */
const VISITANTE_LOCAL = 'local'

export async function comLimiteDoLink<T>(
  tipo: TipoDeEscrita,
  escrever: () => Promise<T>
): Promise<EscritaProtegida<T>> {
  const ip =
    ipDosCabecalhos(await headers()) ??
    (process.env.NODE_ENV === 'production' ? null : VISITANTE_LOCAL)
  return protegerEscrita(
    bancoDrizzleNeon(),
    tipo,
    { ip, sal: process.env.SAL_LIMITE_USO, dia: diaEmBrasilia(new Date()) },
    escrever
  )
}
