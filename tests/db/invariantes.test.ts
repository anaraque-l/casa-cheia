// tests/db/invariantes.test.ts — as invariantes da §3.3 da spec, no PGlite
//
// O banco é de verdade: o PGlite roda as migrations do diretório `drizzle/`,
// as mesmas que vão para o Neon. Um `check` que existe só no TypeScript não
// protege nada, e é por isso que estas asserções passam pelo SQL.
//
// Sem rede: o PGlite roda em memória, no processo do teste.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas } from '../../scripts/seed'
import { revogarPermissao } from '../../lib/db/permissao'

let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
})

afterAll(async () => {
  await db.close()
})

/** Um restaurante mínimo, só com o que é obrigatório. Devolve o id. */
async function casaDeTeste(idPortal = 'portal-teste'): Promise<string> {
  const r = await db.query<{ id: string }>(
    `insert into restaurante
       (nome, bairro, cozinha, inicio_comer_fora, dias_beneficio, turnos,
        unidade_contagem, pessoas_por_comanda, origem_fator, id_portal, margem)
     values ('Casa de Teste', 'Centro', 'italiana', '2026-01-01', '[1,2,3]'::jsonb,
             '[]'::jsonb, 'pessoa', 2, 'dono', $1, 0.30)
     returning id`,
    [idPortal]
  )
  return r.rows[0].id
}

describe('§3.3: nenhuma tabela nova tem coluna de cliente', () => {
  it('a varredura de nomes lê o schema inteiro e não acha dado pessoal', async () => {
    const proibidos = [
      'email', 'e_mail', 'telefone', 'celular', 'cpf', 'nome_cliente',
      'cliente_nome', 'endereco', 'ip', 'foto', 'imagem', 'cliente_id'
    ]
    const r = await db.query<{ table_name: string; column_name: string }>(
      `select table_name, column_name from information_schema.columns
        where table_schema = 'public'`
    )
    expect(r.rows.length).toBeGreaterThan(0)
    const achados = r.rows.filter((c) => proibidos.includes(c.column_name))
    expect(achados).toEqual([])
  })

  it('as seis tabelas novas existem', async () => {
    const r = await db.query<{ table_name: string }>(
      `select table_name from information_schema.tables where table_schema = 'public'`
    )
    const nomes = r.rows.map((x) => x.table_name)
    for (const t of [
      'beneficio', 'selos_distribuicao', 'checkin_turno', 'acao',
      'resultado_controle', 'permissao'
    ]) {
      expect(nomes).toContain(t)
    }
  })
})

describe('§3.3: os checks do benefício', () => {
  const inserirBeneficio = async (id: string, campos: Record<string, string | number>) => {
    const base: Record<string, string | number> = {
      restaurante_id: `'${id}'`,
      tipo: `'cupom'`,
      dias_semana: `'[1,2]'::jsonb`,
      periodo: `'jantar'`,
      teto_resgates_semana: 30,
      custo_unitario: 15,
      ativo: 'true',
      ...campos
    }
    const cols = Object.keys(base).join(', ')
    const vals = Object.values(base).join(', ')
    return db.query(`insert into beneficio (${cols}) values (${vals})`)
  }

  it('benefício sem teto não grava (ck_teto)', async () => {
    const id = await casaDeTeste('portal-teto')
    await expect(inserirBeneficio(id, { teto_resgates_semana: 0 })).rejects.toThrow(/ck_teto/)
    await expect(inserirBeneficio(id, {})).resolves.toBeTruthy()
  })

  it('cartela sem total de selos, e não-cartela com total, não gravam (ck_cartela)', async () => {
    const id = await casaDeTeste('portal-cartela')
    await expect(
      inserirBeneficio(id, { tipo: `'cartela'` })
    ).rejects.toThrow(/ck_cartela/)
    await expect(
      inserirBeneficio(id, { total_selos: 6 })
    ).rejects.toThrow(/ck_cartela/)
    await expect(
      inserirBeneficio(id, { tipo: `'cartela'`, total_selos: 8, selos_boas_vindas: 2 })
    ).resolves.toBeTruthy()
  })

  it('boas-vindas nunca completa a cartela (ck_boas_vindas)', async () => {
    const id = await casaDeTeste('portal-boas-vindas')
    await expect(
      inserirBeneficio(id, { tipo: `'cartela'`, total_selos: 6, selos_boas_vindas: 6 })
    ).rejects.toThrow(/ck_boas_vindas/)
  })
})

describe('§3.3: decisão pendente não tem data, decidida tem', () => {
  const inserirAcao = (id: string, decisao: string, decididaEm: string) =>
    db.query(
      `insert into acao (restaurante_id, semana_iso, ordem, frente, autonomia,
                         frase_abertura, fichas_citadas, numeros_citados, numeros,
                         fonte_texto, versao_prompt, decisao, decidida_em)
       values ($1, '2026-W49', 1, 'cartela', 'dono_decide', 'Olá', '[]'::jsonb,
               '[]'::jsonb, '{}'::jsonb, 'reserva', 'v1', $2, ${decididaEm})`,
      [id, decisao]
    )

  it('o ck_decidida barra os dois casos errados', async () => {
    const id = await casaDeTeste('portal-decisao')
    await expect(inserirAcao(id, 'pendente', `now()`)).rejects.toThrow(/ck_decidida/)
    await expect(inserirAcao(id, 'aprovada', `null`)).rejects.toThrow(/ck_decidida/)
    await expect(inserirAcao(id, 'pendente', `null`)).resolves.toBeTruthy()
  })

  it('a ordem da semana é única por casa', async () => {
    const id = await casaDeTeste('portal-ordem')
    await expect(inserirAcao(id, 'pendente', `null`)).resolves.toBeTruthy()
    await expect(inserirAcao(id, 'pendente', `null`)).rejects.toThrow(/un_acao_ordem/)
  })
})

describe('§3.3: grão único nas tabelas de agregado', () => {
  it('selos_distribuicao e checkin_turno recusam o grão repetido', async () => {
    const id = await casaDeTeste('portal-grao')
    const selo = () =>
      db.query(
        `insert into selos_distribuicao (restaurante_id, semana_iso, selos, clientes)
         values ($1, '2026-W49', 3, 22)`,
        [id]
      )
    await expect(selo()).resolves.toBeTruthy()
    await expect(selo()).rejects.toThrow(/un_selos_grao/)

    const checkin = () =>
      db.query(
        `insert into checkin_turno (restaurante_id, semana_iso, dia_semana, periodo, checkins)
         values ($1, '2026-W49', 2, 'jantar', 8)`,
        [id]
      )
    await expect(checkin()).resolves.toBeTruthy()
    await expect(checkin()).rejects.toThrow(/un_checkin_grao/)
  })
})

describe('§3.3: revogar a permissão apaga os dados da casa', () => {
  it('revogarPermissao zera as cinco tabelas daquele restaurante, e só dela', async () => {
    const alvo = await casaDeTeste('portal-revoga')
    const vizinha = await casaDeTeste('portal-vizinha')

    for (const id of [alvo, vizinha]) {
      await db.query(
        `insert into permissao (restaurante_id, escopo_versao) values ($1, 'v1')`,
        [id]
      )
      await db.query(
        `insert into selos_distribuicao (restaurante_id, semana_iso, selos, clientes)
         values ($1, '2026-W48', 2, 10)`,
        [id]
      )
      await db.query(
        `insert into checkin_turno (restaurante_id, semana_iso, dia_semana, periodo, checkins)
         values ($1, '2026-W48', 3, 'almoco', 20)`,
        [id]
      )
      await db.query(
        `insert into contagem_diaria
           (restaurante_id, data, escopo, unidade, total_clientes, beneficio_valia, origem)
         values ($1, '2026-11-30', 'dia', 'pessoa', 40, true, 'sintetico')`,
        [id]
      )
      const acao = await db.query<{ id: string }>(
        `insert into acao (restaurante_id, semana_iso, ordem, frente, autonomia,
                           frase_abertura, fichas_citadas, numeros_citados, numeros,
                           fonte_texto, versao_prompt)
         values ($1, '2026-W48', 1, 'cartela', 'dono_decide', 'Olá', '[]'::jsonb,
                 '[]'::jsonb, '{}'::jsonb, 'reserva', 'v1') returning id`,
        [id]
      )
      await db.query(
        `insert into resultado_controle
           (acao_id, semana_iso, elegiveis_tratados, visitas_tratados,
            elegiveis_controle, visitas_controle, resgates)
         values ($1, '2026-W48', 400, 240, 100, 40, 100)`,
        [acao.rows[0].id]
      )
    }

    const contar = async (tabela: string, coluna: string, id: string) => {
      const r = await db.query<{ n: number }>(
        `select count(*)::int as n from ${tabela} where ${coluna} = $1`,
        [id]
      )
      return r.rows[0].n
    }

    await revogarPermissao(db, alvo)

    for (const tabela of ['contagem_diaria', 'selos_distribuicao', 'checkin_turno', 'acao']) {
      expect(await contar(tabela, 'restaurante_id', alvo)).toBe(0)
      expect(await contar(tabela, 'restaurante_id', vizinha)).toBe(1)
    }
    const sobrou = await db.query<{ n: number }>(
      `select count(*)::int as n from resultado_controle`
    )
    expect(sobrou.rows[0].n).toBe(1) // só o da vizinha, o da casa saiu por cascade

    const p = await db.query<{ revogada_em: string | null }>(
      `select revogada_em from permissao where restaurante_id = $1`,
      [alvo]
    )
    expect(p.rows[0].revogada_em).not.toBeNull()
  })
})

describe('o seed das quatro casas', () => {
  it('semeia as quatro casas com os agregados, e é idempotente', async () => {
    const limpo = new PGlite()
    await aplicarMigrations(limpo)
    await semearCasas(limpo)
    await semearCasas(limpo)

    const casas = await limpo.query<{ id_portal: string; n: number }>(
      `select id_portal, count(*)::int as n from restaurante group by id_portal order by id_portal`
    )
    expect(casas.rows.map((c) => c.id_portal)).toEqual([
      'portal-bistro-da-vila',
      'portal-cafe-da-praca',
      'portal-cantina-do-bairro',
      'portal-pizzaria-do-largo'
    ])
    for (const c of casas.rows) expect(c.n).toBe(1)

    const cantina = await limpo.query<{ clientes: number }>(
      `select s.clientes from selos_distribuicao s
         join restaurante r on r.id = s.restaurante_id
        where r.id_portal = 'portal-cantina-do-bairro'
        order by s.selos`
    )
    expect(cantina.rows.map((x) => x.clientes)).toEqual([61, 38, 22, 15, 12])

    const mapa = await limpo.query<{ n: number }>(
      `select count(*)::int as n from checkin_turno c
         join restaurante r on r.id = c.restaurante_id
        where r.id_portal = 'portal-cantina-do-bairro'`
    )
    // 14 turnos em cada uma das 6 semanas de uso: o grão é a semana.
    expect(mapa.rows[0].n).toBe(14 * 6)

    await limpo.close()
  })
})
