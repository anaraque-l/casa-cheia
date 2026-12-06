'use server'

// app/acoes-da-casa-conectada.ts — "Conectar minha casa"
//
// Sem conta e sem login: a casa conectada é achada pelo id guardado num cookie
// httpOnly deste navegador. O id é um uuid sem significado; o cookie não leva
// nome, e-mail nem número da casa. Um navegador tem no máximo uma casa
// conectada: para trocar, o dono apaga a atual. Toda a regra (validação,
// filtro de dado pessoal, aceite) mora em `lib/db/casa-conectada.ts`.

import { cookies } from 'next/headers'
import { refresh } from 'next/cache'
import { clienteNeon } from '@/lib/db/cliente'
import { apagarCasaConectada, conectarCasa, lerCasaConectada } from '@/lib/db/casa-conectada'
import { COOKIE_DA_CASA_CONECTADA as COOKIE } from '@/lib/db/cookie-da-casa'

export type RespostaDaConexao =
  | { gravou: true }
  | { gravou: false; motivo: 'sem_banco' | 'pedido_invalido' | 'dado_pessoal' | 'ja_conectada' }

export async function conectarMinhaCasa(pedido: unknown): Promise<RespostaDaConexao> {
  if (!process.env.DATABASE_URL) return { gravou: false, motivo: 'sem_banco' }
  const db = clienteNeon()
  const jar = await cookies()
  const atual = jar.get(COOKIE)?.value
  if (atual && (await lerCasaConectada(db, atual))) return { gravou: false, motivo: 'ja_conectada' }

  const r = await conectarCasa(db, pedido)
  if (!r.gravou) return r
  jar.set(COOKIE, r.restauranteId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
  refresh()
  return { gravou: true }
}

export async function apagarMinhaCasa(): Promise<{ apagou: boolean }> {
  const jar = await cookies()
  const atual = jar.get(COOKIE)?.value
  jar.delete(COOKIE)
  if (!atual || !process.env.DATABASE_URL) return { apagou: false }
  const apagou = await apagarCasaConectada(clienteNeon(), atual)
  refresh()
  return { apagou }
}
