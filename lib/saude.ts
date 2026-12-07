/**
 * O relatorio de saude do link publicado.
 *
 * Por que existe: a auditoria de 07/12/2026 nao conseguiu provar, de fora, que
 * o que esta no ar esta configurado. O link abria e lia o banco, mas uma
 * variavel faltando nao aparece em tela nenhuma — e a que faltasse deixaria os
 * botoes de escrita mudos. Esta funcao e a prova medivel: uma leitura diz se a
 * partida tem as quatro variaveis, se o banco responde e de que versao de
 * prompt e de motor o texto da semana nasce.
 *
 * O que ela **nao** faz, de proposito:
 *
 * - nao devolve o valor de nenhuma variavel, so se ela existe. O nome das
 *   quatro ja esta publicado no README; o valor de qualquer uma e segredo.
 * - nao escreve nada, e nao chama o modelo. Nao custa chamada de API e nao
 *   mexe em dado de ninguem.
 * - nao conta linha de `uso_api` nem nada ligado a visitante. O banco so e
 *   perguntado se responde e quantas casas existem.
 *
 * O ambiente e o executor entram por parametro, como o relogio e a semente no
 * motor: por isso o teste roda contra o PGlite, sem rede e sem chave.
 */

import { chaveQueOModeloPede } from './agente/cliente'
import { VERSAO_MOTOR, VERSAO_PROMPT } from './agente/config'
import type { ExecutorLeitura } from './db/leitura'

export type SaudeDoBanco =
  | { respondeu: true; casas: number }
  | { respondeu: false; erro: string }

export type Saude = {
  /** Verdadeiro quando as quatro variaveis existem e o banco respondeu. */
  ok: boolean
  /** Quando foi medido, em ISO. Entra por parametro: esta camada nao tem relogio. */
  medidoEm: string
  versaoPrompt: string
  versaoMotor: string
  /** O identificador do modelo, que o README ja publica. Nunca a chave dele. */
  modelo: string | null
  /** Para cada variavel exigida na partida: existe, sim ou nao. Nunca o valor. */
  ambiente: Record<string, boolean>
  banco: SaudeDoBanco
}

/** As variaveis que `lib/ambiente.ts` exige para o servidor subir. */
const FIXAS = ['DATABASE_URL', 'MODELO_AGENTE', 'SAL_LIMITE_USO'] as const

export type Opcoes = {
  env?: Record<string, string | undefined>
  /** Ausente quando nao ha como falar com o banco; o relatorio diz isso. */
  executor?: ExecutorLeitura | null
  agora?: Date
}

export async function medirSaude({
  env = process.env,
  executor = null,
  agora = new Date(),
}: Opcoes = {}): Promise<Saude> {
  const modelo = env.MODELO_AGENTE?.trim() || null
  const ambiente: Record<string, boolean> = {}
  for (const nome of FIXAS) ambiente[nome] = Boolean(env[nome]?.trim())
  // A chave do provedor nao tem nome fixo: ele sai do modelo, pela mesma regra
  // do cliente. Sem modelo nao se sabe que chave cobrar, e chutar um nome seria
  // pior que omitir.
  if (modelo) {
    const chave = chaveQueOModeloPede(modelo)
    ambiente[chave] = Boolean(env[chave]?.trim())
  }

  const banco = await medirBanco(executor)
  const faltando = Object.values(ambiente).some((presente) => !presente)

  return {
    ok: !faltando && banco.respondeu,
    medidoEm: agora.toISOString(),
    versaoPrompt: VERSAO_PROMPT,
    versaoMotor: VERSAO_MOTOR,
    modelo,
    ambiente,
    banco,
  }
}

async function medirBanco(executor: ExecutorLeitura | null): Promise<SaudeDoBanco> {
  if (!executor) return { respondeu: false, erro: 'sem executor' }
  try {
    const r = await executor.query<{ casas: string | number }>(
      'select count(*)::int as casas from restaurante',
    )
    return { respondeu: true, casas: Number(r.rows[0]?.casas ?? 0) }
  } catch (erro) {
    // So o nome do erro. A mensagem do driver pode trazer host, usuario ou
    // trecho da URL do banco, e esta resposta e publica.
    return { respondeu: false, erro: erro instanceof Error ? erro.name : 'erro' }
  }
}
