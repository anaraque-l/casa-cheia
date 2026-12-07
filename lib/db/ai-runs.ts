// lib/db/ai-runs.ts
//
// Observabilidade do agente: grava em `ai_runs` cada execução de IA que o
// agente devolve em `SaidaDoAgente.execucoes`, e resume o que foi gravado.
// Não recebe texto do dono nem resposta do modelo; o `detalhe` é cortado em
// 500 caracteres, o mesmo limite da tabela.

import type { ExecucaoDeIa } from '../agente/agente'
import type { ExecutorLeitura } from './leitura'

export type OrigemDaExecucao = 'pre_calculo' | 'avaliacao' | 'cadastro'

export type ContextoDaExecucao = {
  origem: OrigemDaExecucao
  restauranteId?: string | null
  semanaIso?: string | null
}

const LIMITE_DO_DETALHE = 500

export async function gravarExecucoes(
  db: ExecutorLeitura,
  execucoes: readonly ExecucaoDeIa[],
  ctx: ContextoDaExecucao
): Promise<number> {
  for (const e of execucoes) {
    await db.query(
      `insert into ai_runs
         (agente, modelo, versao_prompt, latencia_ms, status, origem,
          restaurante_id, semana_iso, chamadas, nota_media, detalhe,
          hash_entrada, tokens_entrada, tokens_saida)
       values ($1::ai_run_agente, $2, $3, $4, $5::ai_run_status, $6::ai_run_origem,
               $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        e.agente,
        e.modelo,
        e.versaoPrompt,
        Math.max(0, Math.round(e.latenciaMs)),
        e.status,
        ctx.origem,
        ctx.restauranteId ?? null,
        ctx.semanaIso ?? null,
        e.chamadas,
        e.notaMedia,
        e.detalhe ? e.detalhe.slice(0, LIMITE_DO_DETALHE) : null,
        e.hashEntrada,
        e.tokensEntrada,
        e.tokensSaida,
      ]
    )
  }
  return execucoes.length
}

export type LinhaDoResumo = {
  agente: ExecucaoDeIa['agente']
  modelo: string | null
  versaoPrompt: string
  status: ExecucaoDeIa['status']
  execucoes: number
  latenciaMediaMs: number
  notaMedia: number | null
}

/** Quantas execuções, latência média e nota média, por agente, modelo, prompt e status. */
export async function resumirExecucoes(db: ExecutorLeitura): Promise<LinhaDoResumo[]> {
  const r = await db.query<{
    agente: ExecucaoDeIa['agente']
    modelo: string | null
    versao_prompt: string
    status: ExecucaoDeIa['status']
    execucoes: number
    latencia: number
    nota: string | number | null
  }>(
    `select agente, modelo, versao_prompt, status, count(*)::int as execucoes,
            round(avg(latencia_ms))::int as latencia, round(avg(nota_media), 1) as nota
       from ai_runs
      group by agente, modelo, versao_prompt, status
      order by versao_prompt desc, agente, modelo, status`
  )
  return r.rows.map((l) => ({
    agente: l.agente,
    modelo: l.modelo,
    versaoPrompt: l.versao_prompt,
    status: l.status,
    execucoes: l.execucoes,
    latenciaMediaMs: l.latencia,
    notaMedia: l.nota === null ? null : Number(l.nota),
  }))
}
