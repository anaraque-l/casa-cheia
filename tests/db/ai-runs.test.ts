// tests/db/ai-runs.test.ts — a observabilidade do agente em `ai_runs`.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { casaPorSlug } from '../../lib/db/leitura'
import { detalheParaGuardar, gravarExecucoes, resumirExecucoes } from '../../lib/db/ai-runs'
import type { ExecucaoDeIa } from '../../lib/agente/agente'

let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
})
afterAll(async () => {
  await db.close()
})

const escritor: ExecucaoDeIa = {
  agente: 'escritor', modelo: 'modelo-a', versaoPrompt: 'v-teste', latenciaMs: 1200.4,
  status: 'sucesso', chamadas: 2, notaMedia: null, detalhe: 'cartão 1 (trava): número cru',
  hashEntrada: 'abc123', tokensEntrada: 4100, tokensSaida: 900,
}
const juiz: ExecucaoDeIa = {
  agente: 'juiz', modelo: 'modelo-b', versaoPrompt: 'v-teste', latenciaMs: 800,
  status: 'sucesso', chamadas: 1, notaMedia: 8.6, detalhe: 'x'.repeat(900),
  hashEntrada: 'abc123', tokensEntrada: null, tokensSaida: null,
}

describe('ai_runs', () => {
  it('grava agente, modelo, versão do prompt, latência e status, e corta o detalhe', async () => {
    const casa = (await casaPorSlug(db, 'cantina-do-bairro'))!
    expect(await gravarExecucoes(db, [escritor, juiz], { origem: 'pre_calculo', restauranteId: casa.id, semanaIso: SEMANA_DO_SEED })).toBe(2)
    const r = await db.query<{ agente: string; latencia_ms: number; nota_media: string | null; detalhe: string }>(
      `select agente, latencia_ms, nota_media, detalhe from ai_runs order by agente`
    )
    expect(r.rows[0]).toMatchObject({ agente: 'escritor', latencia_ms: 1200 })
    expect(Number(r.rows[1].nota_media)).toBe(8.6)
    expect(r.rows[1].detalhe).toHaveLength(500)
  })

  it('guarda só colunas de operação: nenhum texto do dono nem resposta do modelo', async () => {
    const colunas = await db.query<{ column_name: string }>(
      `select column_name from information_schema.columns where table_name = 'ai_runs' order by column_name`
    )
    expect(colunas.rows.map((c) => c.column_name)).toEqual([
      'agente', 'chamadas', 'criado_em', 'detalhe', 'hash_entrada', 'id', 'latencia_ms', 'modelo',
      'nota_media', 'origem', 'restaurante_id', 'semana_iso', 'status', 'tokens_entrada', 'tokens_saida',
      'versao_prompt',
    ])
  })

  it('guarda o hash da entrada e os tokens, e aceita origem cadastro', async () => {
    await gravarExecucoes(db, [escritor], { origem: 'cadastro' })
    const r = await db.query<{ hash_entrada: string; tokens_entrada: number; tokens_saida: number }>(
      `select hash_entrada, tokens_entrada, tokens_saida from ai_runs where origem = 'cadastro'`
    )
    expect(r.rows[0]).toEqual({ hash_entrada: 'abc123', tokens_entrada: 4100, tokens_saida: 900 })
  })

  it('recusa token negativo', async () => {
    await expect(gravarExecucoes(db, [{ ...escritor, tokensSaida: -1 }], { origem: 'avaliacao' })).rejects.toThrow()
  })

  it('recusa status fora da lista e semana fora do formato', async () => {
    await expect(gravarExecucoes(db, [{ ...escritor, status: 'ok' as never }], { origem: 'avaliacao' })).rejects.toThrow()
    await expect(gravarExecucoes(db, [escritor], { origem: 'avaliacao', semanaIso: '2026-49' })).rejects.toThrow()
  })

  it('resume por agente, modelo, prompt e status', async () => {
    await gravarExecucoes(db, [{ ...escritor, status: 'fallback', modelo: null, chamadas: 0 }], { origem: 'avaliacao' })
    const resumo = await resumirExecucoes(db)
    expect(resumo).toContainEqual(expect.objectContaining({ agente: 'juiz', modelo: 'modelo-b', execucoes: 1, notaMedia: 8.6 }))
    expect(resumo).toContainEqual(expect.objectContaining({ agente: 'escritor', modelo: null, status: 'fallback' }))
  })

  it('o detalhe guardado não leva o corpo do erro da API, nem trecho do modelo, nem a correção do juiz', async () => {
    const bruto = [
      'diagnóstico ou resposta (modelo): http 429: a API respondeu 429: {"error":{"message":"Quota exceeded for project 123"}}',
      'diagnóstico ou resposta (revisor): diagnóstico: promessa ("vai lotar o salão do Bar do Fulano")',
      'diagnóstico ou resposta (juiz): média 6.2, piso 4: troque "lotar" por "trazer" | encurte a frase',
    ].join(' · ')
    const limpo = detalheParaGuardar(bruto)!
    expect(limpo).toContain('a API respondeu 429')
    expect(limpo).toContain('média 6.2, piso 4')
    expect(limpo).toContain('promessa')
    for (const proibido of ['Quota', 'project', 'Bar do Fulano', 'lotar', 'encurte']) expect(limpo).not.toContain(proibido)

    await gravarExecucoes(db, [{ ...escritor, detalhe: bruto }], { origem: 'avaliacao', semanaIso: SEMANA_DO_SEED })
    const r = await db.query<{ detalhe: string }>(`select detalhe from ai_runs where detalhe like '%piso 4%'`)
    expect(r.rows).toEqual([{ detalhe: limpo }])
  })

  it('o resumo do juiz em JSON fica como está', () => {
    const json = JSON.stringify({ decisao: 'revisar', notas: { clareza: 7 }, falhas_graves: ['promessa'] })
    expect(detalheParaGuardar(json)).toBe(json)
    expect(detalheParaGuardar(null)).toBeNull()
  })
})
