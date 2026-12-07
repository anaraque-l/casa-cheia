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
  it('limpa espaços e arredonda', () => {
    expect(conferirCadastro({ nome: '  Bar   do Zé ', ticket: 45.678, margemPct: 32.4 })).toEqual({
      nome: 'Bar do Zé',
      ticket: 45.68,
      margemPct: 32,
    })
  })

  it.each([
    [{ nome: 'A', ticket: 50, margemPct: 30 }],
    [{ nome: 'Bar 21 98765-4321', ticket: 50, margemPct: 30 }],
    [{ nome: 'contato@bar.com', ticket: 50, margemPct: 30 }],
    [{ nome: 'Bar', ticket: 0, margemPct: 30 }],
    [{ nome: 'Bar', ticket: 50, margemPct: 0 }],
    [{ nome: 'Bar', ticket: 50, margemPct: 101 }],
    [{ nome: 'Bar', ticket: Number.NaN, margemPct: 30 }],
  ])('recusa %j', (d) => {
    expect(() => conferirCadastro(d)).toThrow(ErroDeCadastro)
  })
})

describe('cadastrarCasa', () => {
  it('cria a casa com permissão, ticket e margem, e grava a primeira semana', async () => {
    const slug = await cadastrarCasa(db, { nome: 'Bar da Esquina', ticket: 55, margemPct: 28 }, SEMANA, HOJE)
    expect(slug.startsWith(PREFIXO_DA_CASA_CRIADA)).toBe(true)

    const casa = (await casaPorSlug(db, slug))!
    expect(casa.nome).toBe('Bar da Esquina')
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
        const casa = (await listarCasas(db)).find((c) => c.nome === 'Casa da IA')!
        const { entrada } = montarSemana(await lerDadosDaCasa(db, casa, SEMANA), HOJE)
        return respostaBoa(entrada)
      },
    }
    const slug = await cadastrarCasa(db, { nome: 'Casa da IA', ticket: 45, margemPct: 30 }, SEMANA, HOJE, cliente)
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
    const slug = await cadastrarCasa(db, { nome: 'Casa Sem Resposta', ticket: 45, margemPct: 30 }, SEMANA, HOJE, cliente)
    const casa = (await casaPorSlug(db, slug))!
    const acoes = await db.query<{ fonte_texto: string }>(`select fonte_texto from acao where restaurante_id = $1`, [casa.id])
    expect(acoes.rows.length).toBeGreaterThan(0)
    expect(acoes.rows.every((a) => a.fonte_texto === 'reserva')).toBe(true)
  })

  it('sem cliente, a casa nova não chama o modelo, e a execução fica em ai_runs com origem cadastro', async () => {
    const slug = await cadastrarCasa(db, { nome: 'Lanchonete do Teste', ticket: 30, margemPct: 25 }, SEMANA, HOJE)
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
    const slug = await cadastrarCasa(db, { nome: 'Bar do Selo', ticket: 40, margemPct: 30 }, SEMANA, HOJE)
    const r = await db.query<{ total_selos: number; selos_boas_vindas: number }>(
      `select b.total_selos, b.selos_boas_vindas from beneficio b
         join restaurante r on r.id = b.restaurante_id
        where r.id_portal = $1 and b.tipo = 'cartela'`,
      ['portal-' + slug]
    )
    expect(r.rows).toEqual([{ total_selos: 6, selos_boas_vindas: 0 }])
  })

  it('não grava nada quando o nome traz dado pessoal', async () => {
    const antes = (await listarCasas(db)).length
    await expect(
      cadastrarCasa(db, { nome: 'Bar 123.456.789-09', ticket: 50, margemPct: 30 }, SEMANA, HOJE)
    ).rejects.toThrow(ErroDeCadastro)
    expect((await listarCasas(db)).length).toBe(antes)
  })

  it('apagarCasaCriada ("Apagar meus dados") leva só a casa pedida, e nunca uma de exemplo', async () => {
    const minha = await cadastrarCasa(db, { nome: 'Minha Casa', ticket: 60, margemPct: 30 }, SEMANA, HOJE)
    const outra = await cadastrarCasa(db, { nome: 'Outra Pessoa', ticket: 60, margemPct: 30 }, SEMANA, HOJE)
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
    await cadastrarCasa(db, { nome: 'Outra Casa', ticket: 80, margemPct: 35 }, SEMANA, HOJE)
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
