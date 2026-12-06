// lib/db/fonte.ts — a única parte da leitura que conhece o Next
//
// `connection()` tira o componente do prerender: o dado da casa muda a cada
// semana e não pode congelar no build. A montagem fica em `telas.ts`, pura e
// testada no PGlite; aqui só se escolhe de onde o dado vem.
//
// Sem DATABASE_URL (máquina sem a Neon ligada), a tela cai na fixture e avisa
// no log. Com DATABASE_URL, erro de consulta sobe: tela quebrada à vista é
// melhor que fixture fingindo ser o banco.

import { connection } from 'next/server'
import { clienteNeon } from './cliente'
import { casaPorSlug, type CasaLida, type ExecutorLeitura } from './leitura'
import { cartelaParaTela, horariosParaTela, resultadosParaTela } from './telas'
import { CARTELA_POR_CASA, type CartelaDaCasa } from '@/mocks/cartelas'
import { HORARIOS_POR_CASA, type HorariosDaCasa } from '@/mocks/horarios'
import { ACOES_POR_CASA, type AcaoMedida } from '@/mocks/resultados'

let avisado = false

async function casaNoBanco(slug: string): Promise<{ db: ExecutorLeitura; casa: CasaLida } | 'sem-banco' | null> {
  await connection()
  if (!process.env.DATABASE_URL) {
    if (!avisado) {
      console.warn('[casa-cheia] DATABASE_URL ausente: as telas mostram a fixture, não o banco.')
      avisado = true
    }
    return 'sem-banco'
  }
  const db = clienteNeon()
  const casa = await casaPorSlug(db, slug)
  return casa ? { db, casa } : null
}

export async function cartelaDaCasa(slug: string): Promise<CartelaDaCasa | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') return CARTELA_POR_CASA[slug] ?? null
  return r ? cartelaParaTela(r.db, r.casa) : null
}

export async function horariosDaCasa(slug: string): Promise<HorariosDaCasa | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') return HORARIOS_POR_CASA[slug] ?? null
  return r ? horariosParaTela(r.db, r.casa) : null
}

export async function resultadosDaCasa(slug: string): Promise<AcaoMedida[] | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') return ACOES_POR_CASA[slug] ?? null
  return r ? resultadosParaTela(r.db, r.casa) : null
}
