// lib/db/leitura.ts
//
// A leitura do banco: a junta que a §9 da spec resolve numa coluna de tabela
// ("Fonte de dado") e que nenhum bloco do N1–N10 nomeia. Cada tela nomeia uma
// tabela e uma função do motor; esta camada lê a tabela e entrega **a entrada
// do motor**, no formato que o motor já espera. Nenhuma conta mora aqui.
//
// O que esta camada faz e o que não faz:
//
// - **Lê agregado, nunca cliente.** Toda tabela lida guarda contagem somada.
// - **Soma as semanas e diz quantas somou.** O grão das tabelas é a semana; o
//   motor recebe o acumulado e o número de semanas, porque é o número de
//   semanas que decide entre ler e dizer "ainda não sei" (§4.3, Inv. 2).
// - **Converte `numeric` em número.** O Postgres devolve `numeric` como texto,
//   e o motor lança com texto. A conversão é aqui, num lugar só.
// - **Não escreve texto de tela.** Título, diagnóstico e regra do motor são do
//   agente e da tela, não do banco.
//
// O cliente entra por parâmetro, como o relógio e a semente entram no motor:
// o teste passa o PGlite, a aplicação passa o cliente do Neon. É o mesmo SQL
// nos dois, rodando sobre as mesmas migrations de `drizzle/`.

import type { Distribuicao } from '../motor/cartela'
import type { Mapa } from '../motor/horarios'
import type { EntradaControle } from '../motor/controle'
import type { NumeroNomeado, Periodo } from '../motor/tipos'
import { protegerNumeros } from '../dados/protecao'

/** O mínimo que a leitura precisa de um cliente de banco. O PGlite já cumpre. */
export type ExecutorLeitura = {
  query: <T = unknown>(sql: string, params?: unknown[]) => Promise<{ rows: T[] }>
}

/** `numeric` chega como texto; nulo continua nulo. */
function numero(valor: unknown): number | null {
  if (valor === null || valor === undefined) return null
  const n = typeof valor === 'number' ? valor : Number(valor)
  if (!Number.isFinite(n)) throw new Error(`valor numérico ilegível do banco: ${String(valor)}`)
  return n
}

// ---------------------------------------------------------------------------
// A casa
// ---------------------------------------------------------------------------

/**
 * O identificador da rota é o `id_portal` sem o prefixo. A URL fica legível
 * (`/casa/cantina-do-bairro`) e não expõe o uuid interno; o banco continua
 * identificando a casa só pelo `id_portal`, sem e-mail, nome de pessoa nem
 * telefone (§3.2).
 */
const PREFIXO_PORTAL = 'portal-'

export function slugDaCasa(idPortal: string): string {
  return idPortal.startsWith(PREFIXO_PORTAL) ? idPortal.slice(PREFIXO_PORTAL.length) : idPortal
}

export function idPortalDoSlug(slug: string): string {
  return `${PREFIXO_PORTAL}${slug}`
}

export type CasaLida = {
  /** uuid interno. Só a leitura usa; a tela usa o `slug`. */
  id: string
  slug: string
  nome: string
  /** 0..1, o que o dono digitou. Nulo enquanto não digitou. */
  margem: number | null
  ticketMedio: number | null
  ticketUnidade: 'comanda' | 'pessoa' | null
  /** A permissão de escopo está de pé. Revogada, a casa não tem dado a mostrar. */
  permissaoAtiva: boolean
}

type LinhaCasa = {
  id: string
  id_portal: string
  nome: string
  margem: unknown
  ticket_medio: unknown
  ticket_unidade: 'comanda' | 'pessoa' | null
  permissao_ativa: boolean
}

const SELECT_CASA = `
  select r.id, r.id_portal, r.nome, r.margem, r.ticket_medio, r.ticket_unidade,
         exists (select 1 from permissao p
                  where p.restaurante_id = r.id and p.revogada_em is null) as permissao_ativa
    from restaurante r`

function casaDaLinha(l: LinhaCasa): CasaLida {
  return {
    id: l.id,
    slug: slugDaCasa(l.id_portal),
    nome: l.nome,
    margem: numero(l.margem),
    ticketMedio: numero(l.ticket_medio),
    ticketUnidade: l.ticket_unidade,
    permissaoAtiva: l.permissao_ativa
  }
}

/** As casas que entram pelo Portal, em ordem de nome. É a fonte da tela `/`. */
export async function listarCasas(db: ExecutorLeitura): Promise<CasaLida[]> {
  const r = await db.query<LinhaCasa>(`${SELECT_CASA} where r.id_portal is not null order by r.nome`)
  return r.rows.map(casaDaLinha)
}

/** A casa da rota, ou `null` quando o slug não é de casa nenhuma. */
export async function casaPorSlug(db: ExecutorLeitura, slug: string): Promise<CasaLida | null> {
  const r = await db.query<LinhaCasa>(`${SELECT_CASA} where r.id_portal = $1`, [idPortalDoSlug(slug)])
  return r.rows[0] ? casaDaLinha(r.rows[0]) : null
}

// ---------------------------------------------------------------------------
// Cartela — tela /casa/[id]/cartela, para `lerCartela` e `trocarCartela`
// ---------------------------------------------------------------------------

/** A cartela ligada na casa. Sem cartela ligada, a leitura devolve `null`. */
export type CartelaLida = {
  totalSelos: number
  selosBoasVindas: number
  validadeDias: number | null
  /** O prêmio, em palavras do dono. Nulo se a casa não disse. */
  recompensa: string | null
  /** Da semana pedida. Vazia quando a casa ainda não tem cartela começada. */
  distribuicao: Distribuicao
  vencendoEm7Dias: number
}

/**
 * A cartela ligada e a distribuição de selos da semana. A distribuição é
 * retrato, não soma: quantos clientes estão em cada selo **naquela** semana.
 * Por isso ela não acumula semanas, ao contrário do mapa de horários.
 */
export async function lerCartelaDaCasa(
  db: ExecutorLeitura,
  restauranteId: string,
  semanaIso: string
): Promise<CartelaLida | null> {
  const b = await db.query<{
    total_selos: number
    selos_boas_vindas: number | null
    validade_dias: number | null
    recompensa: string | null
  }>(
    `select total_selos, selos_boas_vindas, validade_dias, recompensa from beneficio
      where restaurante_id = $1 and tipo = 'cartela' and ativo
      order by criado_em desc limit 1`,
    [restauranteId]
  )
  const cartela = b.rows[0]
  if (!cartela) return null

  const d = await db.query<{ selos: number; clientes: number; vencendo_em_7_dias: number }>(
    `select selos, clientes, vencendo_em_7_dias from selos_distribuicao
      where restaurante_id = $1 and semana_iso = $2
      order by selos`,
    [restauranteId, semanaIso]
  )
  return {
    totalSelos: cartela.total_selos,
    selosBoasVindas: cartela.selos_boas_vindas ?? 0,
    validadeDias: cartela.validade_dias,
    recompensa: cartela.recompensa,
    distribuicao: d.rows.map((x) => ({ selos: x.selos, clientes: x.clientes })),
    vencendoEm7Dias: d.rows.reduce((s, x) => s + x.vencendo_em_7_dias, 0)
  }
}

// ---------------------------------------------------------------------------
// Horários — tela /casa/[id]/horarios, para `lerHorarios`
// ---------------------------------------------------------------------------

export type HorariosLidos = {
  /** Check-ins somados nas semanas, por turno, como `lerHorarios` pede. */
  mapa: Mapa
  /** Quantas semanas o mapa somou. Zero quando a casa ainda não tem check-in. */
  semanas: number
}

/**
 * O mapa de horários acumulado até a semana pedida, inclusive. A semana ISO se
 * compara como texto (`2026-W09` < `2026-W49`) porque o formato tem largura
 * fixa.
 */
export async function lerHorariosDaCasa(
  db: ExecutorLeitura,
  restauranteId: string,
  ateSemanaIso: string
): Promise<HorariosLidos> {
  const m = await db.query<{ dia_semana: number; periodo: Periodo; checkins: unknown }>(
    `select dia_semana, periodo, sum(checkins) as checkins from checkin_turno
      where restaurante_id = $1 and semana_iso <= $2
      group by dia_semana, periodo
      order by periodo, dia_semana`,
    [restauranteId, ateSemanaIso]
  )
  const s = await db.query<{ n: number }>(
    `select count(distinct semana_iso)::int as n from checkin_turno
      where restaurante_id = $1 and semana_iso <= $2`,
    [restauranteId, ateSemanaIso]
  )
  return {
    mapa: m.rows.map((x) => ({
      diaSemana: x.dia_semana,
      periodo: x.periodo,
      checkins: numero(x.checkins) ?? 0
    })),
    semanas: s.rows[0]?.n ?? 0
  }
}

// ---------------------------------------------------------------------------
// Sua semana — tela /casa/[id]
// ---------------------------------------------------------------------------

export type AcaoLida = {
  id: string
  /** A semana em que a ação foi proposta. */
  semanaIso: string
  ordem: number
  frente: 'cartela' | 'horario_vazio' | 'salao' | 'retorno'
  autonomia: 'ia_sozinha' | 'dono_decide'
  fraseAbertura: string
  fichasCitadas: string[]
  numerosCitados: string[]
  /** O dicionário de números nomeados que o texto usou, como foi gravado. */
  numeros: Record<string, unknown>
  fonteTexto: string
  versaoPrompt: string
  decisao: 'aprovada' | 'ajustada' | 'recusada' | 'pendente'
  /** O que o dono montou no editor, quando ajustou. A forma é conferida na tela. */
  ajusteDoDono: unknown
  beneficioProposto: unknown
  /** O benefício que a ação ligou, quando ligou algum. */
  beneficioId: string | null
  /** Título do cartão. Nulo nas ações gravadas antes da migration 0002. */
  titulo: string | null
  /** A frase de diagnóstico da semana, repetida em cada ação da semana. */
  diagnostico: string | null
  /** O modelo que escreveu o texto; nulo quando o texto é reserva. */
  modelo: string | null
  /** A variante da frente (ex.: `perto_do_premio`, `troca`). Nula antes da 0003. */
  variante: string | null
  /** A versão do cálculo que montou a ação (`VERSAO_MOTOR`). */
  versaoMotor: string | null
  /** sha256 da entrada do agente: recalculável a partir do banco. */
  hashEntrada: string | null
}

type LinhaAcao = {
  id: string
  semana_iso: string
  ordem: number
  frente: AcaoLida['frente']
  autonomia: AcaoLida['autonomia']
  frase_abertura: string
  fichas_citadas: string[]
  numeros_citados: string[]
  numeros: Record<string, unknown>
  fonte_texto: string
  versao_prompt: string
  decisao: AcaoLida['decisao']
  ajuste_do_dono: unknown
  beneficio_proposto: unknown
  beneficio_id: string | null
  titulo: string | null
  diagnostico: string | null
  modelo: string | null
  variante: string | null
  versao_motor: string | null
  hash_entrada: string | null
}

const SELECT_ACAO = `
  select id, semana_iso, ordem, frente, autonomia, frase_abertura, fichas_citadas,
         numeros_citados, numeros, fonte_texto, versao_prompt, decisao,
         ajuste_do_dono, beneficio_proposto, beneficio_id, titulo, diagnostico, modelo,
         variante, versao_motor, hash_entrada
    from acao`

function acaoDaLinha(l: LinhaAcao): AcaoLida {
  return {
    id: l.id,
    semanaIso: l.semana_iso,
    ordem: l.ordem,
    frente: l.frente,
    autonomia: l.autonomia,
    fraseAbertura: l.frase_abertura,
    fichasCitadas: l.fichas_citadas,
    numerosCitados: l.numeros_citados,
    // Etapa "anonimizar" na leitura: contagem pequena de cliente sai como
    // "menos de 5" antes de chegar a qualquer tela (lib/dados/protecao.ts).
    numeros: protegerNumeros(l.numeros as Record<string, NumeroNomeado>),
    fonteTexto: l.fonte_texto,
    versaoPrompt: l.versao_prompt,
    decisao: l.decisao,
    ajusteDoDono: l.ajuste_do_dono,
    beneficioProposto: l.beneficio_proposto,
    beneficioId: l.beneficio_id,
    titulo: l.titulo,
    diagnostico: l.diagnostico,
    modelo: l.modelo,
    variante: l.variante,
    versaoMotor: l.versao_motor,
    hashEntrada: l.hash_entrada
  }
}

/** As ações da semana, na ordem do motor (1..3). Vazia quando a semana não foi montada. */
export async function lerAcoesDaSemana(
  db: ExecutorLeitura,
  restauranteId: string,
  semanaIso: string
): Promise<AcaoLida[]> {
  const r = await db.query<LinhaAcao>(
    `${SELECT_ACAO} where restaurante_id = $1 and semana_iso = $2 order by ordem`,
    [restauranteId, semanaIso]
  )
  return r.rows.map(acaoDaLinha)
}

// ---------------------------------------------------------------------------
// Resultados — tela /casa/[id]/resultados, para `estimarF` e `valorFinal`
// ---------------------------------------------------------------------------

/**
 * O benefício como componente, do jeito que a casa o configurou. É o que a
 * tela monta em `EntradaBeneficio`, junto com o ticket e a margem da casa.
 */
export type BeneficioLido = {
  id: string
  tipo: 'cupom' | 'cashback' | 'cartela' | 'item_gratis' | 'cortesia' | 'leve2pague1'
  /** R$, ou percentual no cashback (10 é 10%). */
  valor: number | null
  minimoPedido: number | null
  /** 0 é domingo. */
  diasSemana: number[]
  periodo: 'almoco' | 'jantar' | 'dia_todo'
  tetoResgatesSemana: number
  /** O c da §4.4, em R$ por resgate. */
  custoUnitario: number
  ativo: boolean
}

export type ResultadoLido = {
  acao: AcaoLida
  /** A entrada de `estimarF`, somada nas semanas em que o controle acumulou. */
  controle: Required<EntradaControle>
  /** O benefício medido. Nulo quando a ação não ligou benefício (o display, por exemplo). */
  beneficio: BeneficioLido | null
}

/**
 * As ações da casa que já têm grupo de controle, com os dois grupos somados em
 * todas as semanas e o benefício que a ação ligou. Com o benefício, o ticket e
 * a margem da casa, a tela tem tudo o que `contaDoBeneficio` e `valorFinal`
 * pedem.
 */
export async function lerResultadosDaCasa(
  db: ExecutorLeitura,
  restauranteId: string
): Promise<ResultadoLido[]> {
  const r = await db.query<
    LinhaAcao & {
      elegiveis_tratados: unknown
      visitas_tratados: unknown
      elegiveis_controle: unknown
      visitas_controle: unknown
      resgates: unknown
      semanas: number
    }
  >(
    `select a.id, a.semana_iso, a.ordem, a.frente, a.autonomia, a.frase_abertura,
            a.fichas_citadas, a.numeros_citados, a.numeros, a.fonte_texto, a.versao_prompt,
            a.decisao, a.beneficio_proposto, a.beneficio_id,
            sum(rc.elegiveis_tratados) as elegiveis_tratados,
            sum(rc.visitas_tratados)   as visitas_tratados,
            sum(rc.elegiveis_controle) as elegiveis_controle,
            sum(rc.visitas_controle)   as visitas_controle,
            sum(rc.resgates)           as resgates,
            count(distinct rc.semana_iso)::int as semanas
       from acao a
       join resultado_controle rc on rc.acao_id = a.id
      where a.restaurante_id = $1
      group by a.id
      order by a.semana_iso, a.ordem`,
    [restauranteId]
  )
  const ids = r.rows.map((l) => l.beneficio_id).filter((x): x is string => x !== null)
  const beneficios = new Map<string, BeneficioLido>()
  if (ids.length > 0) {
    const b = await db.query<{
      id: string
      tipo: BeneficioLido['tipo']
      valor: unknown
      minimo_pedido: unknown
      dias_semana: number[]
      periodo: BeneficioLido['periodo']
      teto_resgates_semana: number
      custo_unitario: unknown
      ativo: boolean
    }>(
      `select id, tipo, valor, minimo_pedido, dias_semana, periodo, teto_resgates_semana,
              custo_unitario, ativo
         from beneficio where id = any($1::uuid[])`,
      [ids]
    )
    for (const x of b.rows) {
      beneficios.set(x.id, {
        id: x.id,
        tipo: x.tipo,
        valor: numero(x.valor),
        minimoPedido: numero(x.minimo_pedido),
        diasSemana: x.dias_semana,
        periodo: x.periodo,
        tetoResgatesSemana: x.teto_resgates_semana,
        custoUnitario: numero(x.custo_unitario) ?? 0,
        ativo: x.ativo
      })
    }
  }

  return r.rows.map((l) => ({
    acao: acaoDaLinha(l),
    beneficio: l.beneficio_id ? beneficios.get(l.beneficio_id) ?? null : null,
    controle: {
      elegiveisTratados: numero(l.elegiveis_tratados) ?? 0,
      visitasTratados: numero(l.visitas_tratados) ?? 0,
      elegiveisControle: numero(l.elegiveis_controle) ?? 0,
      visitasControle: numero(l.visitas_controle) ?? 0,
      resgates: numero(l.resgates) ?? 0,
      semanasAcumuladas: l.semanas
    }
  }))
}
