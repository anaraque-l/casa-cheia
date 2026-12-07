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
export type MensagemDoPedido = {
  papel: 'usuario' | 'assistente'
  texto: string
}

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

/**
 * Os parâmetros de amostragem. Ausentes, cada provedor usa o seu padrão — e é
 * assim que o escritor roda em produção desde o começo.
 *
 * Fixá-los **não** é obrigação para toda chamada: para o escritor, variedade
 * de redação é desejável, e as quatro travas já respondem pelo que não pode
 * variar. Para o juiz é outra coisa: a nota dele é a régua, e régua que muda de
 * tamanho entre duas leituras do mesmo texto não serve de régua. Daí
 * `AMOSTRAGEM_DO_JUIZ`, em `lib/agente/juiz.ts`, junto do limite que ela
 * protege.
 *
 * O que temperatura baixa faz com a variação da nota do juiz **não está
 * medido nesta casa**: a rodada de 07/12/2026 gastou a cota antes de repetir
 * um caso duas vezes. `evals/README.md` registra isso, com a data e o que
 * falta para fechar a medida. Não tome por determinismo o que ninguém mediu.
 */
export type Amostragem = {
  /** 0 a 1 nos dois provedores. */
  temperatura?: number
  topP?: number
}

/** Só manda a chave que foi pedida: sem amostragem, o corpo sai como antes. */
function corpoDaAmostragem(a: Amostragem | undefined, nomes: { temperatura: string; topP: string }) {
  const corpo: Record<string, number> = {}
  if (a?.temperatura !== undefined) corpo[nomes.temperatura] = a.temperatura
  if (a?.topP !== undefined) corpo[nomes.topP] = a.topP
  return corpo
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
  /** Temperatura e top_p. Ausente, o corpo não leva nenhum dos dois. */
  amostragem?: Amostragem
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
            output_config: {
              format: { type: 'json_schema', schema: pedido.esquema },
            },
            ...corpoDaAmostragem(opcoes.amostragem, { temperatura: 'temperature', topP: 'top_p' }),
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

const URL_DO_GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models'

type ParteDoGemini = { text?: string; thought?: boolean }
type CorpoDoGemini = {
  candidates?: {
    content?: { parts?: ParteDoGemini[] }
    finishReason?: string
  }[]
  promptFeedback?: { blockReason?: string }
  usageMetadata?: {
    promptTokenCount?: number
    candidatesTokenCount?: number
    thoughtsTokenCount?: number
  }
}

/** A espera que o Google pede no corpo do 429 (`"retryDelay": "37s"`), em ms. */
function esperaPedida(detalhe: string): number | null {
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(detalhe)
  return m ? Math.ceil(Number(m[1]) * 1000) : null
}

/** Motivos de parada do Gemini que são o modelo se recusando, não uma falha de rede. */
const RECUSAS_DO_GEMINI = new Set(['SAFETY', 'RECITATION', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII'])

/**
 * O mesmo cliente, falando com o Gemini (`generateContent`). Mesmo contrato,
 * mesmos erros e mesmo tempo limite: o agente não sabe de qual provedor veio o
 * texto, e o texto passa pelas mesmas travas.
 *
 * A chave vai no cabeçalho `x-goog-api-key`, nunca na URL, para não cair em
 * log de requisição.
 */
export function clienteGemini(opcoes: {
  chave: string
  modelo: string
  buscar?: typeof fetch
  maxTokens?: number
  tempoLimiteMs?: number
  /**
   * Quantas vezes tentar de novo quando o Google responde 503 (modelo
   * sobrecarregado) ou 429 (cota do minuto). Por padrão, nenhuma: vale a regra
   * do agente, que vai direto para o reserva. Os scripts que rodam fora da
   * tela pedem mais; o link pede uma, curta.
   */
  novasTentativas?: number
  /** O máximo que se espera antes de tentar de novo. O Google às vezes diz quanto esperar. */
  esperaMaxMs?: number
  /** Para teste. Por padrão, um `setTimeout`. */
  esperar?: (ms: number) => Promise<void>
  /** Temperatura e topP, que no Gemini moram dentro de `generationConfig`. */
  amostragem?: Amostragem
}): ClienteLlm {
  const { chave, modelo } = opcoes
  const maxTokens = opcoes.maxTokens ?? 8192
  const novasTentativas = opcoes.novasTentativas ?? 0
  const esperaMaxMs = opcoes.esperaMaxMs ?? 2000
  const esperar = opcoes.esperar ?? ((ms: number) => new Promise<void>((ok) => setTimeout(ok, ms)))
  const tempoLimiteMs = opcoes.tempoLimiteMs ?? TEMPO_LIMITE_DA_CHAMADA_MS
  let uso: UsoDoModelo | null = null

  return {
    modelo,
    ultimoUso: () => uso,
    async responder(pedido: PedidoAoModelo): Promise<string> {
      if (!chave) throw new ErroDoModelo('sem_chave', 'GEMINI_API_KEY vazia')
      const buscar = opcoes.buscar ?? globalThis.fetch

      let resposta!: Response
      for (let tentativa = 0; ; tentativa++) {
        try {
          resposta = await buscar(`${URL_DO_GEMINI}/${encodeURIComponent(modelo)}:generateContent`, {
            method: 'POST',
            signal: AbortSignal.timeout(tempoLimiteMs),
            headers: {
              'content-type': 'application/json',
              'x-goog-api-key': chave,
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: pedido.sistema }] },
              contents: pedido.mensagens.map((m) => ({
                role: m.papel === 'usuario' ? 'user' : 'model',
                parts: [{ text: m.texto }],
              })),
              generationConfig: {
                maxOutputTokens: maxTokens,
                responseMimeType: 'application/json',
                responseJsonSchema: pedido.esquema,
                ...corpoDaAmostragem(opcoes.amostragem, { temperatura: 'temperature', topP: 'topP' }),
              },
            }),
          })
        } catch (e) {
          if ((e as Error).name === 'TimeoutError' || (e as Error).name === 'AbortError') {
            throw new ErroDoModelo('tempo', `a API não respondeu em ${tempoLimiteMs} ms`)
          }
          throw new ErroDoModelo('rede', `falha de rede: ${(e as Error).message}`)
        }

        if (!resposta.ok) {
          const detalhe = await resposta.text().catch(() => '')
          if ((resposta.status === 503 || resposta.status === 429) && tentativa < novasTentativas) {
            await esperar(Math.min(esperaPedida(detalhe) ?? esperaMaxMs, esperaMaxMs))
            continue
          }
          throw new ErroDoModelo(
            'http',
            `a API respondeu ${resposta.status}: ${detalhe.slice(0, 300)}`,
            resposta.status
          )
        }
        break
      }

      let corpo: CorpoDoGemini
      try {
        corpo = (await resposta.json()) as CorpoDoGemini
      } catch {
        throw new ErroDoModelo('formato', 'a API respondeu algo que não é JSON')
      }
      const u = corpo.usageMetadata
      // O raciocínio do modelo é cobrado como saída: entra na conta.
      uso = {
        entrada: u?.promptTokenCount ?? 0,
        saida: (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0),
      }
      if (corpo.promptFeedback?.blockReason) {
        throw new ErroDoModelo('recusa', `o pedido foi bloqueado: ${corpo.promptFeedback.blockReason}`)
      }
      const candidato = corpo.candidates?.[0]
      const motivo = candidato?.finishReason ?? ''
      if (RECUSAS_DO_GEMINI.has(motivo)) throw new ErroDoModelo('recusa', `o modelo recusou o pedido: ${motivo}`)
      if (motivo === 'MAX_TOKENS') throw new ErroDoModelo('corte', 'a resposta foi cortada no limite de tokens')
      const texto = (candidato?.content?.parts ?? [])
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text)
        .join('')
      if (!texto) throw new ErroDoModelo('formato', 'a resposta veio sem texto')
      return texto
    },
  }
}

/**
 * Escolhe o provedor pelo próprio identificador do modelo, que vem do
 * ambiente: `gemini-…` vai ao Gemini com `GEMINI_API_KEY`, o resto à Anthropic
 * com `ANTHROPIC_API_KEY`. Trocar de provedor continua sendo trocar variável.
 */
export function clienteDoModelo(
  modelo: string,
  env: Record<string, string | undefined> = process.env,
  opcoes: {
    tempoLimiteMs?: number
    novasTentativas?: number
    esperaMaxMs?: number
    amostragem?: Amostragem
  } = {}
): ClienteLlm {
  return modelo.startsWith('gemini')
    ? clienteGemini({ chave: env.GEMINI_API_KEY ?? '', modelo, ...opcoes })
    : clienteAnthropic({
        chave: env.ANTHROPIC_API_KEY ?? '',
        modelo,
        tempoLimiteMs: opcoes.tempoLimiteMs,
        amostragem: opcoes.amostragem,
      })
}

/**
 * Para os scripts que rodam fora da tela (pré-cálculo e avaliação): a cota
 * gratuita do Gemini é por minuto, e esperar um pouco custa menos que perder a
 * rodada para o reserva.
 */
export const TENTATIVAS_FORA_DA_TELA = {
  novasTentativas: 3,
  esperaMaxMs: 60_000,
} as const

/** Para o link: uma nova tentativa, curta, porque há alguém esperando. */
export const TENTATIVAS_NO_LINK = {
  novasTentativas: 1,
  esperaMaxMs: 2_000,
} as const

/**
 * O tempo limite de cada chamada quando a casa nova é criada pelo link. Quem
 * clicou está esperando na tela, então é bem mais curto que o do pré-cálculo,
 * e passado o limite a casa abre com o reserva.
 *
 * O teto da espera é o de todas as chamadas somadas, não o de uma: com as duas
 * tentativas do agente (`TENTATIVAS.semJuiz`) e a nova tentativa de
 * `TENTATIVAS_NO_LINK` em cada uma, são 2 × (20 + 2 + 20) = **84 s** no pior
 * caso. Medido em 07/12/2026 com `scripts/medir-escritor.ts`, em oito casas, o
 * p95 real ficou em 12,4 s: o pior caso é o teto do 429 em série, não o que a
 * pessoa espera.
 */
export const TEMPO_LIMITE_NO_LINK_MS = 20_000

/** A chave que o modelo pede, para a mensagem de erro dos scripts. */
export function chaveQueOModeloPede(modelo: string): 'GEMINI_API_KEY' | 'ANTHROPIC_API_KEY' {
  return modelo.startsWith('gemini') ? 'GEMINI_API_KEY' : 'ANTHROPIC_API_KEY'
}
