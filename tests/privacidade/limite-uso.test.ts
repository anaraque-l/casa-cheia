// tests/privacidade/limite-uso.test.ts — F4: o teto diário global, e o limite por IP
//
// A lacuna F4 da auditoria dizia: `uso_api` só conta por IP, e o teto **global**
// não mora em lugar nenhum. A sentinela `IP_HASH_GLOBAL` já existia no schema;
// faltava quem a use. Este arquivo prende as duas contagens e a barreira extra
// da §8.2: o que é guardado é hash, nunca o IP.
//
// O banco é o PGlite com a migration real, lido pelo Drizzle.

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'

import { aplicarMigrations } from '../../scripts/seed'
import * as schema from '../../lib/db/schema'
import {
  ErroLimite,
  TETO_DIARIO_GLOBAL,
  TETO_DIARIO_POR_IP,
  hashDeIp,
  lerUso,
  registrarChamada
} from '../../lib/privacidade/limite-uso'

const SAL = 'sal-de-teste-nao-usado-em-producao'
const DIA = '2026-12-05'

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

beforeEach(async () => {
  await db.delete(schema.usoApi)
})

describe('hashDeIp: guarda hash, nunca o IP (§8.2, barreira extra)', () => {
  it('o mesmo IP com o mesmo sal dá sempre o mesmo hash', () => {
    expect(hashDeIp('203.0.113.7', SAL)).toBe(hashDeIp('203.0.113.7', SAL))
  })

  it('o mesmo IP com outro sal dá outro hash', () => {
    expect(hashDeIp('203.0.113.7', SAL)).not.toBe(hashDeIp('203.0.113.7', 'outro-sal'))
  })

  it('o hash não contém o IP em lugar nenhum', () => {
    const h = hashDeIp('203.0.113.7', SAL)
    expect(h).not.toContain('203')
    expect(h).not.toContain('113')
  })

  it('é hexadecimal minúsculo de 64 caracteres, e por isso nunca colide com a sentinela global', () => {
    const h = hashDeIp('203.0.113.7', SAL)
    expect(h).toMatch(/^[0-9a-f]{64}$/)
    expect(h).not.toBe(schema.IP_HASH_GLOBAL)
  })

  it('sal vazio é erro de configuração, não hash fraco', () => {
    expect(() => hashDeIp('203.0.113.7', '')).toThrow(ErroLimite)
    expect(() => hashDeIp('203.0.113.7', '   ')).toThrow(ErroLimite)
  })

  it('IP vazio é erro: contar chamada sem origem esconderia o robô', () => {
    expect(() => hashDeIp('', SAL)).toThrow(ErroLimite)
  })
})

describe('os tetos vêm da §5.2 da stack, e são constantes', () => {
  it('são 10 por IP e 150 no dia', () => {
    expect(TETO_DIARIO_POR_IP).toBe(10)
    expect(TETO_DIARIO_GLOBAL).toBe(150)
  })
})

describe('registrarChamada', () => {
  it('a primeira chamada passa, e conta uma de cada lado', async () => {
    const r = await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL })
    expect(r.permitida).toBe(true)
    expect(r.motivo).toBe('ok')
    expect(r.chamadasDoIp).toBe(1)
    expect(r.chamadasGlobais).toBe(1)
  })

  it('o IP gasta a sua cota e é barrado na seguinte', async () => {
    const tetos = { porIp: 3, global: 100 }
    for (let i = 0; i < 3; i++) {
      const r = await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
      expect(r.permitida).toBe(true)
    }
    const barrada = await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    expect(barrada.permitida).toBe(false)
    expect(barrada.motivo).toBe('teto_do_ip')
  })

  it('a chamada barrada não conta: o contador não anda', async () => {
    const tetos = { porIp: 1, global: 100 }
    await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    const depois = await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    expect(depois.chamadasDoIp).toBe(1)
    expect(depois.chamadasGlobais).toBe(1)
  })

  it('outro IP tem cota própria', async () => {
    const tetos = { porIp: 1, global: 100 }
    await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    const outro = await registrarChamada(db, { ip: '198.51.100.9', dia: DIA, sal: SAL }, tetos)
    expect(outro.permitida).toBe(true)
    expect(outro.chamadasDoIp).toBe(1)
    expect(outro.chamadasGlobais).toBe(2)
  })

  it('o teto global barra IP novo que ainda não gastou nada', async () => {
    const tetos = { porIp: 10, global: 2 }
    await registrarChamada(db, { ip: '203.0.113.1', dia: DIA, sal: SAL }, tetos)
    await registrarChamada(db, { ip: '203.0.113.2', dia: DIA, sal: SAL }, tetos)
    const terceiro = await registrarChamada(db, { ip: '203.0.113.3', dia: DIA, sal: SAL }, tetos)
    expect(terceiro.permitida).toBe(false)
    expect(terceiro.motivo).toBe('teto_global')
  })

  it('o teto do IP é conferido antes do global: o motivo diz qual barreira pegou', async () => {
    const tetos = { porIp: 1, global: 1 }
    await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    const r = await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    expect(r.motivo).toBe('teto_do_ip')
  })

  it('o dia vira e a cota recomeça', async () => {
    const tetos = { porIp: 1, global: 1 }
    await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL }, tetos)
    const amanha = await registrarChamada(
      db,
      { ip: '203.0.113.7', dia: '2026-12-06', sal: SAL },
      tetos
    )
    expect(amanha.permitida).toBe(true)
    expect(amanha.chamadasGlobais).toBe(1)
  })

  it('a linha global mora na sentinela, e não é confundida com um IP', async () => {
    await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL })
    const linhas = await db.select().from(schema.usoApi)
    const hashes = linhas.map((l) => l.ipHash)
    expect(hashes).toContain(schema.IP_HASH_GLOBAL)
    expect(hashes).toHaveLength(2)
    // nenhuma linha guarda o IP
    for (const h of hashes) expect(h).not.toContain('203.0.113.7')
  })
})

describe('o dia dentro do hash: não dá para ligar as visitas da mesma pessoa', () => {
  it('o mesmo IP tem hash diferente em cada dia, e os dias passados são apagados', async () => {
    await registrarChamada(db, { ip: '203.0.113.7', dia: '2026-12-05', sal: SAL, escopo: 'decisao' })
    const ontem = (await db.select().from(schema.usoApi)).filter((l) => l.dia === '2026-12-05')
    const hashDeOntem = ontem.find((l) => !l.ipHash.startsWith('GLOBAL'))!.ipHash

    await registrarChamada(db, { ip: '203.0.113.7', dia: '2026-12-06', sal: SAL, escopo: 'decisao' })
    const linhas = await db.select().from(schema.usoApi)
    // o dia anterior saiu inteiro, com o hash que ligaria as duas visitas
    expect(linhas.every((l) => l.dia === '2026-12-06')).toBe(true)
    const hashDeHoje = linhas.find((l) => !l.ipHash.startsWith('GLOBAL'))!.ipHash
    expect(hashDeHoje).not.toBe(hashDeOntem)
    expect(linhas.map((l) => l.ipHash)).not.toContain(hashDeOntem)
  })

  it('no mesmo dia o IP continua sendo contado como o mesmo visitante', async () => {
    const origem = { ip: '203.0.113.7', dia: DIA, sal: SAL, escopo: 'decisao' }
    await registrarChamada(db, origem)
    const v = await registrarChamada(db, origem)
    expect(v.chamadasDoIp).toBe(2)
  })
})

describe('lerUso: a tela precisa saber quanto sobrou sem gastar uma chamada', () => {
  it('conta sem incrementar', async () => {
    await registrarChamada(db, { ip: '203.0.113.7', dia: DIA, sal: SAL })
    const antes = await lerUso(db, { ip: '203.0.113.7', dia: DIA, sal: SAL })
    const depois = await lerUso(db, { ip: '203.0.113.7', dia: DIA, sal: SAL })
    expect(antes.chamadasDoIp).toBe(1)
    expect(depois.chamadasDoIp).toBe(1)
    expect(depois.chamadasGlobais).toBe(1)
  })

  it('dia sem nenhuma chamada volta zerado, não erro', async () => {
    const r = await lerUso(db, { ip: '203.0.113.7', dia: '2026-01-01', sal: SAL })
    expect(r.chamadasDoIp).toBe(0)
    expect(r.chamadasGlobais).toBe(0)
  })
})
