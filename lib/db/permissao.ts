// lib/db/permissao.ts
//
// A permissão de escopo da entrada e, sobretudo, a revogação — §8.1 e a última
// invariante da §3.3.
//
// **Revogar apaga os dados da casa.** Não marca como inativo, não arquiva:
// apaga. É o que a tela de permissão promete ao dono em linguagem de dono, e
// uma promessa dessas não pode depender de ninguém lembrar de rodar nada
// depois.

/** O mínimo que estas funções precisam de um cliente de banco. */
export type ExecutorSql = {
  query: (sql: string, params?: unknown[]) => Promise<unknown>
}

/**
 * Tabelas apagadas na revogação, na ordem em que precisam sair.
 *
 * `resultado_controle` não está aqui porque sai por `on delete cascade` quando
 * a `acao` dona dele é apagada — e o teste conta as linhas para provar que
 * saiu mesmo, em vez de confiar na leitura do schema.
 */
export const TABELAS_DA_CASA = [
  'resultado_controle',
  'acao',
  'checkin_turno',
  'selos_distribuicao',
  'contagem_diaria'
] as const

/**
 * Apaga os dados agregados da casa e marca a permissão como revogada.
 *
 * O registro da própria permissão **fica**, com `revogada_em` preenchido: ele
 * é a prova de que o escopo foi concedido e depois retirado, e não contém dado
 * nenhum da operação da casa. A linha de `restaurante` também fica, porque é
 * ela que identifica a conta no Portal — sem e-mail, nome de pessoa ou
 * telefone, como a §3.2 exige.
 */
export async function revogarPermissao(db: ExecutorSql, restauranteId: string): Promise<void> {
  await db.query(
    `delete from resultado_controle
      where acao_id in (select id from acao where restaurante_id = $1)`,
    [restauranteId]
  )
  for (const tabela of ['acao', 'checkin_turno', 'selos_distribuicao', 'contagem_diaria']) {
    await db.query(`delete from ${tabela} where restaurante_id = $1`, [restauranteId])
  }
  await db.query(
    `update permissao set revogada_em = now()
      where restaurante_id = $1 and revogada_em is null`,
    [restauranteId]
  )
}
