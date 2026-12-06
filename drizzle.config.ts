import { existsSync } from 'node:fs'
import { defineConfig } from 'drizzle-kit'

// Na máquina, o endereço do banco vem de `.env.local`, puxado da Vercel com
// `npx vercel env pull .env.local`. Na Vercel, ele já está no ambiente.
if (!process.env.DATABASE_URL && existsSync('.env.local')) process.loadEnvFile('.env.local')

// O schema das cinco tabelas de dominio mais `uso_api` entra no bloco 4 da spec,
// e esta travado pelo choque da §9.2 (dez tabelas no escopo, cinco na spec).
// Ate la, este arquivo existe para que `npm run db:generate` ja saiba onde olhar.
export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
})
