// lib/db/decisao.ts
//
// A escrita da decisão do dono: aprovar, ajustar ou recusar uma ação da
// semana, e o "recomeçar demonstração" que devolve a semana para pendente.
//
// O que esta camada garante:
//
// - **Decidir é uma vez só.** O `update` só pega ação com `decisao =
//   'pendente'`. Clicar duas vezes, ou duas abas ao mesmo tempo, não troca a
//   primeira decisão pela segunda: a segunda volta `gravou: false`.
// - **Ajuste só do que o dono pode ajustar.** `ajuste_do_dono` é a cartela
//   (`Partial<BeneficioCfg>`) ou o benefício inteiro do editor, validado com
//   Zod antes de chegar ao banco. Campo
//   desconhecido, número fora da faixa ou ajuste vazio são barrados aqui; o
//   banco nunca recebe jsonb que o motor não saberia ler.
// - **Sem permissão, nada se escreve.** Mesma regra da leitura (§3.2): a
//   permissão revogada apaga as ações, e mesmo que sobrasse alguma, o
//   `update` exige a permissão de pé na mesma instrução.
// - **Recomeçar não toca o passado.** Só a semana pedida volta para pendente,
//   e ação que já tem resultado medido (`resultado_controle`) nunca volta:
//   são as ações aprovadas de semanas anteriores que a tela de Resultados lê.
//
// O cliente entra por parâmetro, como em `leitura.ts`: o teste passa o PGlite,
// a aplicação passa o cliente do Neon.

import { z } from 'zod'
import type { BeneficioCfg } from './schema'
import type { ExecutorLeitura } from './leitura'

export type Decisao = 'aprovada' | 'ajustada' | 'recusada'

/** A semana ISO de largura fixa, como o banco guarda (`2026-W49`). */
const SEMANA_ISO = /^\d{4}-W\d{2}$/

/**
 * O ajuste da cartela: qualquer subconjunto do `BeneficioCfg`, com pelo menos
 * um campo, e nenhum campo que o `BeneficioCfg` não tenha.
 */
export const AjusteDaCartela = z
  .strictObject({
    // Só a forma de um id: letra, número, '_' e '-'. Um texto livre aqui iria
    // para o banco sem passar pelo filtro de dado pessoal.
    pratoRecompensaId: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/).nullable(),
    metaCartela: z.number().int().min(1).max(50),
    seloInicial: z.number().int().min(0).max(50),
    limiteCanibalizacao: z.number().min(0).max(1),
    custoDoisPorUmPorVisita: z.number().min(0).max(10_000)
  } satisfies Record<keyof BeneficioCfg, z.ZodType>)
  .partial()
  .refine((a) => Object.keys(a).length > 0, { message: 'ajuste vazio' })
  .refine((a) => a.seloInicial === undefined || a.metaCartela === undefined || a.seloInicial < a.metaCartela, {
    message: 'selo inicial precisa ser menor que a meta da cartela'
  })

/**
 * O ajuste do benefício de horário ou de retorno, como o editor monta: o
 * benefício inteiro, porque o dono vê e aprova o conjunto, e não um campo solto.
 */
export const AjusteDoBeneficio = z.strictObject({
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
    .refine((d) => new Set(d).size === d.length, { message: 'dia repetido' })
})

export type AjusteDoBeneficio = z.infer<typeof AjusteDoBeneficio>

/** O que o dono pode ajustar: a cartela, ou o benefício inteiro. */
export const AjusteDoDono = z.union([AjusteDaCartela, AjusteDoBeneficio])

export type AjusteDoDono = Partial<BeneficioCfg> | AjusteDoBeneficio

export type PedidoDeDecisao = {
  restauranteId: string
  semanaIso: string
  /** 1..3, a ordem do motor. */
  ordem: number
  decisao: Decisao
  /** Só com `decisao: 'ajustada'`, e obrigatório nela. */
  ajuste?: unknown
}

export type ResultadoDaDecisao =
  | { gravou: true; acaoId: string }
  | {
      gravou: false
      motivo:
        | 'pedido_invalido'
        | 'ajuste_invalido'
        | 'sem_permissao'
        | 'acao_inexistente'
        | 'ja_decidida'
      detalhe?: string
    }

const PedidoValido = z.object({
  restauranteId: z.uuid(),
  semanaIso: z.string().regex(SEMANA_ISO),
  ordem: z.number().int().min(1).max(3),
  decisao: z.enum(['aprovada', 'ajustada', 'recusada'])
})

/**
 * Grava a decisão do dono numa ação pendente. Devolve se gravou; quando não
 * gravou, diz por quê, para a tela responder em linguagem de dono.
 */
export async function decidirAcao(db: ExecutorLeitura, pedido: PedidoDeDecisao): Promise<ResultadoDaDecisao> {
  const p = PedidoValido.safeParse(pedido)
  if (!p.success) return { gravou: false, motivo: 'pedido_invalido', detalhe: p.error.message }
  const { restauranteId, semanaIso, ordem, decisao } = p.data

  let ajuste: AjusteDoDono | null = null
  if (decisao === 'ajustada') {
    const a = AjusteDoDono.safeParse(pedido.ajuste)
    if (!a.success) return { gravou: false, motivo: 'ajuste_invalido', detalhe: a.error.message }
    ajuste = a.data
  } else if (pedido.ajuste !== undefined) {
    return { gravou: false, motivo: 'ajuste_invalido', detalhe: 'ajuste só acompanha a decisão ajustada' }
  }

  const r = await db.query<{ id: string }>(
    `update acao a
        set decisao = $4, ajuste_do_dono = $5::jsonb, decidida_em = now()
      where a.restaurante_id = $1 and a.semana_iso = $2 and a.ordem = $3
        and a.decisao = 'pendente'
        and exists (select 1 from permissao p
                     where p.restaurante_id = a.restaurante_id and p.revogada_em is null)
      returning a.id`,
    [restauranteId, semanaIso, ordem, decisao, ajuste === null ? null : JSON.stringify(ajuste)]
  )
  if (r.rows[0]) return { gravou: true, acaoId: r.rows[0].id }

  // Não gravou: descobre por quê, sem escrever nada.
  const d = await db.query<{ permissao_ativa: boolean; decisao: string | null }>(
    `select exists (select 1 from permissao p
                     where p.restaurante_id = $1 and p.revogada_em is null) as permissao_ativa,
            (select decisao::text from acao
              where restaurante_id = $1 and semana_iso = $2 and ordem = $3) as decisao`,
    [restauranteId, semanaIso, ordem]
  )
  const linha = d.rows[0]
  if (!linha?.permissao_ativa) return { gravou: false, motivo: 'sem_permissao' }
  if (linha.decisao === null) return { gravou: false, motivo: 'acao_inexistente' }
  return { gravou: false, motivo: 'ja_decidida' }
}

export type PedidoDeDesfazer = Omit<PedidoDeDecisao, 'decisao' | 'ajuste'>

/**
 * O "desfazer" da §7.3: uma ação decidida volta para pendente enquanto nada
 * saiu pelo Comer Fora. Ação com resultado medido já saiu, então não volta.
 * Devolve se voltou.
 */
export async function desfazerDecisao(db: ExecutorLeitura, pedido: PedidoDeDesfazer): Promise<boolean> {
  const p = PedidoValido.omit({ decisao: true }).safeParse(pedido)
  if (!p.success) return false
  const { restauranteId, semanaIso, ordem } = p.data
  const r = await db.query<{ id: string }>(
    `update acao a
        set decisao = 'pendente', ajuste_do_dono = null, decidida_em = null
      where a.restaurante_id = $1 and a.semana_iso = $2 and a.ordem = $3
        and a.decisao <> 'pendente'
        and not exists (select 1 from resultado_controle rc where rc.acao_id = a.id)
        and exists (select 1 from permissao p
                     where p.restaurante_id = a.restaurante_id and p.revogada_em is null)
      returning a.id`,
    [restauranteId, semanaIso, ordem]
  )
  return r.rows.length > 0
}

/**
 * Devolve para pendente as ações decididas **da semana pedida**, em todas as
 * casas com permissão de pé, zerando o ajuste e a data. É o botão
 * "recomeçar demonstração": quem abre o link depois não vê a decisão de quem
 * clicou antes.
 *
 * Ação de outra semana não entra no `where`, e ação com resultado medido não
 * volta nem que a semana pedida seja a dela. Devolve quantas voltaram.
 */
export async function recomecarDemonstracao(db: ExecutorLeitura, semanaIso: string): Promise<number> {
  if (!SEMANA_ISO.test(semanaIso)) throw new Error(`semana ISO inválida: ${semanaIso}`)
  const r = await db.query<{ id: string }>(
    `update acao a
        set decisao = 'pendente', ajuste_do_dono = null, decidida_em = null
      where a.semana_iso = $1
        and a.decisao <> 'pendente'
        and not exists (select 1 from resultado_controle rc where rc.acao_id = a.id)
        and exists (select 1 from permissao p
                     where p.restaurante_id = a.restaurante_id and p.revogada_em is null)
      returning a.id`,
    [semanaIso]
  )
  return r.rows.length
}
