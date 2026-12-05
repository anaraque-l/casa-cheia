import { z } from 'zod'

/**
 * Schema de ambiente do Casa Cheia.
 *
 * Existe por um motivo so: o app nao pode subir mudo com variavel faltando, que
 * e o erro mais comum de deploy. Ele confere forma, nunca valor: que
 * `DATABASE_URL` parece um endereco de Postgres e que `MODELO_AGENTE` parece um
 * identificador. Se o banco responde, ou se o modelo existe, e outra conversa, e
 * ela acontece contra a URL publica, no bloco 10.
 *
 * O identificador do modelo nunca esta escrito aqui. Ele chega por
 * `MODELO_AGENTE`, e e isso que torna a troca de modelo uma troca de variavel,
 * sem recompilar (§4.5, invariante 7).
 */

/** Postgres, com ou sem o sufixo `ql`, como a Neon entrega. */
const ENDERECO_POSTGRES = /^postgres(?:ql)?:\/\/\S+$/

/**
 * Forma de um identificador de modelo: minusculas, digitos, ponto, hifen e
 * sublinhado, sem espaco. Nao casa com nenhum modelo em particular, de
 * proposito: amarrar o schema a um nome de modelo seria escrever o modelo no
 * codigo pela porta dos fundos.
 */
const FORMA_IDENTIFICADOR_MODELO = /^[a-z0-9][a-z0-9._-]{2,63}$/

export const EsquemaAmbiente = z.object({
  DATABASE_URL: z
    .string({ error: 'DATABASE_URL e obrigatoria' })
    .regex(ENDERECO_POSTGRES, 'DATABASE_URL precisa comecar com postgres:// ou postgresql://'),
  MODELO_AGENTE: z
    .string({ error: 'MODELO_AGENTE e obrigatoria' })
    .regex(
      FORMA_IDENTIFICADOR_MODELO,
      'MODELO_AGENTE precisa ser um identificador sem espaco, em minusculas',
    ),
})

export type Ambiente = z.infer<typeof EsquemaAmbiente>

/** Erro de partida. Carrega os nomes das variaveis, para a mensagem ser acionavel. */
export class ErroAmbiente extends Error {
  readonly faltando: readonly string[]

  constructor(faltando: readonly string[], detalhes: readonly string[]) {
    super(
      `Ambiente invalido. Confira: ${faltando.join(', ')}.\n` +
        detalhes.map((d) => `  - ${d}`).join('\n'),
    )
    this.name = 'ErroAmbiente'
    this.faltando = faltando
  }
}

/**
 * Le e valida o ambiente. Lanca `ErroAmbiente` quando falta ou esta malformada
 * qualquer variavel exigida.
 *
 * O ambiente entra por parametro, com `process.env` so como padrao. Assim o
 * teste nao depende do que a maquina tem definido, do mesmo jeito que o relogio
 * e a seed entram por parametro no motor.
 */
export function lerAmbiente(bruto: Record<string, string | undefined> = process.env): Ambiente {
  const resultado = EsquemaAmbiente.safeParse(bruto)
  if (resultado.success) return resultado.data

  const faltando = [...new Set(resultado.error.issues.map((i) => String(i.path[0])))].sort()
  const detalhes = resultado.error.issues.map((i) => `${String(i.path[0])}: ${i.message}`)
  throw new ErroAmbiente(faltando, detalhes)
}
