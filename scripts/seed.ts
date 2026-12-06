// scripts/seed.ts
//
// Aplica as migrations e semeia as três casas de exemplo da §5.
//
// Funciona tanto no PGlite (teste, em memória) quanto em qualquer cliente que
// aceite `query(sql, params)` — é o mesmo SQL do `drizzle/`, não um schema
// paralelo. Um schema de teste diferente do de produção seria um teste que
// prova o lugar errado.
//
// Este arquivo não executa nada ao ser importado.

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gerarCasas, type CasaSintetica } from './gerar-casas'

export type ExecutorSql = {
  query: <T = unknown>(sql: string, params?: unknown[]) => Promise<{ rows: T[] }>
  exec?: (sql: string) => Promise<unknown>
}

/** A semana a que os agregados semeados pertencem. Fixa, porque o motor não tem relógio. */
export const SEMANA_DO_SEED = '2026-W49'

const PASTA_MIGRATIONS = join(process.cwd(), 'drizzle')

/**
 * Roda os arquivos `.sql` do diretório `drizzle/`, em ordem, quebrando pelos
 * marcadores que o drizzle-kit escreve. São as mesmas migrations que vão para
 * o Neon.
 */
export async function aplicarMigrations(db: ExecutorSql, pasta = PASTA_MIGRATIONS): Promise<void> {
  const arquivos = readdirSync(pasta)
    .filter((f) => f.endsWith('.sql'))
    .sort()
  for (const arquivo of arquivos) {
    const conteudo = readFileSync(join(pasta, arquivo), 'utf8')
    for (const comando of conteudo.split('--> statement-breakpoint')) {
      const limpo = comando.trim()
      if (limpo) await db.query(limpo)
    }
  }
}

async function semearCasa(db: ExecutorSql, casa: CasaSintetica): Promise<void> {
  const existente = await db.query<{ id: string }>(
    `select id from restaurante where id_portal = $1`,
    [casa.idPortal]
  )
  if (existente.rows.length > 0) return // idempotente: semear duas vezes não duplica

  const r = await db.query<{ id: string }>(
    `insert into restaurante
       (nome, bairro, cozinha, inicio_comer_fora, dias_beneficio, turnos,
        unidade_contagem, pessoas_por_comanda, origem_fator, ticket_medio,
        ticket_unidade, sintetico, id_portal, margem)
     values ($1, 'Centro', 'brasileira', '2026-06-01', '[1,2,3,4,5]'::jsonb, '[]'::jsonb,
             'pessoa', 2, 'padrao_categoria', $2, 'pessoa', true, $3, $4)
     returning id`,
    [casa.nome, casa.ticketPorPessoa, casa.idPortal, casa.margem]
  )
  const id = r.rows[0].id

  await db.query(
    `insert into permissao (restaurante_id, escopo_versao) values ($1, 'v1')`,
    [id]
  )

  for (const linha of casa.distribuicao) {
    await db.query(
      `insert into selos_distribuicao (restaurante_id, semana_iso, selos, clientes)
       values ($1, $2, $3, $4)`,
      [id, SEMANA_DO_SEED, linha.selos, linha.clientes]
    )
  }

  for (const h of casa.mapa) {
    await db.query(
      `insert into checkin_turno (restaurante_id, semana_iso, dia_semana, periodo, checkins)
       values ($1, $2, $3, $4, $5)`,
      [id, SEMANA_DO_SEED, h.diaSemana, h.periodo, h.checkins]
    )
  }

  // A cartela da casa, como benefício ligado. O custo unitário é o rateio da
  // §4.1 feito fora daqui; aqui ele é só o que a casa declarou gastar.
  await db.query(
    `insert into beneficio
       (restaurante_id, tipo, dias_semana, periodo, teto_resgates_semana,
        total_selos, selos_boas_vindas, custo_unitario, ativo)
     values ($1, 'cartela', '[0,1,2,3,4,5,6]'::jsonb, 'dia_todo', 40, $2, $3, 28, true)`,
    [id, casa.totalSelos, casa.temSeloBoasVindas ? 2 : 0]
  )

  if (casa.controle) {
    const acao = await db.query<{ id: string }>(
      `insert into acao (restaurante_id, semana_iso, ordem, frente, autonomia,
                         frase_abertura, fichas_citadas, numeros_citados, numeros,
                         fonte_texto, versao_prompt)
       values ($1, $2, 1, 'cartela', 'dono_decide',
               'Tem gente a um selo do prêmio nesta semana.', '["F-CART-01"]'::jsonb,
               '["cartela_a_um_do_premio"]'::jsonb, '{}'::jsonb, 'reserva', 'v1')
       returning id`,
      [id, SEMANA_DO_SEED]
    )
    const c = casa.controle
    await db.query(
      `insert into resultado_controle
         (acao_id, semana_iso, elegiveis_tratados, visitas_tratados,
          elegiveis_controle, visitas_controle, resgates)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [
        acao.rows[0].id, SEMANA_DO_SEED,
        c.elegiveisTratados, c.visitasTratados,
        c.elegiveisControle, c.visitasControle, c.resgates
      ]
    )
  }
}

/** Semeia as três casas da §5. Chamar duas vezes não duplica nada. */
export async function semearCasas(db: ExecutorSql, semente?: number): Promise<void> {
  for (const casa of gerarCasas(semente)) await semearCasa(db, casa)
}
