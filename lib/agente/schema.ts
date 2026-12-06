// lib/agente/schema.ts
//
// §6.3: o esquema da resposta do agente e a trava de números.
//
// A regra da §6.1 é que o LLM **nunca escreve dígito**. Ele escreve
// `{{marcador}}`, e quem põe o número é o motor, pelo `formatado` do número
// nomeado. Esta é a peça que faz valer essa regra: tudo o que o agente
// escrever passa por aqui antes de chegar à tela do dono.
//
// A trava não lê a frase. Ela confere grafia e nome — e isso é limite
// declarado, com teste, em `tests/agente/schema.test.ts`.

import { z } from 'zod'
import type { NumeroNomeado } from '../motor/tipos'
import { TEXTO_DA_CONTAGEM_PEQUENA } from '../dados/protecao'

export class ErroTrava extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroTrava'
  }
}

// ---------------------------------------------------------------------------
// O esquema
// ---------------------------------------------------------------------------

/**
 * `strict()` nos dois níveis de propósito: campo a mais é sinal de que o
 * modelo inventou estrutura, e estrutura inventada costuma vir acompanhada de
 * conteúdo inventado. Recusar é mais barato que investigar.
 */
export const RespostaAgente = z
  .object({
    diagnostico: z.string().min(20).max(400),
    cartoes: z
      .array(
        z
          .object({
            ordem: z.number().int().min(1).max(3),
            // O título do cartão, na tela. Passa pelas mesmas travas da frase:
            // título é texto do modelo, e texto do modelo não carrega dígito.
            titulo: z.string().min(8).max(80),
            frase_abertura: z.string().min(20).max(400),
            fichas_citadas: z.array(z.string()).max(4),
            numeros_citados: z.array(z.string()).max(6),
            // O modelo pode pedir o dono, nunca dispensá-lo (lib/agente/humano.ts).
            pedir_dono: z.boolean().optional(),
          })
          .strict()
      )
      .min(1)
      .max(3),
  })
  .strict()

export type RespostaAgente = z.infer<typeof RespostaAgente>
export type CartaoDaResposta = RespostaAgente['cartoes'][number]

// ---------------------------------------------------------------------------
// As duas regex e a lista de constantes
// ---------------------------------------------------------------------------

/**
 * O marcador. A forma do nome é a mesma que `nomear` exige em
 * `lib/motor/numeros.ts` — de propósito: um marcador que o motor não poderia
 * ter produzido não deve nem ser reconhecido como marcador.
 *
 * Tem a flag `g`, então carrega `lastIndex`. Quem usa, usa com `matchAll` ou
 * `replace`, que não dependem do estado, nunca com `test` em laço.
 */
export const MARCADOR = /\{\{([a-z][a-z0-9_]{2,40})\}\}/g

/**
 * Número em pt-BR: moeda, milhar, decimal, escala e percentual. A segunda
 * alternativa, `\d+`, faz a regex pegar também o dígito solto — é o que se
 * quer. Depois dos passos 1 e 2 da §6.3 não sobra dígito legítimo no texto,
 * então qualquer dígito que reste é número cru.
 */
export const NUMERO_PTBR =
  /(?:R\$\s*)?\d{1,3}(?:\.\d{3})+(?:,\d+)?\s*(?:%|mil|milh(?:ão|ões)|bilh(?:ão|ões))?|(?:R\$\s*)?\d+(?:,\d+)?\s*(?:%|mil|milh(?:ão|ões)|bilh(?:ão|ões))?/g

/**
 * As constantes que podem aparecer cruas, da §6.3. São nomes de mecânica do
 * Comer Fora, não medidas: "2 por 1" não é uma quantidade que o motor calcula,
 * é como o benefício se chama, e "de cada 10" é a base do marcador `_em_10`
 * ("{{beneficio_equilibrio_em_10}} de cada 10 resgates"). Lista fechada, e fechada mesmo — qualquer outro
 * número vira marcador ou não entra.
 */
export const CONSTANTES_PERMITIDAS = ['leve 2, pague 1', '2 por 1', '1:1', 'de cada 10', 'em cada 10'] as const

/** Id de ficha: tem dígito e não é número. `F-CART-01`, `F-IFOOD-04`. */
export const ID_DE_FICHA = /\bF-[A-Z]+-\d{2}\b/g

// ---------------------------------------------------------------------------
// A trava
// ---------------------------------------------------------------------------

export type MotivoDaTrava = 'numero_cru' | 'marcador_desconhecido' | 'valor_divergente'

export type ResultadoDaTrava =
  | { ok: true; texto: string; marcadores: string[] }
  | { ok: false; motivo: MotivoDaTrava; detalhe: string }

/**
 * Lê um número escrito em pt-BR pelo `formatarPtBr` do motor de volta para
 * `number`. Existe só para o passo 6: conferir o que foi escrito contra o
 * valor que o motor tinha. Não é parser de entrada do usuário.
 */
function analisarPtBr(formatado: string): number {
  const limpo = formatado
    .replace(/R\$/g, '')
    .replace(/%/g, '')
    .replace(/\s/g, '')
    .replace(/\./g, '')
    .replace(/,/g, '.')
  const valor = Number(limpo)
  return Number.isFinite(valor) ? valor : Number.NaN
}

/**
 * A trava, nos seis passos da §6.3, nesta ordem:
 *
 * 1. remover os marcadores;
 * 2. remover as constantes permitidas e os ids de ficha;
 * 3. rodar `NUMERO_PTBR` no que sobrou — qualquer casamento é `numero_cru`;
 * 4. conferir que todo marcador existe no dicionário;
 * 5. substituir pelo `formatado`;
 * 6. conferir o texto final contra os valores, com tolerância de meia casa.
 *
 * A ordem importa e está fixada no teste. O passo 3 vem antes do 4 porque
 * dígito cru é falha de conduta do modelo, e marcador inventado é falha de
 * vocabulário: a primeira é mais grave e deve ser a que aparece no registro.
 *
 * O passo 6 parece redundante — foi o motor que escreveu o número. Não é: o
 * `formatarPtBr` é feito à mão (de propósito, veja o comentário dele), e um
 * erro de milhar ou de arredondamento ali passaria por todos os outros passos
 * sem ser visto. É a única conferência que compara grafia com valor.
 */
export function travarNumeros(
  texto: string,
  dicionario: Record<string, NumeroNomeado>
): ResultadoDaTrava {
  // Passo 1
  const marcadores = [...texto.matchAll(MARCADOR)].map((m) => m[1])
  let resto = texto.replace(MARCADOR, ' ')

  if (marcadores.length > 0 && Object.keys(dicionario).length === 0) {
    throw new ErroTrava(
      'texto com marcador e dicionário vazio: o motor não entregou número nenhum'
    )
  }

  // Passo 2
  for (const constante of CONSTANTES_PERMITIDAS) {
    resto = resto.split(constante).join(' ')
  }
  resto = resto.replace(ID_DE_FICHA, ' ')

  // Passo 3
  const crus = resto.match(NUMERO_PTBR)
  if (crus) {
    return {
      ok: false,
      motivo: 'numero_cru',
      detalhe: `número cru no texto: ${crus.map((c) => c.trim()).join(', ')}`,
    }
  }

  // Passo 4
  const desconhecidos = marcadores.filter((nome) => !(nome in dicionario))
  if (desconhecidos.length > 0) {
    return {
      ok: false,
      motivo: 'marcador_desconhecido',
      detalhe: `marcador fora do dicionário do motor: ${desconhecidos.join(', ')}`,
    }
  }

  // Passo 5
  const final = texto.replace(MARCADOR, (_todo, nome: string) => dicionario[nome].formatado)

  // Passo 6
  for (const nome of marcadores) {
    const n = dicionario[nome]
    // Contagem protegida é faixa, não valor: confere a grafia da faixa
    // (lib/dados/protecao.ts) em vez de reler um número que ela esconde.
    if (n.protegido) {
      if (n.formatado !== TEXTO_DA_CONTAGEM_PEQUENA) {
        return { ok: false, motivo: 'valor_divergente', detalhe: `contagem protegida fora da faixa em ${nome}` }
      }
      continue
    }
    const lido = analisarPtBr(n.formatado)
    const tolerancia = 0.5 * Math.pow(10, -n.casas)
    if (!Number.isFinite(lido) || Math.abs(lido - n.valor) > tolerancia) {
      return {
        ok: false,
        motivo: 'valor_divergente',
        detalhe: `"${n.formatado}" não bate com o valor ${String(n.valor)} de ${nome}`,
      }
    }
  }

  return { ok: true, texto: final, marcadores }
}

// ---------------------------------------------------------------------------
// A invariante nova da §6.3: ordem
// ---------------------------------------------------------------------------

/**
 * Quem elege a frente é o motor (§4.7). O agente recebe as ordens eleitas e
 * escreve uma frase para cada. Cartão com ordem que o motor não elegeu, ou
 * ordem repetida, é descartado — nunca corrigido, porque corrigir seria
 * adivinhar de qual frente o modelo estava falando.
 *
 * O descarte é devolvido, não engolido: quem chama registra.
 */
export function filtrarPelaOrdem(
  resposta: RespostaAgente,
  ordensEleitas: readonly number[]
): { cartoes: CartaoDaResposta[]; descartados: number[] } {
  const permitidas = new Set(ordensEleitas)
  const vistas = new Set<number>()
  const cartoes: CartaoDaResposta[] = []
  const descartados: number[] = []

  for (const cartao of resposta.cartoes) {
    if (!permitidas.has(cartao.ordem) || vistas.has(cartao.ordem)) {
      descartados.push(cartao.ordem)
      continue
    }
    vistas.add(cartao.ordem)
    cartoes.push(cartao)
  }

  return { cartoes, descartados }
}
