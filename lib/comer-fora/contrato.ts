// lib/comer-fora/contrato.ts
//
// O contrato de entrada das três rotas. Fonte da verdade:
// docs/spec-api-conexao-comer-fora.md §4 e §7.
//
// Dois princípios, que valem em todos os schemas daqui:
//
// 1. **Estrito.** Campo desconhecido é recusado, não ignorado. Um parâmetro
//    digitado errado tem que doer na hora, e não virar silêncio — foi para
//    isso que a validação por tipo entrou.
// 2. **Nenhum campo para pessoa.** Não existe `clienteId`, `telefone`,
//    `email`, `nome` nem `cpf` em schema nenhum deste arquivo. Como o schema
//    é estrito, não há onde escrever dado pessoal (spec §9, barreira 1).

import { z } from 'zod'

import { SemanaIso } from '../dados/contrato'
import type { TipoDeAcao } from './tipos'

/** O mesmo slug público das telas. Nunca id interno. */
const Slug = z.string().regex(/^[a-z0-9-]{1,60}$/, 'slug fora do formato público da casa')

const contagem = z.number().int().nonnegative()

const Periodo = z.enum(['almoco', 'jantar'])

// ---------------------------------------------------------------------------
// §4 — os parâmetros de cada tipo de ação
// ---------------------------------------------------------------------------

/**
 * Espelha `AjusteDoBeneficio` de `lib/db/decisao.ts`, campo a campo, e não por
 * acaso: **esse é o único lugar do produto onde os parâmetros operacionais de
 * uma ação existem de verdade.** Um schema com, digamos, `percentualDesconto`
 * obrigaria quem publica a inventar o número na hora do clique — e número sem
 * origem não entra em lugar nenhum deste projeto.
 */
const CupomEmHorario = z
  .object({
    tipo: z.enum(['cupom', 'cashback', 'item_gratis', 'cortesia', 'leve2pague1']),
    valor: z.number().positive().max(10_000),
    minimoPedido: z.number().positive().max(10_000).nullable(),
    tetoResgatesSemana: z.number().int().min(1).max(10_000),
    validadeDias: z.number().int().min(1).max(365),
    periodo: z.enum(['almoco', 'jantar', 'dia_todo']),
    diasSemana: z
      .array(z.number().int().min(0).max(6))
      .min(1)
      .max(7)
      .refine((d) => new Set(d).size === d.length, 'dia repetido'),
  })
  .strict()

const MensagemPertoDoPremio = z
  .object({
    selosFaltando: z.number().int().min(1).max(3),
    // O limite de 500 é o mesmo de `lib/privacidade/texto-livre.ts`: texto
    // longo é mais lugar para dado pessoal se esconder.
    texto: z.string().min(10).max(500),
  })
  .strict()

/**
 * Espelha `AjusteDaCartela`, pelo mesmo motivo do cupom. `seloInicial` é
 * anulável porque o ajuste é parcial: o dono pode mexer só na meta.
 */
const TrocaDeCartela = z
  .object({
    metaCartela: z.number().int().min(1).max(50),
    seloInicial: z.number().int().min(0).max(50).nullable(),
  })
  .strict()
  .refine(
    (p) => p.seloInicial === null || p.seloInicial < p.metaCartela,
    'selo inicial precisa ser menor que a meta da cartela'
  )

const DisplayNoSalao = z
  .object({
    peca: z.enum(['mesa', 'balcao', 'vitrine']),
    quantidade: z.number().int().min(1).max(50),
  })
  .strict()

/**
 * Os campos que todo pedido tem, qualquer que seja o tipo. Entram em cada
 * variante por composição, e não por interseção com a união: interseção de
 * dois objetos estritos recusa os campos do outro lado, porque cada um deles
 * é conferido sozinho.
 */
const COMUNS = {
  slug: Slug,
  ordem: z.number().int().min(1).max(3),
  chaveDeIdempotencia: z.string().min(8).max(120),
}

/**
 * União discriminada por `tipo`: é ela que faz "parâmetro de outro tipo" ser
 * recusado. Sem o discriminante, um corpo de cupom passaria como troca de
 * cartela com campos sobrando.
 */
export const PedidoDePublicacao = z.discriminatedUnion('tipo', [
  z.object({ ...COMUNS, tipo: z.literal('cupom_em_horario'), parametros: CupomEmHorario }).strict(),
  z
    .object({ ...COMUNS, tipo: z.literal('mensagem_perto_do_premio'), parametros: MensagemPertoDoPremio })
    .strict(),
  z.object({ ...COMUNS, tipo: z.literal('troca_de_cartela'), parametros: TrocaDeCartela }).strict(),
  z.object({ ...COMUNS, tipo: z.literal('display_no_salao'), parametros: DisplayNoSalao }).strict(),
])

export type PedidoDePublicacao = z.infer<typeof PedidoDePublicacao>

// ---------------------------------------------------------------------------
// §7 — o caminho de volta
// ---------------------------------------------------------------------------

/** Uma semana tem sete dias e dois turnos: nunca mais de catorze linhas. */
const MAXIMO_DE_LINHAS = 14

const LinhaDeEvento = z
  .object({
    data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'data fora do formato AAAA-MM-DD'),
    periodo: Periodo,
    elegiveisTratados: contagem,
    visitasTratados: contagem,
    elegiveisControle: contagem,
    visitasControle: contagem,
    resgates: contagem,
  })
  .strict()

export const PacoteDeEventos = z
  .object({
    acaoId: z.string().regex(/^acao_[0-9a-f]{12}$/, 'identificador de ação fora do formato'),
    semanaIso: SemanaIso,
    dias: z.array(LinhaDeEvento).min(1).max(MAXIMO_DE_LINHAS),
  })
  .strict()
  .refine(
    (p) => new Set(p.dias.map((d) => `${d.data}|${d.periodo}`)).size === p.dias.length,
    'par dia e turno repetido'
  )

export type PacoteDeEventos = z.infer<typeof PacoteDeEventos>

export type ProblemaDoPedido = { campo: string; problema: string }

/**
 * Traduz o erro do Zod para a mesma forma que `lib/dados/contrato.ts` já usa
 * (`campo` e `problema`), e reúne todos, não só o primeiro: quem chama corrige
 * de uma vez.
 */
export function problemasDoZod(erro: z.ZodError): ProblemaDoPedido[] {
  return erro.issues.map((i) => ({
    campo: i.path.length > 0 ? i.path.join('.') : '(corpo)',
    problema: i.message,
  }))
}

export type TipoConhecido = TipoDeAcao
