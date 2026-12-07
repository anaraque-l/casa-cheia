import { z } from 'zod'

import { chaveQueOModeloPede } from './agente/cliente'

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
 *
 * `SAL_LIMITE_USO` e a chave do provedor entraram na auditoria de 07/12/2026.
 * Sem o sal, `lib/privacidade/guarda-escrita.ts` fecha toda escrita publica com
 * `fora_do_ar`, por desenho; sem a chave, `app/acoes-da-entrada.ts` cai no texto
 * reserva dentro de um `catch` vazio. Nos dois casos o link abria, lia e
 * navegava com os botoes mudos, e nada na partida avisava. Agora a partida
 * falha, que e o motivo pelo qual este arquivo existe.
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

/**
 * Tamanho minimo do sal do HMAC. E escolha de configuracao, como os tetos de
 * `lib/privacidade/limite-uso.ts`, nao numero do briefing: o sal curto nao
 * barra a escrita, ele devolve um hash fraco que passa despercebido, e e esse o
 * caso que o schema precisa pegar na partida.
 */
const MINIMO_DO_SAL = 16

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
  SAL_LIMITE_USO: z
    .string({ error: 'SAL_LIMITE_USO e obrigatoria' })
    .min(
      MINIMO_DO_SAL,
      `SAL_LIMITE_USO precisa de pelo menos ${MINIMO_DO_SAL} caracteres: e a chave do HMAC que esconde o endereco de quem escreve pelo link`,
    ),
})

/**
 * A chave do provedor nao tem nome fixo: ela depende do modelo. Um modelo
 * `gemini-...` pede `GEMINI_API_KEY`, os outros pedem `ANTHROPIC_API_KEY`, e a
 * regra e a mesma de `clienteDoModelo`, importada em vez de repetida — se ela
 * mudar num lugar, nao da para ela ficar velha no outro.
 *
 * Fica fora do `z.object` de proposito, por dois motivos: o schema descarta
 * chave que nao declarou, e o valor da chave nunca deve entrar no tipo de
 * saida. Esta funcao devolve o **nome** da variavel que falta, nunca o valor de
 * nenhuma.
 */
export function chaveDoProvedorQueFalta(
  bruto: Record<string, string | undefined>,
  modelo: string,
): 'GEMINI_API_KEY' | 'ANTHROPIC_API_KEY' | null {
  const chave = chaveQueOModeloPede(modelo)
  return bruto[chave]?.trim() ? null : chave
}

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

  const faltando = resultado.success
    ? []
    : [...new Set(resultado.error.issues.map((i) => String(i.path[0])))]
  const detalhes = resultado.success
    ? []
    : resultado.error.issues.map((i) => `${String(i.path[0])}: ${i.message}`)

  // A chave do provedor so da para conferir quando MODELO_AGENTE tem forma
  // valida: sem o modelo nao se sabe que chave pedir. Com os dois errados, a
  // primeira partida reclama do modelo e a segunda da chave — duas voltas, mas
  // nenhuma mensagem chutada.
  if (resultado.success) {
    const chave = chaveDoProvedorQueFalta(bruto, resultado.data.MODELO_AGENTE)
    if (chave) {
      faltando.push(chave)
      detalhes.push(`${chave}: e obrigatoria para o modelo ${resultado.data.MODELO_AGENTE}`)
    }
  }

  if (faltando.length === 0 && resultado.success) return resultado.data
  throw new ErroAmbiente([...faltando].sort(), detalhes)
}
