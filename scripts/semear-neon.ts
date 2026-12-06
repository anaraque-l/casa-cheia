// scripts/semear-neon.ts
//
// Semeia as três casas na Neon. Roda depois de `npm run db:migrate`, que é
// quem aplica as migrations com registro (o `aplicarMigrations` do seed roda
// tudo de novo e só serve para banco vazio, como o PGlite do teste).
//
//   npm run db:migrate && npm run db:seed
//
// O endereço vem de `.env.local`, puxado com `npx vercel env pull .env.local`.
// Semear duas vezes não duplica: o seed pula a casa que já existe.

import { semearCasas } from './seed'
import { clienteNeon } from '../lib/db/cliente'

async function principal(): Promise<void> {
  const db = clienteNeon()
  await semearCasas(db)
  const r = await db.query<{ n: number }>(
    `select count(*)::int as n from restaurante where id_portal is not null`
  )
  console.log(`Casas no banco: ${r.rows[0].n}`)
}

principal().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro)
  process.exit(1)
})
