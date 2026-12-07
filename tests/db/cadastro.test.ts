// tests/db/cadastro.test.ts — a casa que a banca cria na tela de entrada
//
// Roda no PGlite, sem rede: a casa nasce com permissão e cartela, a primeira
// semana sai no reserva, e o "recomeçar" apaga só o que foi criado.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas } from '../../scripts/seed'
import { casaPorSlug, listarCasas } from '../../lib/db/leitura'
import {
  apagarCasaCriada,
  apagarCasasCriadas,
  apagarCasasVencidas,
  nomeDaCasaCriada,
  cadastrarCasa,
  conferirCadastro,
  ErroDeCadastro,
  PREFIXO_DA_CASA_CRIADA,
} from '../../lib/db/cadastro'
import { inicioDoEditor, semanaParaTela } from '../../lib/db/telas'
import { lerDadosDaCasa, montarSemana } from '../../lib/agente/semana-da-casa'
import { ErroDoModelo } from '../../lib/agente/cliente'
import { clienteFalso, MODELO_DE_TESTE, respostaBoa } from '../agente/clientes-falsos'

const SEMANA = '2026-W49'
const HOJE = '2026-12-06'
let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
}, 60_000)

afterAll(async () => {
  await db.close()
})

describe('conferirCadastro', () => {
  it('arredonda o ticket e a margem', () => {
    expect(conferirCadastro({ ticket: 45.678, margemPct: 32.4 })).toEqual({
      ticket: 45.68,
      margemPct: 32,
    })
  })

  it.each([
    [{ ticket: 0, margemPct: 30 }],
    [{ ticket: 50, margemPct: 0 }],
    [{ ticket: 50, margemPct: 101 }],
    [{ ticket: Number.NaN, margemPct: 30 }],
  ])('recusa %j', (d) => {
    expect(() => conferirCadastro(d)).toThrow(ErroDeCadastro)
  })
})

describe('cadastrarCasa', () => {
  it('cria a casa com permissão, ticket e margem, e grava a primeira semana', async () => {
    const slug = await cadastrarCasa(db, { ticket: 55, margemPct: 28 }, SEMANA, HOJE)
    expect(slug.startsWith(PREFIXO_DA_CASA_CRIADA)).toBe(true)

    const casa = (await casaPorSlug(db, slug))!
    expect(casa.nome).toBe(nomeDaCasaCriada(slug))
    expect(casa.nome).toMatch(/^Sua casa [0-9A-F]{4}$/)
    expect(casa.permissaoAtiva).toBe(true)
    expect(inicioDoEditor(casa)).toEqual({ ticket: 55, margemPct: 28 })

    const semana = await semanaParaTela(db, casa, SEMANA)
    expect(semana.cartoes.length).toBeGreaterThan(0)
    expect(semana.aindaNaoSei.length).toBeGreaterThan(0)
  })

  it('com o modelo, a primeira semana da casa nova sai escrita por ele e fica em ai_runs', async () => {
    // O cliente falso monta a resposta da própria entrada da casa, lida do banco
    // no meio do cadastro: é o que o modelo de verdade recebe.
    const cliente = {
      modelo: MODELO_DE_TESTE,
      async responder() {
        const casa = (await listarCasas(db)).find((c) => c.slug.startsWith(PREFIXO_DA_CASA_CRIADA))!
        const { entrada } = montarSemana(await lerDadosDaCasa(db, casa, SEMANA), HOJE)
        return respostaBoa(entrada)
      },
    }
    const slug = await cadastrarCasa(db, { ticket: 45, margemPct: 30 }, SEMANA, HOJE, cliente)
    const casa = (await casaPorSlug(db, slug))!
    const acoes = await db.query<{ titulo: string; fonte_texto: string; modelo: string | null }>(
      `select titulo, fonte_texto, modelo from acao where restaurante_id = $1 order by ordem`,
      [casa.id]
    )
    expect(acoes.rows.length).toBeGreaterThan(0)
    for (const a of acoes.rows) {
      expect(a.titulo).toMatch(/^Escrito pelo modelo/)
      expect(a.fonte_texto).toBe('modelo')
      expect(a.modelo).toBe(MODELO_DE_TESTE)
    }
    const runs = await db.query<{ modelo: string | null; status: string; chamadas: number }>(
      `select modelo, status, chamadas from ai_runs where origem = 'cadastro' and restaurante_id = $1`,
      [casa.id]
    )
    expect(runs.rows).toEqual([{ modelo: MODELO_DE_TESTE, status: 'sucesso', chamadas: 1 }])
  })

  it('se o modelo falha, a casa nova nasce com o reserva, sem erro na tela', async () => {
    const cliente = clienteFalso([new ErroDoModelo('tempo', 'demorou'), new ErroDoModelo('tempo', 'demorou')])
    const slug = await cadastrarCasa(db, { ticket: 45, margemPct: 30 }, SEMANA, HOJE, cliente)
    const casa = (await casaPorSlug(db, slug))!
    const acoes = await db.query<{ fonte_texto: string }>(`select fonte_texto from acao where restaurante_id = $1`, [casa.id])
    expect(acoes.rows.length).toBeGreaterThan(0)
    expect(acoes.rows.every((a) => a.fonte_texto === 'reserva')).toBe(true)
  })

  it('sem cliente, a casa nova não chama o modelo, e a execução fica em ai_runs com origem cadastro', async () => {
    const slug = await cadastrarCasa(db, { ticket: 30, margemPct: 25 }, SEMANA, HOJE)
    const casa = (await casaPorSlug(db, slug))!
    const r = await db.query<{ agente: string; modelo: string | null; status: string; chamadas: number; hash_entrada: string | null }>(
      `select agente, modelo, status, chamadas, hash_entrada from ai_runs where origem = 'cadastro' and restaurante_id = $1`,
      [casa.id]
    )
    expect(r.rows).toEqual([
      { agente: 'escritor', modelo: null, status: 'fallback', chamadas: 0, hash_entrada: expect.stringMatching(/^[0-9a-f]{16,}$/) },
    ])
  })

  it('a cartela nasce com 6 selos, o padrão do Comer Fora, como as casas de exemplo', async () => {
    const slug = await cadastrarCasa(db, { ticket: 40, margemPct: 30 }, SEMANA, HOJE)
    const r = await db.query<{ total_selos: number; selos_boas_vindas: number }>(
      `select b.total_selos, b.selos_boas_vindas from beneficio b
         join restaurante r on r.id = b.restaurante_id
        where r.id_portal = $1 and b.tipo = 'cartela'`,
      ['portal-' + slug]
    )
    expect(r.rows).toEqual([{ total_selos: 6, selos_boas_vindas: 0 }])
  })

  it('não pede nem guarda o nome: o cadastro nem tem esse campo, e o banco não leva texto digitado', async () => {
    // Um nome de pessoa passado por fora do tipo não chega ao banco.
    const slug = await cadastrarCasa(
      db,
      { nome: 'Maria da Silva', ticket: 50, margemPct: 30 } as never,
      SEMANA,
      HOJE
    )
    const r = await db.query<{ nome: string }>(`select nome from restaurante where id_portal = $1`, ['portal-' + slug])
    expect(r.rows[0].nome).toBe(nomeDaCasaCriada(slug))
    expect(JSON.stringify((await db.query(`select * from restaurante where id_portal = $1`, ['portal-' + slug])).rows)).not.toContain('Maria')
    await apagarCasaCriada(db, slug)
  })

  it('apagar a casa leva também as execuções de IA dela, e deixa as das outras', async () => {
    const minha = await cadastrarCasa(db, { ticket: 60, margemPct: 30 }, SEMANA, HOJE)
    const outra = await cadastrarCasa(db, { ticket: 60, margemPct: 30 }, SEMANA, HOJE)
    const ids = async (slug: string) =>
      (await db.query<{ id: string }>(`select id from restaurante where id_portal = $1`, ['portal-' + slug])).rows[0].id
    const idMinha = await ids(minha)
    const idOutra = await ids(outra)
    for (const id of [idMinha, idOutra]) {
      await db.query(
        `insert into ai_runs (agente, modelo, versao_prompt, latencia_ms, status, origem, restaurante_id, chamadas)
         values ('escritor', null, 'v', 1, 'fallback', 'cadastro', $1, 0)`,
        [id]
      )
    }
    const contar = async (id: string) =>
      (await db.query<{ n: number }>(`select count(*)::int as n from ai_runs where restaurante_id = $1`, [id])).rows[0].n
    expect(await apagarCasaCriada(db, minha)).toBe(true)
    expect(await contar(idMinha)).toBe(0)
    expect(await contar(idOutra)).toBeGreaterThan(0)
    expect(await apagarCasasCriadas(db)).toBeGreaterThan(0)
    expect(await contar(idOutra)).toBe(0)
  })

  it('apagarCasasVencidas leva só a casa com mais de 7 dias, com o rastro de IA', async () => {
    const velha = await cadastrarCasa(db, { ticket: 60, margemPct: 30 }, SEMANA, HOJE)
    const nova = await cadastrarCasa(db, { ticket: 60, margemPct: 30 }, SEMANA, HOJE)
    const exemplos = (await listarCasas(db)).filter((c) => !c.slug.startsWith(PREFIXO_DA_CASA_CRIADA)).length
    await db.query(
      `update restaurante set criado_em = now() - interval '8 days' where id_portal = $1`,
      ['portal-' + velha]
    )
    await db.query(
      `update restaurante set criado_em = now() - interval '6 days' where id_portal = $1`,
      ['portal-' + nova]
    )
    expect(await apagarCasasVencidas(db)).toBe(1)
    expect(await casaPorSlug(db, velha)).toBeNull()
    expect(await casaPorSlug(db, nova)).not.toBeNull()
    expect((await listarCasas(db)).filter((c) => !c.slug.startsWith(PREFIXO_DA_CASA_CRIADA)).length).toBe(exemplos)
    const orfas = await db.query<{ n: number }>(
      `select count(*)::int as n from ai_runs where origem = 'cadastro' and restaurante_id is null`
    )
    expect(orfas.rows[0].n).toBe(0)
    await apagarCasaCriada(db, nova)
  })

  it('apagarCasaCriada ("Apagar meus dados") leva só a casa pedida, e nunca uma de exemplo', async () => {
    const minha = await cadastrarCasa(db, { ticket: 60, margemPct: 30 }, SEMANA, HOJE)
    const outra = await cadastrarCasa(db, { ticket: 60, margemPct: 30 }, SEMANA, HOJE)
    expect(await apagarCasaCriada(db, 'cantina-do-bairro')).toBe(false)
    expect(await casaPorSlug(db, 'cantina-do-bairro')).not.toBeNull()
    expect(await apagarCasaCriada(db, minha)).toBe(true)
    expect(await casaPorSlug(db, minha)).toBeNull()
    expect(await casaPorSlug(db, outra)).not.toBeNull()
    expect(await apagarCasaCriada(db, minha)).toBe(false)
    await apagarCasaCriada(db, outra)
  })

  it('apagarCasasCriadas leva as casas novas e deixa as de exemplo', async () => {
    const exemplos = (await listarCasas(db))
      .map((c) => c.slug)
      .filter((s) => !s.startsWith(PREFIXO_DA_CASA_CRIADA))
      .sort()
    await cadastrarCasa(db, { ticket: 80, margemPct: 35 }, SEMANA, HOJE)
    await cadastrarCasa(db, { ticket: 80, margemPct: 35 }, SEMANA, HOJE)
    const criadas = (await listarCasas(db)).filter((c) => c.slug.startsWith(PREFIXO_DA_CASA_CRIADA))
    expect(criadas.length).toBeGreaterThanOrEqual(2)
    expect(await apagarCasasCriadas(db)).toBe(criadas.length)
    const slugs = (await listarCasas(db)).map((c) => c.slug).sort()
    expect(slugs).toEqual(exemplos)
    expect(exemplos.length).toBeGreaterThanOrEqual(3)
    const acoes = await db.query<{ n: number }>(
      `select count(*)::int as n from acao a join restaurante r on r.id = a.restaurante_id
        where r.id_portal like 'portal-nova-%'`
    )
    expect(acoes.rows[0].n).toBe(0)
  })
})
