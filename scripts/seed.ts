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
 * A semana ISO `n` semanas antes de `semana`. Só o seed usa, e só para trás
 * dentro do mesmo ano: as treze semanas do Bistrô cabem antes da W49. Virar o
 * ano exigiria a regra de 52 ou 53 semanas, e o seed lança em vez de errar.
 */
export function semanaAntes(semana: string, n: number): string {
  const m = /^(\d{4})-W(\d{2})$/.exec(semana)
  if (!m) throw new Error(`semana ISO malformada: ${semana}`)
  const numero = Number(m[2]) - n
  if (numero < 1) throw new Error(`o seed não vira o ano: ${semana} menos ${n}`)
  return `${m[1]}-W${String(numero).padStart(2, '0')}`
}

/**
 * Reparte um total em `partes` inteiros que somam exatamente o total, com o
 * resto nas últimas partes. O motor lê a soma, então a repartição não muda
 * nenhum número da tela; ela existe para o banco guardar o grão que a tabela
 * declara, uma linha por semana.
 */
export function repartir(total: number, partes: number): number[] {
  const base = Math.floor(total / partes)
  const resto = total - base * partes
  return Array.from({ length: partes }, (_, i) => base + (i >= partes - resto ? 1 : 0))
}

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
      `insert into selos_distribuicao (restaurante_id, semana_iso, selos, clientes, vencendo_em_7_dias)
       values ($1, $2, $3, $4, $5)`,
      [id, SEMANA_DO_SEED, linha.selos, linha.clientes, casa.vencendoPorSelo?.[linha.selos] ?? 0]
    )
  }

  // Uma linha por semana de uso, que é o grão de `checkin_turno`. Gravar o
  // mapa já somado numa semana só apagaria o número de semanas, e é ele que
  // faz o Café dizer "ainda não sei" (§4.3, Inv. 2).
  for (let atras = 0; atras < casa.semanasDeUso; atras++) {
    const semana = semanaAntes(SEMANA_DO_SEED, atras)
    for (const h of casa.mapa) {
      await db.query(
        `insert into checkin_turno (restaurante_id, semana_iso, dia_semana, periodo, checkins)
         values ($1, $2, $3, $4, $5)`,
        [id, semana, h.diaSemana, h.periodo, h.checkins / casa.semanasDeUso]
      )
    }
  }

  // A cartela da casa, como benefício ligado. O custo unitário é o rateio da
  // §4.1 feito fora daqui; aqui ele é só o que a casa declarou gastar.
  await db.query(
    `insert into beneficio
       (restaurante_id, tipo, dias_semana, periodo, teto_resgates_semana,
        total_selos, selos_boas_vindas, custo_unitario, recompensa, validade_dias, ativo)
     values ($1, 'cartela', '[0,1,2,3,4,5,6]'::jsonb, 'dia_todo', 40, $2, $3, 28, $4, $5, true)`,
    [id, casa.totalSelos, casa.temSeloBoasVindas ? 2 : 0, casa.recompensa, casa.validadeDias]
  )

  if (casa.controle && casa.beneficioMedido) {
    // O benefício que a casa rodou, como componente: tipo, valor, mínimo,
    // dias, teto e custo. A ação aponta para ele, e é dele que a tela de
    // Resultados tira o c e o g.
    const b = casa.beneficioMedido
    const beneficio = await db.query<{ id: string }>(
      `insert into beneficio
         (restaurante_id, tipo, valor, minimo_pedido, dias_semana, periodo,
          teto_resgates_semana, custo_unitario, ativo)
       values ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, true)
       returning id`,
      [id, b.tipo, b.valor, b.minimoPedido, JSON.stringify(b.diasSemana), b.periodo,
       b.tetoResgatesSemana, b.custoUnitario]
    )

    // A ação é da semana em que o controle começou, não da semana corrente:
    // ela já rodou, e a tela "Sua semana" não pode mostrá-la como proposta nova.
    const c = casa.controle
    const k = c.semanasAcumuladas
    const frase = b.frente === 'horario_vazio'
      ? 'Cupom só nos dias fracos do jantar, com pedido mínimo, para quem veio uma vez e não voltou.'
      : 'O benefício de retorno ligado na casa, medido contra o grupo que não recebeu.'
    const ficha = b.frente === 'horario_vazio' ? 'F-HOR-01' : 'F-RET-01'
    const acao = await db.query<{ id: string }>(
      `insert into acao (restaurante_id, semana_iso, ordem, frente, autonomia, beneficio_id,
                         frase_abertura, fichas_citadas, numeros_citados, numeros,
                         fonte_texto, versao_prompt, decisao, decidida_em)
       values ($1, $2, 1, $3, 'dono_decide', $4, $5, $6::jsonb, '[]'::jsonb, '{}'::jsonb,
               'reserva', 'v1', 'aprovada', now())
       returning id`,
      [id, semanaAntes(SEMANA_DO_SEED, k - 1), b.frente, beneficio.rows[0].id, frase,
       JSON.stringify([ficha])]
    )
    // Uma linha por semana acumulada, como o grão de `resultado_controle`.
    const [nT, vT, nC, vC, res] = [
      c.elegiveisTratados, c.visitasTratados, c.elegiveisControle, c.visitasControle, c.resgates
    ].map((total) => repartir(total, k))
    for (let i = 0; i < k; i++) {
      await db.query(
        `insert into resultado_controle
           (acao_id, semana_iso, elegiveis_tratados, visitas_tratados,
            elegiveis_controle, visitas_controle, resgates)
         values ($1, $2, $3, $4, $5, $6, $7)`,
        [acao.rows[0].id, semanaAntes(SEMANA_DO_SEED, k - 1 - i), nT[i], vT[i], nC[i], vC[i], res[i]]
      )
    }
  }
}

/** Semeia as três casas da §5. Chamar duas vezes não duplica nada. */
export async function semearCasas(db: ExecutorSql, semente?: number): Promise<void> {
  for (const casa of gerarCasas(semente)) await semearCasa(db, casa)
}
