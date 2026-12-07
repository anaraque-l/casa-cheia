/**
 * GET /api/saude — a unica rota do projeto, e a prova de fora.
 *
 * Nasceu da auditoria de 07/12/2026: nao havia como provar, sem entrar no
 * painel da Vercel, que o que esta no ar esta configurado. O link abria e lia o
 * banco, e uma variavel faltando nao aparecia em tela nenhuma — deixava os
 * botoes de escrita mudos, calada.
 *
 * Le, nunca escreve, e nao chama o modelo: nao custa chamada de API. Devolve se
 * cada variavel exigida existe, nunca o valor de nenhuma, e responde 503 quando
 * algo falta, para servir de alvo de monitoramento.
 *
 * A conta toda mora em `lib/saude.ts`, testada contra o PGlite. Aqui so se liga
 * o `process.env` e o cliente da Neon, como `lib/db/fonte.ts` faz com as telas.
 */

import { connection } from 'next/server'

import { clienteNeon } from '@/lib/db/cliente'
import type { ExecutorLeitura } from '@/lib/db/leitura'
import { medirSaude } from '@/lib/saude'

export async function GET() {
  // Tira a rota do prerender: a resposta e o estado deste instante, e congelar
  // no build seria pior que nao ter a rota.
  await connection()

  let executor: ExecutorLeitura | null = null
  try {
    executor = process.env.DATABASE_URL ? clienteNeon() : null
  } catch {
    executor = null
  }

  const saude = await medirSaude({ executor })
  return Response.json(saude, {
    status: saude.ok ? 200 : 503,
    headers: { 'cache-control': 'no-store' },
  })
}
