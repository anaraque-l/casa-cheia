// tests/db/avaliacao.test.ts — a resposta "as sugestões ajudaram?" gravada.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { casaPorSlug } from '../../lib/db/leitura'
import { revogarPermissao } from '../../lib/db/permissao'
import { contarAvaliacoes, gravarAvaliacao } from '../../lib/db/avaliacao'

let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
})
afterAll(async () => {
  await db.close()
})

describe('avaliação da semana', () => {
  it('grava a opção marcada, e só ela', async () => {
    const casa = (await casaPorSlug(db, 'pizzaria-do-largo'))!
    expect(await gravarAvaliacao(db, { restauranteId: casa.id, semanaIso: SEMANA_DO_SEED, utilidade: 'ajudou' })).toBe(true)
    expect(await gravarAvaliacao(db, { restauranteId: casa.id, semanaIso: SEMANA_DO_SEED, utilidade: 'em_parte' })).toBe(true)
    expect(await contarAvaliacoes(db, casa.id, SEMANA_DO_SEED)).toEqual({ ajudou: 1, em_parte: 1, nao_ajudou: 0 })
    const colunas = await db.query<{ column_name: string }>(
      `select column_name from information_schema.columns where table_name = 'avaliacao_semana' order by column_name`
    )
    expect(colunas.rows.map((c) => c.column_name)).toEqual(['id', 'respondida_em', 'restaurante_id', 'semana_iso', 'utilidade'])
  })

  it('recusa opção desconhecida, semana fora do formato e casa sem permissão', async () => {
    const casa = (await casaPorSlug(db, 'cafe-da-praca'))!
    expect(await gravarAvaliacao(db, { restauranteId: casa.id, semanaIso: SEMANA_DO_SEED, utilidade: 'otimo' as never })).toBe(false)
    expect(await gravarAvaliacao(db, { restauranteId: casa.id, semanaIso: '2026-49', utilidade: 'ajudou' })).toBe(false)
    await revogarPermissao(db, casa.id)
    expect(await gravarAvaliacao(db, { restauranteId: casa.id, semanaIso: SEMANA_DO_SEED, utilidade: 'ajudou' })).toBe(false)
  })
})
