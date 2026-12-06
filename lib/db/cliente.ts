// lib/db/cliente.ts
//
// O cliente do Neon no formato que a leitura e o seed esperam:
// `query(sql, params) → { rows }`. É a mesma assinatura do PGlite, e por isso
// o SQL testado no PGlite é o SQL que roda na Neon, sem tradução.
//
// O endereço vem de `DATABASE_URL`, que a integração da Neon no Marketplace da
// Vercel injeta sozinha. Ele nunca é escrito no código nem em arquivo
// versionado.

import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import type { ExecutorLeitura } from './leitura'
import * as schema from './schema'

export function clienteNeon(url: string = process.env.DATABASE_URL ?? ''): ExecutorLeitura {
  if (!url) throw new Error('DATABASE_URL ausente: o banco da Neon não está ligado a este ambiente')
  const sql = neon(url, { fullResults: true })
  return {
    query: async <T,>(texto: string, params: unknown[] = []) => {
      const r = await sql.query(texto, params)
      return { rows: r.rows as T[] }
    }
  }
}

/**
 * O mesmo banco, pelo Drizzle: o contador de `uso_api` (limite de uso) é
 * escrito com o Drizzle, e no teste roda pela ponte do PGlite.
 */
export function bancoDrizzleNeon(url: string = process.env.DATABASE_URL ?? '') {
  if (!url) throw new Error('DATABASE_URL ausente: o banco da Neon não está ligado a este ambiente')
  return drizzle({ client: neon(url), schema })
}
