// lib/db/avaliacao.ts
//
// A resposta do dono a "as sugestões ajudaram?". Grava só a opção marcada,
// a casa e a semana. O texto de "o que faltou" não chega aqui (F5): nenhuma
// tabela o guarda. Sem permissão de pé, nada se escreve, como na decisão.

import type { ExecutorLeitura } from './leitura'

export type Utilidade = 'ajudou' | 'em_parte' | 'nao_ajudou'

const UTILIDADES: readonly Utilidade[] = ['ajudou', 'em_parte', 'nao_ajudou']
const SEMANA_ISO = /^\d{4}-W\d{2}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type PedidoDeAvaliacao = { restauranteId: string; semanaIso: string; utilidade: Utilidade }

/** Grava a resposta. Volta `false` para pedido inválido ou casa sem permissão. */
export async function gravarAvaliacao(db: ExecutorLeitura, p: PedidoDeAvaliacao): Promise<boolean> {
  if (!UUID.test(p.restauranteId) || !SEMANA_ISO.test(p.semanaIso) || !UTILIDADES.includes(p.utilidade)) {
    return false
  }
  const r = await db.query<{ id: string }>(
    `insert into avaliacao_semana (restaurante_id, semana_iso, utilidade)
     select $1, $2, $3::utilidade
      where exists (select 1 from permissao
                     where restaurante_id = $1 and revogada_em is null)
     returning id`,
    [p.restauranteId, p.semanaIso, p.utilidade]
  )
  return r.rows.length === 1
}

/** Quantas respostas a casa deu na semana, por opção. Serve para conferir que gravou. */
export async function contarAvaliacoes(
  db: ExecutorLeitura,
  restauranteId: string,
  semanaIso: string
): Promise<Record<Utilidade, number>> {
  const r = await db.query<{ utilidade: Utilidade; n: number }>(
    `select utilidade, count(*)::int as n from avaliacao_semana
      where restaurante_id = $1 and semana_iso = $2 group by utilidade`,
    [restauranteId, semanaIso]
  )
  const total: Record<Utilidade, number> = { ajudou: 0, em_parte: 0, nao_ajudou: 0 }
  for (const l of r.rows) total[l.utilidade] = l.n
  return total
}
