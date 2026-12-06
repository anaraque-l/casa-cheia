// lib/agente/gravar.ts
//
// Grava a semana do agente na tabela `acao`.
//
// Idempotente pela chave `un_acao_ordem` (casa, semana, ordem): rodar duas
// vezes atualiza as mesmas linhas, nunca duplica. E só atualiza linha
// **pendente** — a ação que o dono já aprovou, ajustou ou recusou é história,
// e reescrever o texto dela por baixo da decisão seria mudar o que ele leu.

import type { ExecutorLeitura } from '../db/leitura'
import type { SaidaDoAgente } from './agente'
import { travasDoCartao } from './travas'

export type ResultadoDaGravacao = {
  /** Linhas inseridas ou reescritas. */
  gravadas: number
  /** Ordens que já tinham decisão do dono e ficaram como estavam. */
  preservadas: number[]
  /** Linhas pendentes de ordem acima da semana nova, removidas. */
  removidas: number
}

export async function gravarSemana(
  db: ExecutorLeitura,
  restauranteId: string,
  semanaIso: string,
  saida: SaidaDoAgente
): Promise<ResultadoDaGravacao> {
  // Última conferência antes do banco. O agente já rodou estas travas; rodar
  // de novo aqui custa nada e protege quem chamar `gravarSemana` com uma
  // saída montada à mão.
  for (const c of saida.cartoes) {
    const motivos = travasDoCartao({
      frente: c.frente,
      autonomia: c.autonomia,
      titulo: c.titulo,
      fraseComMarcador: c.fraseAbertura,
      numeros: c.numeros,
    })
    if (motivos.length > 0) {
      throw new Error(`cartão ${c.ordem} não passa nas travas: ${motivos.join('; ')}`)
    }
  }

  let gravadas = 0
  const preservadas: number[] = []

  for (const c of saida.cartoes) {
    const r = await db.query<{ id: string }>(
      `insert into acao (restaurante_id, semana_iso, ordem, frente, autonomia, beneficio_proposto,
                         frase_abertura, fichas_citadas, numeros_citados, numeros,
                         fonte_texto, versao_prompt, titulo, diagnostico, modelo,
                         variante, versao_motor, hash_entrada)
       values ($1, $2, $3, $4, $5, null, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10, $11, $12, $13, $14, $15, $16, $17)
       on conflict (restaurante_id, semana_iso, ordem) do update set
         frente = excluded.frente,
         autonomia = excluded.autonomia,
         beneficio_proposto = excluded.beneficio_proposto,
         frase_abertura = excluded.frase_abertura,
         fichas_citadas = excluded.fichas_citadas,
         numeros_citados = excluded.numeros_citados,
         numeros = excluded.numeros,
         fonte_texto = excluded.fonte_texto,
         versao_prompt = excluded.versao_prompt,
         titulo = excluded.titulo,
         diagnostico = excluded.diagnostico,
         modelo = excluded.modelo,
         variante = excluded.variante,
         versao_motor = excluded.versao_motor,
         hash_entrada = excluded.hash_entrada
       where acao.decisao = 'pendente'
       returning id`,
      [
        restauranteId,
        semanaIso,
        c.ordem,
        c.frente,
        c.autonomia,
        c.fraseAbertura,
        JSON.stringify(c.fichasCitadas),
        JSON.stringify(c.numerosCitados),
        JSON.stringify(c.numeros),
        saida.fonteTexto,
        saida.versaoPrompt,
        c.titulo,
        saida.diagnostico,
        saida.modelo,
        c.variante,
        saida.versaoMotor,
        saida.hashEntrada,
      ]
    )
    if (r.rows.length > 0) gravadas++
    else preservadas.push(c.ordem)
  }

  // A semana pode ter encolhido (três frentes ontem, duas hoje). A sobra
  // pendente sai; a sobra decidida fica.
  const removidas = await db.query<{ id: string }>(
    `delete from acao
      where restaurante_id = $1 and semana_iso = $2 and ordem > $3 and decisao = 'pendente'
      returning id`,
    [restauranteId, semanaIso, saida.cartoes.length]
  )

  return { gravadas, preservadas, removidas: removidas.rows.length }
}
