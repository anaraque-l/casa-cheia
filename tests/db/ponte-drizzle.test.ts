// tests/db/ponte-drizzle.test.ts — a ponte `drizzle-orm/pglite`, exercitada
//
// A §12.7 da auditoria declarava esta lacuna: os testes de invariante rodam a
// migration real em SQL cru, o que prova o **schema**, e não prova a **ponte**
// do Drizzle para o banco. São coisas diferentes: `mode: 'number'`, o mapa de
// nome de coluna para nome de propriedade e os enums só existem do lado do
// Drizzle, e um erro em qualquer um deles passa batido por um teste de SQL cru.
//
// Este arquivo fecha a lacuna: o mesmo PGlite, com a mesma migration, lido e
// escrito **pelo Drizzle**.
//
// Sem rede: o PGlite roda em memória, no processo do teste.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { and, eq } from 'drizzle-orm'

import { aplicarMigrations } from '../../scripts/seed'
import * as schema from '../../lib/db/schema'

let pg: PGlite
let db: ReturnType<typeof drizzle<typeof schema>>

beforeAll(async () => {
  pg = new PGlite()
  await aplicarMigrations(pg)
  db = drizzle(pg, { schema })
})

afterAll(async () => {
  await pg.close()
})

async function casa(idPortal: string) {
  const [linha] = await db
    .insert(schema.restaurante)
    .values({
      nome: 'Casa da Ponte',
      bairro: 'Centro',
      cozinha: 'italiana',
      inicioComerFora: '2026-01-01',
      diasBeneficio: [1, 2, 3],
      turnos: [],
      unidadeContagem: 'pessoa',
      pessoasPorComanda: 2.5,
      origemFator: 'dono',
      idPortal,
      margem: 0.3
    })
    .returning()
  return linha
}

describe('a ponte do Drizzle escreve e lê o mesmo banco da migration', () => {
  it('insere e devolve a linha, com o id gerado pelo banco', async () => {
    const linha = await casa('ponte-01')
    expect(linha.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(linha.nome).toBe('Casa da Ponte')
  })

  it('numeric volta como number, não como string', async () => {
    const linha = await casa('ponte-02')
    expect(typeof linha.pessoasPorComanda).toBe('number')
    expect(linha.pessoasPorComanda).toBe(2.5)
    expect(typeof linha.margem).toBe('number')
    expect(linha.margem).toBeCloseTo(0.3, 4)
  })

  it('jsonb volta tipado, não como texto', async () => {
    const linha = await casa('ponte-03')
    expect(Array.isArray(linha.diasBeneficio)).toBe(true)
    expect(linha.diasBeneficio).toEqual([1, 2, 3])
  })

  it('o select por coluna encontra a linha pelo nome de propriedade', async () => {
    await casa('ponte-04')
    const achadas = await db
      .select()
      .from(schema.restaurante)
      .where(eq(schema.restaurante.idPortal, 'ponte-04'))
    expect(achadas).toHaveLength(1)
    expect(achadas[0].bairro).toBe('Centro')
  })

  it('o check do banco barra a escrita vinda do Drizzle', async () => {
    await expect(
      db.insert(schema.restaurante).values({
        nome: 'Margem impossível',
        bairro: 'Centro',
        cozinha: 'italiana',
        inicioComerFora: '2026-01-01',
        diasBeneficio: [],
        turnos: [],
        unidadeContagem: 'pessoa',
        pessoasPorComanda: 2,
        origemFator: 'dono',
        idPortal: 'ponte-05',
        margem: 1.5 // ck_margem exige 0 < margem < 1
      })
    ).rejects.toThrow()
  })

  it('o enum recusa valor fora da lista, do lado do banco', async () => {
    await expect(
      db.insert(schema.restaurante).values({
        nome: 'Unidade inventada',
        bairro: 'Centro',
        cozinha: 'italiana',
        inicioComerFora: '2026-01-01',
        diasBeneficio: [],
        turnos: [],
        unidadeContagem: 'mesa' as unknown as 'pessoa',
        pessoasPorComanda: 2,
        origemFator: 'dono',
        idPortal: 'ponte-06'
      })
    ).rejects.toThrow()
  })

  it('escreve e lê uma contagem diária, com numeric e boolean na volta', async () => {
    const r = await casa('ponte-07')
    await db.insert(schema.contagemDiaria).values({
      restauranteId: r.id,
      data: '2026-12-01',
      escopo: 'dia',
      unidade: 'pessoa',
      totalClientes: 42,
      ticketMedioDia: 78.9,
      beneficioValia: true,
      origem: 'sintetico'
    })
    const [linha] = await db
      .select()
      .from(schema.contagemDiaria)
      .where(
        and(
          eq(schema.contagemDiaria.restauranteId, r.id),
          eq(schema.contagemDiaria.data, '2026-12-01')
        )
      )
    expect(linha.totalClientes).toBe(42)
    expect(typeof linha.ticketMedioDia).toBe('number')
    expect(linha.ticketMedioDia).toBeCloseTo(78.9, 2)
    expect(linha.beneficioValia).toBe(true)
  })
})
