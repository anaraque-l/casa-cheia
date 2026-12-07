// lib/agente/cliente.ts
//
// O cliente do modelo, e o único lugar do código que fala com a API.
//
// O agente não conhece este arquivo: ele recebe um `ClienteLlm` por
// parâmetro. Os testes passam um cliente falso, que devolve a resposta que o
// teste quer, e nenhum teste chega aqui (a rede é bloqueada em
// `tests/setup/sem-rede.ts`).
//
// É `fetch` direto na Messages API, sem SDK. O motivo é de fronteira, não de
// gosto: este bloco não mexe no `package.json`, e o pedido é um só, sem
// ferramenta, sem streaming, com resposta curta. Se o agente crescer para
// ferramentas ou streaming, o certo é trocar por `@anthropic-ai/sdk`.

/** Uma mensagem da conversa, já no papel da API. */
export type MensagemDoPedido = { papel: 'usuario' | 'assistente'; texto: string }

/** O que o agente pede. Nada aqui é dado da casa além do que o motor calculou. */
export type PedidoAoModelo = {
  sistema: string
  mensagens: MensagemDoPedido[]
  /** JSON Schema da resposta, para a saída estruturada da API. */
  esquema: Record<string, unknown>
}

/** Os tokens de uma chamada, como a API os contou. */
export type UsoDoModelo = { entrada: number; saida: number }

export interface ClienteLlm {
  /** O identificador do modelo, para ir para `acao.modelo`. Vem de `MODELO_AGENTE`. */
  readonly modelo: string
  /** Devolve o texto da resposta, ainda não conferido. Lança `ErroDoModelo`. */
  responder(pedido: PedidoAoModelo): Promise<string>
  /**
   * Os tokens da última chamada que respondeu, para o `ai_runs`. Opcional: o
   * cliente falso dos testes não conta token, e aí a execução grava vazio.
   */
  ultimoUso?(): UsoDoModelo | null
}

/**
 * Quanto uma chamada pode demorar antes de virar erro. Passou disso, o agente
 * cai no reserva, que passa pelas mesmas travas. É a regra de latência: o
 * pré-cálculo de uma casa não fica preso esperando a API.
 */
export const TEMPO_LIMITE_DA_CHAMADA_MS = 90_000

/**
 * Falha do lado do modelo, não da resposta. O agente trata todas igual: não
 * tenta de novo, vai direto para o reserva. Tentar de novo depois de um 429 ou
 * de uma queda de rede só atrasaria a semana, e o reserva passa pelas mesmas
 * travas.
 */
export class ErroDoModelo extends Error {
  readonly tipo: 'sem_chave' | 'http' | 'rede' | 'tempo' | 'recusa' | 'corte' | 'formato'
  readonly status: number | null

  constructor(tipo: ErroDoModelo['tipo'], mensagem: string, status: number | null = null) {
    super(mensagem)
    this.name = 'ErroDoModelo'
    this.tipo = tipo
    this.status = status
  }
}

const URL_DA_API = 'https://api.anthropic.com/v1/messages'
const VERSAO_DA_API = '2026-10-21'

type BlocoDaResposta = { type: string; text?: string }
type CorpoDaResposta = {
  content?: BlocoDaResposta[]
  stop_reason?: string
  usage?: { input_tokens?: number; output_tokens?: number }
}

/**
 * O cliente de verdade. A chave e o modelo entram por parâmetro; quem lê o
 * ambiente é o script que roda o agente, não este arquivo.
 */
export function clienteAnthropic(opcoes: {
  chave: string
  modelo: string
  /** Para teste do próprio cliente. Por padrão, o `fetch` global. */
  buscar?: typeof fetch
  maxTokens?: number
  /** Para teste do tempo limite. Por padrão, `TEMPO_LIMITE_DA_CHAMADA_MS`. */
  tempoLimiteMs?: number
}): ClienteLlm {
  const { chave, modelo } = opcoes
  const maxTokens = opcoes.maxTokens ?? 16000
  const tempoLimiteMs = opcoes.tempoLimiteMs ?? TEMPO_LIMITE_DA_CHAMADA_MS
  let uso: UsoDoModelo | null = null

  return {
    modelo,
    ultimoUso: () => uso,
    async responder(pedido: PedidoAoModelo): Promise<string> {
      if (!chave) throw new ErroDoModelo('sem_chave', 'ANTHROPIC_API_KEY vazia')
      const buscar = opcoes.buscar ?? globalThis.fetch

      let resposta: Response
      try {
        resposta = await buscar(URL_DA_API, {
          method: 'POST',
          signal: AbortSignal.timeout(tempoLimiteMs),
          headers: {
            'content-type': 'application/json',
            'x-api-key': chave,
            'anthropic-version': VERSAO_DA_API,
          },
          body: JSON.stringify({
            model: modelo,
            max_tokens: maxTokens,
            system: pedido.sistema,
            messages: pedido.mensagens.map((m) => ({
              role: m.papel === 'usuario' ? 'user' : 'assistant',
              content: m.texto,
            })),
            output_config: { format: { type: 'json_schema', schema: pedido.esquema } },
          }),
        })
      } catch (e) {
        if ((e as Error).name === 'TimeoutError' || (e as Error).name === 'AbortError') {
          throw new ErroDoModelo('tempo', `a API não respondeu em ${tempoLimiteMs} ms`)
        }
        throw new ErroDoModelo('rede', `falha de rede: ${(e as Error).message}`)
      }

      if (!resposta.ok) {
        // O corpo do erro pode trazer detalhe útil; a chave nunca volta nele.
        const detalhe = await resposta.text().catch(() => '')
        throw new ErroDoModelo('http', `a API respondeu ${resposta.status}: ${detalhe.slice(0, 300)}`, resposta.status)
      }

      let corpo: CorpoDaResposta
      try {
        corpo = (await resposta.json()) as CorpoDaResposta
      } catch {
        throw new ErroDoModelo('formato', 'a API respondeu algo que não é JSON')
      }
      uso = {
        entrada: corpo.usage?.input_tokens ?? 0,
        saida: corpo.usage?.output_tokens ?? 0,
      }
      if (corpo.stop_reason === 'refusal') {
        throw new ErroDoModelo('recusa', 'o modelo recusou o pedido')
      }
      if (corpo.stop_reason === 'max_tokens') {
        throw new ErroDoModelo('corte', 'a resposta foi cortada no limite de tokens')
      }
      const texto = (corpo.content ?? [])
        .filter((b) => b.type === 'text' && typeof b.text === 'string')
        .map((b) => b.text)
        .join('')
      if (!texto) throw new ErroDoModelo('formato', 'a resposta veio sem bloco de texto')
      return texto
    },
  }
}
