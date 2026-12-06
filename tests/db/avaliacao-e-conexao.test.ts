// tests/db/avaliacao-e-conexao.test.ts — a resposta "as sugestões ajudaram?"
// gravada, e a casa que o dono conecta: grava agregado, fica fora da lista
// pública e some inteira quando o dono pede para apagar.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { casaPorSlug, listarCasas } from '../../lib/db/leitura'
import { revogarPermissao } from '../../lib/db/permissao'
import { contarAvaliacoes, gravarAvaliacao } from '../../lib/db/avaliacao'
import { apagarCasaConectada, conectarCasa, lerCasaConectada } from '../../lib/db/casa-conectada'

let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
})
afterAll(async () => {
  await db.close()
})

const pedidoBom = { nome: 'Casa da Esquina', ticket: 62, margem: 0.32, dias: [2, 3], aceite: true }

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
    const conectada = await conectarCasa(db, pedidoBom)
    if (!conectada.gravou) throw new Error('não conectou')
    await revogarPermissao(db, conectada.restauranteId)
    expect(await gravarAvaliacao(db, { restauranteId: conectada.restauranteId, semanaIso: SEMANA_DO_SEED, utilidade: 'ajudou' })).toBe(false)
  })
})

describe('casa conectada', () => {
  it('grava o que o dono digitou e devolve igual', async () => {
    const r = await conectarCasa(db, pedidoBom)
    expect(r.gravou).toBe(true)
    if (!r.gravou) return
    const lida = await lerCasaConectada(db, r.restauranteId)
    expect(lida).toMatchObject({ nome: 'Casa da Esquina', ticket: 62, margem: 0.32, dias: [2, 3] })
  })

  it('fica fora da lista pública dos cases', async () => {
    const slugs = (await listarCasas(db)).map((c) => c.slug)
    expect(slugs).toEqual(['bistro-da-vila', 'cafe-da-praca', 'cantina-do-bairro', 'pizzaria-do-largo'])
  })

  it('sem aceite, ou com e-mail ou telefone no nome, não grava', async () => {
    expect(await conectarCasa(db, { ...pedidoBom, aceite: false })).toEqual({ gravou: false, motivo: 'pedido_invalido' })
    expect(await conectarCasa(db, { ...pedidoBom, nome: 'dono@casa.com.br' })).toEqual({ gravou: false, motivo: 'dado_pessoal' })
    expect(await conectarCasa(db, { ...pedidoBom, nome: 'Bar (11) 98765-4321' })).toEqual({ gravou: false, motivo: 'dado_pessoal' })
    expect(await conectarCasa(db, { ...pedidoBom, email: 'x@y.z' })).toEqual({ gravou: false, motivo: 'pedido_invalido' })
    expect(await conectarCasa(db, { ...pedidoBom, margem: 1.5 })).toEqual({ gravou: false, motivo: 'pedido_invalido' })
  })

  it('apagar remove a casa, a permissão e as respostas, e nunca toca um case', async () => {
    const r = await conectarCasa(db, pedidoBom)
    if (!r.gravou) throw new Error('não conectou')
    await gravarAvaliacao(db, { restauranteId: r.restauranteId, semanaIso: SEMANA_DO_SEED, utilidade: 'nao_ajudou' })
    expect(await apagarCasaConectada(db, r.restauranteId)).toBe(true)
    expect(await lerCasaConectada(db, r.restauranteId)).toBeNull()
    for (const t of ['permissao', 'avaliacao_semana']) {
      const n = await db.query<{ n: number }>(`select count(*)::int as n from ${t} where restaurante_id = $1`, [r.restauranteId])
      expect(n.rows[0].n).toBe(0)
    }
    const caso = (await casaPorSlug(db, 'cantina-do-bairro'))!
    expect(await apagarCasaConectada(db, caso.id)).toBe(false)
    expect(await casaPorSlug(db, 'cantina-do-bairro')).not.toBeNull()
  })
})
