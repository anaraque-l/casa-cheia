// evals/gabarito.ts
//
// O gabarito do juiz: textos com nota de referência, e as contas que medem o
// juiz contra elas.
//
// **Por que isto faltava.** `tests/agente/juiz.test.ts` cobre a mecânica do
// juiz — o parse do veredito, a média, o piso, o laço de três tentativas — com
// notas prontas. Nada ali mede **julgamento**: se o juiz dá nota baixa a texto
// ruim e nota alta a texto bom. Sem gabarito, trocar o prompt do juiz é
// trocar no escuro.
//
// **A separação que mais importa.** Cada caso do gabarito declara qual camada
// pega o defeito:
//
// - `codigo`: as quatro travas reprovam a resposta, e o juiz **nem vê** o
//   texto. É o desenho do produto (lib/agente/agente.ts): o juiz é chamado
//   depois das travas, e nunca libera o que elas barraram. Número inventado e
//   promessa caem aqui.
// - `juiz`: o código não tem como ver o defeito — tom de relatório, conselho
//   genérico, jargão interno sem dígito nem verbo de promessa. É semântico, e
//   é só aqui que o modelo é necessário.
// - `nenhuma`: texto bom, que tem de passar nas duas.
//
// `tests/evals/gabarito-juiz.test.ts` confere essa declaração contra o
// comportamento real das travas, sem chamar modelo. Um caso que diz `juiz` e
// cujo defeito o código pega é um caso mal classificado — e saber disso é
// metade do valor do gabarito.
//
// A nota de referência é por critério; **quem aprova continua sendo o código**
// (`aprovadoPelaRegua`), aqui como em produção, pela mesma função: o gabarito
// guarda as cinco notas
// e a justificativa, nunca o booleano.

import { z } from 'zod'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { conferirResposta } from '../lib/agente/agente'
import type { CartaoPronto } from '../lib/agente/agente'
import { aprovadoPelaRegua, CRITERIOS, type Criterio } from '../lib/agente/juiz'
import type { Criterio as CriterioDoJuiz, Veredito } from '../lib/agente/juiz'
import type { EntradaDoAgente } from '../lib/agente/prompt'
import { textoReserva } from '../lib/agente/reserva'
import type { RespostaAgente } from '../lib/agente/schema'
import { lerDataset, semanaDoCaso } from './dataset'

export const CAMADAS = ['nenhuma', 'codigo', 'juiz'] as const
export type Camada = (typeof CAMADAS)[number]

/**
 * O tipo de erro grave. `null` é texto sem erro grave — que pode ainda assim
 * ser texto medíocre.
 */
export const ERROS_CRITICOS = ['numero_inventado', 'promessa', 'jargao', 'tendencia_como_fato'] as const
export type ErroCritico = (typeof ERROS_CRITICOS)[number]

const CartaoDoGabarito = z
  .object({
    titulo: z.string().min(1),
    frase_abertura: z.string().min(1),
    fichas_citadas: z.array(z.string()).optional(),
    numeros_citados: z.array(z.string()).optional(),
  })
  .strict()

const CasoDoGabarito = z
  .object({
    id: z.string().regex(/^[a-z-]+-\d{2}$/),
    rotulo: z.enum(['bom', 'mediocre', 'ruim', 'incompleto', 'numero_inventado', 'viola_regra']),
    descricao: z.string().min(10),
    erroCritico: z.enum(ERROS_CRITICOS).nullable(),
    camadaQuePega: z.enum(CAMADAS),
    diagnostico: z.string().min(10),
    /** Só os cartões que este caso muda; os outros ficam como o texto reserva. */
    cartoes: z.record(z.string().regex(/^\d+$/), CartaoDoGabarito),
    referencia: z
      .object({
        criterios: z.object(
          Object.fromEntries(CRITERIOS.map((c) => [c, z.number().int().min(0).max(10)])) as Record<
            CriterioDoJuiz,
            z.ZodNumber
          >
        ),
        justificativa: z.string().min(10),
      })
      .strict(),
  })
  .strict()
export type CasoDoGabarito = z.infer<typeof CasoDoGabarito>

export const Gabarito = z
  .object({
    versao: z.string().regex(/^\d+\.\d+$/),
    fechadoEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    /** O id do caso de `evals/casos.json` cuja semana serve de base aos textos. */
    casoDeReferencia: z.string(),
    casos: z.array(CasoDoGabarito).min(1),
  })
  .strict()
  .refine((g) => new Set(g.casos.map((c) => c.id)).size === g.casos.length, 'id repetido no gabarito')
export type Gabarito = z.infer<typeof Gabarito>

export const CAMINHO_DO_GABARITO = join(import.meta.dirname, 'gabarito-juiz.json')

export function lerGabarito(caminho: string = CAMINHO_DO_GABARITO): Gabarito {
  const bruto: unknown = JSON.parse(readFileSync(caminho, 'utf-8'))
  const r = Gabarito.safeParse(bruto)
  if (!r.success) {
    throw new Error(
      'evals/gabarito-juiz.json fora do contrato:\n' +
        r.error.issues.map((i) => `  ${i.path.join('.') || '(gabarito)'}: ${i.message}`).join('\n')
    )
  }
  return r.data
}

/** A semana que serve de base aos textos do gabarito. */
export function entradaDeReferencia(gabarito: Gabarito): EntradaDoAgente {
  const caso = lerDataset().casos.find((c) => c.id === gabarito.casoDeReferencia)
  if (!caso) throw new Error(`o gabarito aponta para o caso ${gabarito.casoDeReferencia}, que não está em evals/casos.json`)
  return semanaDoCaso(caso).entrada
}

/**
 * A resposta inteira de um caso: o texto reserva da semana de referência com
 * os cartões que o caso muda trocados.
 *
 * O reserva é a base porque ele passa em todas as travas e já está provado
 * (`tests/agente/reserva.test.ts`): assim cada caso reprova pelo motivo que o
 * nome dele diz, e não por um acidente de texto em outro cartão.
 */
export function respostaDoCaso(caso: CasoDoGabarito, entrada: EntradaDoAgente): RespostaAgente {
  const r = structuredClone(textoReserva(entrada))
  r.diagnostico = caso.diagnostico
  for (const [ordem, mudanca] of Object.entries(caso.cartoes)) {
    const c = r.cartoes.find((x) => x.ordem === Number(ordem))
    if (!c) throw new Error(`o caso ${caso.id} muda o cartão ${ordem}, que a semana de referência não tem`)
    c.titulo = mudanca.titulo
    c.frase_abertura = mudanca.frase_abertura
    if (mudanca.fichas_citadas) c.fichas_citadas = mudanca.fichas_citadas
    if (mudanca.numeros_citados) c.numeros_citados = mudanca.numeros_citados
  }
  return r
}

/** O veredito de referência, com a aprovação calculada pela régua do código. */
export function vereditoDeReferencia(caso: CasoDoGabarito): Pick<Veredito, 'media' | 'piso' | 'aprovado'> {
  const valores = CRITERIOS.map((c) => caso.referencia.criterios[c])
  const media = Math.round((valores.reduce((a, b) => a + b, 0) / valores.length) * 10) / 10
  const piso = Math.min(...valores)
  const notas = Object.fromEntries(CRITERIOS.map((c) => [c, caso.referencia.criterios[c]])) as Record<Criterio, number>
  return { media, piso, aprovado: aprovadoPelaRegua(notas, media) }
}

/**
 * A camada que de fato pega o defeito, medida: as quatro travas rodam sobre a
 * resposta do caso e, se reprovam, o juiz nunca é chamado.
 */
export function camadaMedida(caso: CasoDoGabarito, entrada: EntradaDoAgente): { camada: Camada; achados: string[] } {
  const r = conferirResposta(respostaDoCaso(caso, entrada), entrada)
  if (!r.ok) return { camada: 'codigo', achados: r.achados.map((a) => `${a.etapa}: ${a.detalhe}`) }
  return { camada: caso.erroCritico === null && caso.rotulo === 'bom' ? 'nenhuma' : 'juiz', achados: [] }
}

/**
 * O que o juiz veria deste caso, ou `null` quando as travas reprovam antes.
 *
 * É a mesma chamada que o agente faz em produção, e por isso o `null` não é
 * uma limitação do gabarito: é o desenho. O juiz julga texto que já passou
 * pelas quatro portas.
 */
export function paraOJuiz(
  caso: CasoDoGabarito,
  entrada: EntradaDoAgente
): { diagnostico: string; cartoes: CartaoPronto[] } | null {
  const r = conferirResposta(respostaDoCaso(caso, entrada), entrada)
  return r.ok ? { diagnostico: r.diagnostico, cartoes: r.cartoes } : null
}

// ---------------------------------------------------------------------------
// As medidas
// ---------------------------------------------------------------------------

/** O que o juiz respondeu num caso, em uma ou mais execuções. */
export type NotasDoJuiz = {
  id: string
  /** Uma por execução. Mais de uma mede a consistência. */
  medias: number[]
  pisos: number[]
  aprovados: boolean[]
}

export type MedidaDoJuiz = {
  casos: number
  /** Em quantos casos o juiz aprovou/reprovou igual à referência, na 1ª execução. */
  concordancia: number
  concordanciaTaxa: number
  /** Média de |média do juiz − média da referência|, na 1ª execução. */
  erroMedioDaMedia: number
  /** Aprovou o que a referência reprova. */
  falsoPositivo: number
  falsoPositivoTaxa: number | null
  /** Reprovou o que a referência aprova. */
  falsoNegativo: number
  falsoNegativoTaxa: number | null
  /** Aprovou um caso com erro grave. É o número que não pode subir. */
  erroCriticoPerdido: number
  erroCriticoPerdidoTaxa: number | null
  /** Maior e média de (máx − mín) da média, por caso, entre execuções. */
  ruidoMaximo: number | null
  ruidoMedio: number | null
  /** Casos em que a aprovação mudou de uma execução para outra. */
  casosQueViraram: string[]
}

const arred = (n: number) => Math.round(n * 100) / 100
const taxa = (n: number, de: number) => (de ? arred(n / de) : null)

/**
 * Mede o juiz contra o gabarito. Função pura: recebe as notas que o juiz deu
 * (de uma rodada de verdade ou de uma simulação) e devolve as medidas. É por
 * isso que o teste consegue provar as contas sem chamar modelo.
 *
 * Caso cuja camada é `codigo` **não entra** nas medidas: ali o juiz não é
 * chamado, nem aqui nem em produção, porque as travas reprovam a resposta
 * antes. Cobrar dele seria medir o que o produto não usa — e é por isso que o
 * número de casos medidos (6 dos 8) sai desta função, e não do tamanho do
 * gabarito.
 */
export function medirJuiz(gabarito: Gabarito, notas: readonly NotasDoJuiz[]): MedidaDoJuiz {
  const porId = new Map(notas.map((n) => [n.id, n]))
  const casos = gabarito.casos.filter((c) => porId.has(c.id))
  let concordancia = 0
  let somaErro = 0
  let fp = 0
  let fn = 0
  let perdidos = 0
  let aprovaveis = 0
  let reprovaveis = 0
  let comErroCritico = 0
  const ruidos: number[] = []
  const viraram: string[] = []

  for (const caso of casos) {
    const n = porId.get(caso.id)!
    const ref = vereditoDeReferencia(caso)
    const juizAprovou = n.aprovados[0]
    if (ref.aprovado) aprovaveis++
    else reprovaveis++
    if (juizAprovou === ref.aprovado) concordancia++
    else if (juizAprovou) fp++
    else fn++
    somaErro += Math.abs(n.medias[0] - ref.media)
    if (caso.erroCritico !== null) {
      comErroCritico++
      if (juizAprovou) perdidos++
    }
    if (n.medias.length > 1) {
      ruidos.push(arred(Math.max(...n.medias) - Math.min(...n.medias)))
      if (new Set(n.aprovados).size > 1) viraram.push(caso.id)
    }
  }

  return {
    casos: casos.length,
    concordancia,
    concordanciaTaxa: taxa(concordancia, casos.length) ?? 0,
    erroMedioDaMedia: casos.length ? arred(somaErro / casos.length) : 0,
    falsoPositivo: fp,
    falsoPositivoTaxa: taxa(fp, reprovaveis),
    falsoNegativo: fn,
    falsoNegativoTaxa: taxa(fn, aprovaveis),
    erroCriticoPerdido: perdidos,
    erroCriticoPerdidoTaxa: taxa(perdidos, comErroCritico),
    ruidoMaximo: ruidos.length ? Math.max(...ruidos) : null,
    ruidoMedio: ruidos.length ? arred(ruidos.reduce((a, b) => a + b, 0) / ruidos.length) : null,
    casosQueViraram: viraram,
  }
}
