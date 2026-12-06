// tests/privacidade/guarda-escrita.test.ts — as escritas do link público têm limite
//
// O link grava no banco sem login: decisão, avaliação, "recomeçar
// demonstração" e cadastro de casa. Este arquivo prende o guarda dessas
// escritas: cada tipo com a sua cota por visitante e no dia, no mesmo contador
// (`uso_api`) do limite de recomendações, guardando só hash.
//
// O banco é o PGlite com a migration real e o seed das três casas; a escrita
// barrada é a decisão de verdade (`decidirAcao`), para provar que nada grava.
// Sem rede.

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'

import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { preCalcular } from '../../scripts/pre-calcular'
import * as schema from '../../lib/db/schema'
import { casaPorSlug, lerAcoesDaSemana } from '../../lib/db/leitura'
import { decidirAcao } from '../../lib/db/decisao'
import { ErroLimite, lerUso, registrarChamada } from '../../lib/privacidade/limite-uso'
import {
  LIMITES_DE_ESCRITA,
  protegerEscrita,
  type OrigemDaEscrita,
  type TipoDeEscrita
} from '../../lib/privacidade/guarda-escrita'
import { fraseDaBarreira } from '../../lib/privacidade/frase-da-barreira'
import { diaEmBrasilia, ipDosCabecalhos } from '../../lib/privacidade/origem-do-pedido'
import { HOJE } from '../agente/semana-de-exemplo'

const SAL = 'sal-de-teste-nao-usado-em-producao'
const DIA = '2026-12-05'

let pg: PGlite
let db: ReturnType<typeof drizzle<typeof schema>>
let cantina: string

const origem = (ip: string, extra: Partial<OrigemDaEscrita> = {}): OrigemDaEscrita => ({
  ip,
  sal: SAL,
  dia: DIA,
  ...extra
})

const semAviso = () => {}

/** Gasta a cota inteira do visitante no tipo, e confere que todas passaram. */
async function gastar(tipo: TipoDeEscrita, ip: string, vezes: number) {
  for (let i = 0; i < vezes; i++) {
    const r = await protegerEscrita(db, tipo, origem(ip), async () => 'ok', semAviso)
    expect(r.liberada, `${tipo} ${ip} chamada ${i + 1}`).toBe(true)
  }
}

beforeAll(async () => {
  pg = new PGlite()
  await aplicarMigrations(pg)
  await semearCasas(pg)
  await preCalcular(pg, { hoje: HOJE })
  db = drizzle(pg, { schema })
  const casa = await casaPorSlug(pg, 'cantina-do-bairro')
  if (!casa) throw new Error('casa não semeada')
  cantina = casa.id
})

afterAll(async () => {
  await pg.close()
})

beforeEach(async () => {
  await db.delete(schema.usoApi)
})

describe('os limites de cada escrita', () => {
  it('existem para os quatro tipos, e o visitante sempre tem menos que o dia', () => {
    expect(Object.keys(LIMITES_DE_ESCRITA).sort()).toEqual(['avaliacao', 'cadastro', 'decisao', 'recomecar'])
    for (const t of Object.values(LIMITES_DE_ESCRITA)) {
      expect(t.porIp).toBeGreaterThan(0)
      expect(t.porIp).toBeLessThan(t.global)
    }
  })

  it('recomeçar e cadastrar são os mais apertados: um zera a demonstração, o outro cria casa', () => {
    expect(LIMITES_DE_ESCRITA.recomecar.global).toBeLessThan(LIMITES_DE_ESCRITA.decisao.global)
    expect(LIMITES_DE_ESCRITA.cadastro.global).toBeLessThan(LIMITES_DE_ESCRITA.decisao.global)
  })
})

describe('protegerEscrita: passa até o limite e barra depois', () => {
  for (const tipo of ['decisao', 'avaliacao', 'recomecar', 'cadastro'] as const) {
    it(`${tipo}: ${LIMITES_DE_ESCRITA[tipo].porIp} passam, a seguinte é barrada`, async () => {
      await gastar(tipo, '203.0.113.7', LIMITES_DE_ESCRITA[tipo].porIp)
      const escrever = vi.fn(async () => 'ok')
      const r = await protegerEscrita(db, tipo, origem('203.0.113.7'), escrever, semAviso)
      expect(r).toEqual({ liberada: false, motivo: 'muitas_tentativas' })
      expect(escrever).not.toHaveBeenCalled()
    })
  }

  it('a escrita liberada devolve o que a escrita devolveu', async () => {
    const r = await protegerEscrita(db, 'decisao', origem('203.0.113.7'), async () => 42, semAviso)
    expect(r).toEqual({ liberada: true, resultado: 42 })
  })

  it('outro visitante continua passando depois que um bateu a cota', async () => {
    await gastar('recomecar', '203.0.113.7', LIMITES_DE_ESCRITA.recomecar.porIp)
    const r = await protegerEscrita(db, 'recomecar', origem('198.51.100.9'), async () => 'ok', semAviso)
    expect(r.liberada).toBe(true)
  })

  it('cada tipo conta à parte: quem gastou o recomeçar ainda decide e cadastra', async () => {
    await gastar('recomecar', '203.0.113.7', LIMITES_DE_ESCRITA.recomecar.porIp)
    expect((await protegerEscrita(db, 'decisao', origem('203.0.113.7'), async () => 1, semAviso)).liberada).toBe(true)
    expect((await protegerEscrita(db, 'cadastro', origem('203.0.113.7'), async () => 1, semAviso)).liberada).toBe(true)
  })
})

describe('o teto do dia barra mesmo com visitante novo', () => {
  it('cadastro: depois das casas do dia, um visitante que nunca criou casa é barrado', async () => {
    const { porIp, global } = LIMITES_DE_ESCRITA.cadastro
    let criadas = 0
    for (let v = 0; criadas < global; v++) {
      const vezes = Math.min(porIp, global - criadas)
      await gastar('cadastro', `10.0.${Math.floor(v / 250)}.${v % 250}`, vezes)
      criadas += vezes
    }
    const escrever = vi.fn(async () => 'casa')
    const r = await protegerEscrita(db, 'cadastro', origem('192.0.2.200'), escrever, semAviso)
    expect(r).toEqual({ liberada: false, motivo: 'muitas_tentativas' })
    expect(escrever).not.toHaveBeenCalled()
  })

  it('recomeçar: o teto do dia vale para todo mundo', async () => {
    const { porIp, global } = LIMITES_DE_ESCRITA.recomecar
    let feitos = 0
    for (let v = 0; feitos < global; v++) {
      const vezes = Math.min(porIp, global - feitos)
      await gastar('recomecar', `10.1.0.${v}`, vezes)
      feitos += vezes
    }
    const r = await protegerEscrita(db, 'recomecar', origem('192.0.2.201'), async () => 'ok', semAviso)
    expect(r).toEqual({ liberada: false, motivo: 'muitas_tentativas' })
  })

  it('o dia seguinte começa do zero', async () => {
    await gastar('recomecar', '203.0.113.7', LIMITES_DE_ESCRITA.recomecar.porIp)
    const r = await protegerEscrita(
      db,
      'recomecar',
      origem('203.0.113.7', { dia: '2026-12-06' }),
      async () => 'ok',
      semAviso
    )
    expect(r.liberada).toBe(true)
  })
})

describe('a tentativa barrada não conta', () => {
  it('bater na porta de novo não mexe no contador do visitante nem no do dia', async () => {
    const { porIp } = LIMITES_DE_ESCRITA.avaliacao
    await gastar('avaliacao', '203.0.113.7', porIp)
    for (let i = 0; i < 5; i++) {
      await protegerEscrita(db, 'avaliacao', origem('203.0.113.7'), async () => 'ok', semAviso)
    }
    const uso = await lerUso(db, { ip: '203.0.113.7', sal: SAL, dia: DIA, escopo: 'avaliacao' })
    expect(uso).toEqual({ chamadasDoIp: porIp, chamadasGlobais: porIp })
  })
})

describe('nenhum IP em claro no banco', () => {
  it('as linhas de uso guardam hash ou a sentinela do dia, nunca o endereço', async () => {
    const ips = ['203.0.113.7', '198.51.100.9', '2001:db8::1']
    for (const ip of ips) {
      for (const tipo of ['decisao', 'avaliacao', 'recomecar', 'cadastro'] as const) {
        await protegerEscrita(db, tipo, origem(ip), async () => 'ok', semAviso)
      }
    }
    const linhas = await pg.query<Record<string, unknown>>('select * from uso_api')
    expect(linhas.rows.length).toBeGreaterThan(0)
    const texto = JSON.stringify(linhas.rows)
    for (const ip of ips) expect(texto).not.toContain(ip)
    for (const l of linhas.rows) {
      const h = String(l.ip_hash)
      const ehHash = /^[0-9a-f]{64}$/.test(h)
      const ehSentinela = h.startsWith(`${schema.IP_HASH_GLOBAL}:`)
      expect(ehHash || ehSentinela, h).toBe(true)
    }
  })

  it('o mesmo visitante tem um hash diferente em cada tipo de escrita', async () => {
    await protegerEscrita(db, 'decisao', origem('203.0.113.7'), async () => 'ok', semAviso)
    await protegerEscrita(db, 'cadastro', origem('203.0.113.7'), async () => 'ok', semAviso)
    const r = await pg.query<{ ip_hash: string }>(
      `select ip_hash from uso_api where ip_hash not like 'GLOBAL:%'`
    )
    expect(new Set(r.rows.map((l) => l.ip_hash)).size).toBe(2)
  })
})

describe('a escrita barrada não grava nada', () => {
  it('a decisão barrada deixa a ação pendente', async () => {
    const ordem = 3
    const antes = (await lerAcoesDaSemana(pg, cantina, SEMANA_DO_SEED)).find((a) => a.ordem === ordem)
    expect(antes?.decisao).toBe('pendente')

    await gastar('decisao', '203.0.113.7', LIMITES_DE_ESCRITA.decisao.porIp)
    const r = await protegerEscrita(
      db,
      'decisao',
      origem('203.0.113.7'),
      () => decidirAcao(pg, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem, decisao: 'recusada' }),
      semAviso
    )
    expect(r).toEqual({ liberada: false, motivo: 'muitas_tentativas' })

    const depois = (await lerAcoesDaSemana(pg, cantina, SEMANA_DO_SEED)).find((a) => a.ordem === ordem)
    expect(depois?.decisao).toBe('pendente')
  })

  it('a decisão liberada grava de verdade', async () => {
    const r = await protegerEscrita(
      db,
      'decisao',
      origem('203.0.113.7'),
      () => decidirAcao(pg, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 3, decisao: 'aprovada' }),
      semAviso
    )
    expect(r.liberada && r.resultado.gravou).toBe(true)
    const depois = (await lerAcoesDaSemana(pg, cantina, SEMANA_DO_SEED)).find((a) => a.ordem === 3)
    expect(depois?.decisao).toBe('aprovada')
  })
})

describe('sem sal ou sem origem, a porta fecha e o log avisa', () => {
  it.each([
    ['sal ausente', { sal: undefined }],
    ['sal em branco', { sal: '  ' }],
    ['endereço ausente', { ip: null }],
    ['endereço vazio', { ip: '' }]
  ] as const)('%s: barra, não escreve, não conta, e avisa', async (_, extra) => {
    const escrever = vi.fn(async () => 'ok')
    const avisos: string[] = []
    const r = await protegerEscrita(
      db,
      'cadastro',
      { ...origem('203.0.113.7'), ...extra },
      escrever,
      (m) => avisos.push(m)
    )
    expect(r).toEqual({ liberada: false, motivo: 'fora_do_ar' })
    expect(escrever).not.toHaveBeenCalled()
    expect(avisos).toHaveLength(1)
    expect(avisos[0]).toMatch(/cadastro barrada/)
    expect(avisos[0]).not.toContain('203.0.113.7')
    expect((await pg.query('select * from uso_api')).rows).toHaveLength(0)
  })

  it('o contador que falha também fecha a porta', async () => {
    const quebrado = {
      select: () => {
        throw new Error('banco fora')
      }
    } as unknown as typeof db
    const escrever = vi.fn(async () => 'ok')
    const r = await protegerEscrita(quebrado, 'decisao', origem('203.0.113.7'), escrever, semAviso)
    expect(r).toEqual({ liberada: false, motivo: 'fora_do_ar' })
    expect(escrever).not.toHaveBeenCalled()
  })
})

describe('o escopo do contador', () => {
  it('sem escopo, o contador das recomendações segue com a sentinela de sempre', async () => {
    await registrarChamada(db, { ip: '203.0.113.7', sal: SAL, dia: DIA })
    const r = await pg.query<{ ip_hash: string }>(`select ip_hash from uso_api where ip_hash like 'GLOBAL%'`)
    expect(r.rows.map((l) => l.ip_hash)).toEqual([schema.IP_HASH_GLOBAL])
  })

  it('escopo fora do formato é erro, não contador novo', async () => {
    await expect(registrarChamada(db, { ip: '203.0.113.7', sal: SAL, dia: DIA, escopo: 'Decisão!' })).rejects.toThrow(
      ErroLimite
    )
    await expect(registrarChamada(db, { ip: '203.0.113.7', sal: SAL, dia: DIA, escopo: '' })).rejects.toThrow(
      ErroLimite
    )
  })
})

describe('a frase da tela', () => {
  it('é curta, calma e sem jargão', () => {
    expect(fraseDaBarreira('muitas_tentativas')).toBe('Muitas tentativas agora. Tente de novo mais tarde.')
    expect(fraseDaBarreira('fora_do_ar')).toBe('Não deu para salvar agora. Tente de novo mais tarde.')
    for (const m of ['muitas_tentativas', 'fora_do_ar'] as const) {
      expect(fraseDaBarreira(m)).not.toMatch(/limite|IP|erro|motor|ficha|spec|banco/i)
    }
  })
})

describe('a origem do pedido', () => {
  it('prefere x-real-ip, e senão o primeiro do x-forwarded-for', () => {
    expect(ipDosCabecalhos(new Headers({ 'x-real-ip': '203.0.113.7', 'x-forwarded-for': '1.1.1.1' }))).toBe(
      '203.0.113.7'
    )
    expect(ipDosCabecalhos(new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' }))).toBe('203.0.113.7')
    expect(ipDosCabecalhos(new Headers())).toBeNull()
    expect(ipDosCabecalhos(new Headers({ 'x-forwarded-for': ' , ' }))).toBeNull()
  })

  it('o dia vira à meia-noite de Brasília', () => {
    // 02:30 em Londres ainda é 23:30 do dia anterior em Brasília.
    expect(diaEmBrasilia(new Date('2026-12-06T02:30:00Z'))).toBe('2026-12-05')
    expect(diaEmBrasilia(new Date('2026-12-06T03:30:00Z'))).toBe('2026-12-06')
  })
})
