// lib/agente/semana-da-casa.ts
//
// Da casa para a entrada do agente: lê o banco, monta a `LeituraDaCasa`,
// deixa o motor eleger as frentes e junta, para cada cartão, os números
// nomeados e as fichas.
//
// O miolo é puro (`montarSemana`), e a leitura do banco fica separada
// (`lerDadosDaCasa`), para que o teste do agente rode sem banco e o teste do
// banco prove que a leitura chega no mesmo lugar.
//
// O que a spec não diz, e foi decidido aqui, vai marcado [INFERÊNCIA].

import { contaDoBeneficio } from '../motor/beneficio'
import { lerCartela } from '../motor/cartela'
import type { Distribuicao } from '../motor/cartela'
import { ELEGIVEIS_MINIMOS_NO_CONTROLE, estimarF, valorFinal, veredito } from '../motor/controle'
import type { EntradaControle } from '../motor/controle'
import { lerHorarios } from '../motor/horarios'
import type { Mapa } from '../motor/horarios'
import { nomear } from '../motor/numeros'
import { SEMANAS_MINIMAS_DE_MAPA } from '../motor/padroes'
import { PERTO_DO_PREMIO_MINIMO, elegerFrentes } from '../motor/semana'
import type { FrenteElegivel, Frente, LeituraDaCasa } from '../motor/semana'
import type { NumeroNomeado, TipoBeneficio } from '../motor/tipos'
import type { CasaLida, ExecutorLeitura } from '../db/leitura'
import { lerCartelaDaCasa, lerHorariosDaCasa, lerResultadosDaCasa } from '../db/leitura'
import { fichasPara } from './fichas'
import { conferirContrato } from '../dados/contrato'
import type { ProblemaDoDado } from '../dados/contrato'
import { protegerNumeros } from '../dados/protecao'
import { quemDecide } from './humano'
import type { CartaoDaEntrada, EntradaDoAgente, Variante } from './prompt'

/**
 * O cupom que a frente de horário vazio propõe. É proposta, não benefício
 * ligado: o dono aprova, ajusta ou recusa. O teto é o que dá o pior caso
 * antes do botão de aprovar (§7.2).
 *
 * [INFERÊNCIA] A spec não fixa o cupom da proposta. Estes são os valores da
 * proposta final e dos mocks da tela, e entram só como número nomeado.
 */
export const CUPOM_DA_SEMANA = { valor: 15, minimoPedido: 60, tetoResgatesSemana: 30 } as const

/**
 * `cenarioF` é escolha do dono no controle deslizante, e o agente nunca
 * escolhe (§4.4). `contaDoBeneficio` exige um; o número que depende dele,
 * `beneficio_cenario_semana`, sai do dicionário antes de chegar ao agente.
 */
const CENARIO_NEUTRO = 0.5

export type BeneficioDoHistorico = {
  tipo: TipoBeneficio
  valor: number | null
  minimoPedido: number | null
  tetoResgatesSemana: number
  /** O c da §4.4, em R$ por resgate. */
  custoUnitario: number
}

/** Uma ação já medida: a frente, o benefício e o controle semana a semana. */
export type HistoricoDeAcao = {
  frente: Frente
  beneficio: BeneficioDoHistorico | null
  /** Em ordem de semana. Cada item é a semana, não o acumulado. */
  semanas: Omit<EntradaControle, 'semanasAcumuladas'>[]
}

export type DadosDaCasa = {
  margem: number | null
  ticket: { valor: number; unidade: 'pessoa' | 'comanda' } | null
  cartela: {
    totalSelos: number
    selosBoasVindas: number
    distribuicao: Distribuicao
    vencendoEm7Dias: number
  } | null
  /**
   * [INFERÊNCIA] Não há coluna para "decidiu sobre a troca". Conta como
   * decidida quando a casa já decidiu uma ação de cartela em semana anterior
   * (aprovou, ajustou ou recusou): a proposta não volta toda semana.
   */
  decidiuSobreTroca: boolean
  horarios: { mapa: Mapa; semanas: number }
  /** [INFERÊNCIA] Sem coluna ainda: `null`, "o dono não marcou". */
  usaDisplay: boolean | null
  historico: HistoricoDeAcao[]
}

// ---------------------------------------------------------------------------
// Contas do benefício
// ---------------------------------------------------------------------------

function ticketPorPessoa(dados: DadosDaCasa): number | null {
  // Ticket por comanda não é convertido às escondidas (Inv. 5): sem ticket
  // por pessoa, a conta do benefício não sai e o cartão vai sem ela.
  return dados.ticket?.unidade === 'pessoa' ? dados.ticket.valor : null
}

function contaDe(b: BeneficioDoHistorico, dados: DadosDaCasa) {
  const ticket = ticketPorPessoa(dados)
  if (ticket === null || dados.margem === null || b.tipo === 'cartela') return null
  const r = contaDoBeneficio({
    tipo: b.tipo,
    valor: b.valor ?? 0,
    minimoPedido: b.minimoPedido,
    ticket: { valor: ticket, unidade: 'pessoa' },
    margem: dados.margem,
    tetoSemana: b.tetoResgatesSemana,
    cenarioF: CENARIO_NEUTRO,
    custoItem: b.custoUnitario,
  })
  const { beneficio_cenario_semana: _escolhaDoDono, ...numeros } = r.numeros
  return { ...r, numeros }
}

/**
 * Semanas seguidas, contando da mais recente para trás, em que o veredito do
 * acumulado foi "abaixo do equilíbrio". É a entrada da parada da §7.2, lida do
 * histórico do banco e não de um campo que alguém teria de lembrar de marcar.
 */
export function semanasAbaixoDoEquilibrio(h: HistoricoDeAcao, dados: DadosDaCasa): number {
  if (!h.beneficio) return 0
  const conta = contaDe(h.beneficio, dados)
  if (!conta) return 0
  const vereditos: string[] = []
  const acumulado = { elegiveisTratados: 0, visitasTratados: 0, elegiveisControle: 0, visitasControle: 0, resgates: 0 }
  h.semanas.forEach((s, i) => {
    acumulado.elegiveisTratados += s.elegiveisTratados
    acumulado.visitasTratados += s.visitasTratados
    acumulado.elegiveisControle += s.elegiveisControle
    acumulado.visitasControle += s.visitasControle
    acumulado.resgates += s.resgates
    const { f } = estimarF({ ...acumulado, semanasAcumuladas: i + 1 })
    vereditos.push(veredito(f, conta.equilibrioF))
  })
  let n = 0
  for (let i = vereditos.length - 1; i >= 0 && vereditos[i] === 'abaixo_do_equilibrio'; i--) n++
  return n
}

// ---------------------------------------------------------------------------
// A semana
// ---------------------------------------------------------------------------

export type SemanaMontada = {
  leitura: LeituraDaCasa
  eleitas: FrenteElegivel[]
  entrada: EntradaDoAgente
  /**
   * O que o contrato do dado reprovou (lib/dados/contrato.ts). Com problema,
   * a semana sai sem cartão: o produto diz "ainda não sei" em vez de calcular
   * em cima de dado quebrado.
   */
  problemasDoDado: ProblemaDoDado[]
}

/** A leitura de uma casa cujo dado não passou no contrato: nenhum gatilho ligado. */
const LEITURA_SEM_DADO: LeituraDaCasa = {
  cartela: { total: 0, aUmDoPremio: 0, vencendoEm7Dias: 0, temSeloBoasVindas: true, decidiuSobreTroca: true },
  horarios: { vazios: [], semanasFaltantes: SEMANAS_MINIMAS_DE_MAPA },
  salao: { usaDisplay: true },
  beneficios: [],
}

/** A parte da leitura da casa que vem dos horários, com o caso sem check-in. */
function lerMapa(dados: DadosDaCasa) {
  if (dados.horarios.mapa.length === 0 || dados.horarios.semanas < 1) {
    return {
      vazios: [],
      numeros: {
        horarios_semanas_faltantes: nomear(
          'horarios_semanas_faltantes',
          SEMANAS_MINIMAS_DE_MAPA,
          'semana',
          0,
          'semanas de check-ins que ainda faltam para ler o mapa'
        ),
      } as Record<string, NumeroNomeado>,
      faltantes: SEMANAS_MINIMAS_DE_MAPA,
    }
  }
  const h = lerHorarios(dados.horarios.mapa, dados.horarios.semanas)
  return { vazios: h.vazios, numeros: h.numeros, faltantes: h.numeros.horarios_semanas_faltantes.valor }
}

/**
 * Monta a semana de uma casa. `hoje` (AAAA-MM-DD) tira as fichas vencidas do
 * que vai ao agente; nada aqui lê o relógio.
 */
export function montarSemana(dados: DadosDaCasa, hoje: string): SemanaMontada {
  // Etapa "validar": dado fora do contrato não entra no motor.
  const contrato = conferirContrato(dados)
  if (!contrato.valido) {
    return {
      leitura: LEITURA_SEM_DADO,
      eleitas: [],
      entrada: { cartoes: [], numerosDaCasa: {} },
      problemasDoDado: contrato.problemas,
    }
  }

  const cartela = dados.cartela
    ? lerCartela(dados.cartela.distribuicao, dados.cartela.totalSelos)
    : null
  const mapa = lerMapa(dados)

  const abaixo = dados.historico.map((h) => ({ h, semanas: semanasAbaixoDoEquilibrio(h, dados) }))
  const beneficios = abaixo.map((a) => ({ frente: a.h.frente, semanasAbaixoDoEquilibrio: a.semanas }))

  const leitura: LeituraDaCasa = {
    // [INFERÊNCIA] Casa sem cartela ligada não tem o que propor nessa frente:
    // conta como cartela vazia e já decidida, e a frente não casa.
    cartela: cartela && dados.cartela
      ? {
          total: dados.cartela.totalSelos,
          aUmDoPremio: cartela.aUmDoPremio,
          vencendoEm7Dias: dados.cartela.vencendoEm7Dias,
          temSeloBoasVindas: dados.cartela.selosBoasVindas > 0,
          decidiuSobreTroca: dados.decidiuSobreTroca,
        }
      : { total: 0, aUmDoPremio: 0, vencendoEm7Dias: 0, temSeloBoasVindas: true, decidiuSobreTroca: true },
    horarios: { vazios: mapa.vazios, semanasFaltantes: mapa.faltantes },
    salao: { usaDisplay: dados.usaDisplay },
    beneficios,
  }

  const eleitas = elegerFrentes(leitura)
  const jaTemPerto = { valor: false }

  const cartoes: CartaoDaEntrada[] = eleitas.map((e, i) => {
    const variante = varianteDe(e, leitura, jaTemPerto)
    // A regra de quem decide lê o número exato; o que sai para o modelo e
    // para a tela já vai protegido (etapa "anonimizar").
    const numeros = numerosDoCartao(variante, dados, cartela?.numeros ?? {}, mapa, abaixo)
    const decide = quemDecide({
      frente: e.frente,
      numeros,
      elegiveisNoControle: variante === 'retorno' ? elegiveisDoRetorno(abaixo) : undefined,
    })
    return {
      ordem: i + 1,
      frente: e.frente,
      variante,
      // Só sobe: a regra de código nunca devolve autonomia maior que a da frente.
      autonomia: decide.autonomia,
      numeros: protegerNumeros(numeros),
      fichas: fichasPara(e.frente, hoje),
    }
  })

  return {
    leitura,
    eleitas,
    entrada: { cartoes, numerosDaCasa: protegerNumeros(mapa.numeros) },
    problemasDoDado: [],
  }
}

/** A ação que parou, a mesma que `numerosDoCartao` escolhe para o retorno. */
function pior(abaixo: { h: HistoricoDeAcao; semanas: number }[]) {
  return [...abaixo].sort((a, b) => b.semanas - a.semanas)[0]
}

/** Elegíveis do controle somados na ação que parou: abaixo do mínimo, a medida ainda não decide. */
function elegiveisDoRetorno(abaixo: { h: HistoricoDeAcao; semanas: number }[]): number | undefined {
  const p = pior(abaixo)
  if (!p) return undefined
  return p.h.semanas.reduce((s, x) => s + x.elegiveisControle, 0)
}

/**
 * A cartela tem duas situações na tabela da §4.7, nesta ordem: perto do
 * prêmio e troca. `elegerFrentes` devolve só a frente; a variante sai da
 * mesma condição, na mesma ordem.
 */
function varianteDe(
  e: FrenteElegivel,
  leitura: LeituraDaCasa,
  jaTemPerto: { valor: boolean }
): Variante {
  if (e.frente !== 'cartela') return e.frente
  const perto =
    leitura.cartela.aUmDoPremio >= PERTO_DO_PREMIO_MINIMO || leitura.cartela.vencendoEm7Dias > 0
  if (perto && !jaTemPerto.valor) {
    jaTemPerto.valor = true
    return 'perto_do_premio'
  }
  return 'troca'
}

function numerosDoCartao(
  variante: Variante,
  dados: DadosDaCasa,
  daCartela: Record<string, NumeroNomeado>,
  mapa: ReturnType<typeof lerMapa>,
  abaixo: { h: HistoricoDeAcao; semanas: number }[]
): Record<string, NumeroNomeado> {
  switch (variante) {
    case 'perto_do_premio':
    case 'troca':
      // A troca não leva os números da cartela nova: `trocarCartela` devolve
      // as mesmas chaves com outros valores, e o dicionário do cartão não pode
      // ter um nome com dois valores. O texto propõe a troca sem os números
      // dela; a tela de cartela mostra o antes e o depois.
      return { ...daCartela }
    case 'horario_vazio': {
      const conta = contaDe(
        {
          tipo: 'cupom',
          valor: CUPOM_DA_SEMANA.valor,
          minimoPedido: CUPOM_DA_SEMANA.minimoPedido,
          tetoResgatesSemana: CUPOM_DA_SEMANA.tetoResgatesSemana,
          custoUnitario: CUPOM_DA_SEMANA.valor,
        },
        dados
      )
      return { ...mapa.numeros, ...(conta?.numeros ?? {}) }
    }
    case 'salao':
      return {}
    case 'retorno': {
      // A ação que parou: a de mais semanas abaixo do equilíbrio.
      const parou = pior(abaixo)
      if (!parou?.h.beneficio) return {}
      const conta = contaDe(parou.h.beneficio, dados)
      if (!conta) return {}
      const soma = parou.h.semanas.reduce(
        (s, x) => ({
          elegiveisTratados: s.elegiveisTratados + x.elegiveisTratados,
          visitasTratados: s.visitasTratados + x.visitasTratados,
          elegiveisControle: s.elegiveisControle + x.elegiveisControle,
          visitasControle: s.visitasControle + x.visitasControle,
          resgates: s.resgates + x.resgates,
        }),
        { elegiveisTratados: 0, visitasTratados: 0, elegiveisControle: 0, visitasControle: 0, resgates: 0 }
      )
      const est = estimarF({ ...soma, semanasAcumuladas: parou.h.semanas.length })
      const numeros: Record<string, NumeroNomeado> = { ...conta.numeros, ...est.numeros }
      if (soma.elegiveisControle >= ELEGIVEIS_MINIMOS_NO_CONTROLE) {
        const g = conta.numeros.beneficio_ganho_por_visita.valor
        const c = conta.numeros.beneficio_custo_por_resgate.valor
        Object.assign(numeros, valorFinal(est.visitasAMais, g, soma.resgates, c).numeros)
      }
      return numeros
    }
  }
}

// ---------------------------------------------------------------------------
// A leitura do banco
// ---------------------------------------------------------------------------

/**
 * O controle semana a semana de cada ação medida. `lerResultadosDaCasa`
 * devolve a soma, e a parada da §7.2 precisa da sequência; por isso esta
 * consulta é nova, e mora aqui, fora de `lib/db/leitura.ts`.
 */
async function lerControlePorSemana(
  db: ExecutorLeitura,
  restauranteId: string,
  ateSemanaIso: string
): Promise<Map<string, Omit<EntradaControle, 'semanasAcumuladas'>[]>> {
  const r = await db.query<{
    acao_id: string
    elegiveis_tratados: unknown
    visitas_tratados: unknown
    elegiveis_controle: unknown
    visitas_controle: unknown
    resgates: unknown
  }>(
    `select rc.acao_id, rc.elegiveis_tratados, rc.visitas_tratados, rc.elegiveis_controle,
            rc.visitas_controle, rc.resgates
       from resultado_controle rc
       join acao a on a.id = rc.acao_id
      where a.restaurante_id = $1 and rc.semana_iso <= $2
      order by rc.acao_id, rc.semana_iso`,
    [restauranteId, ateSemanaIso]
  )
  const porAcao = new Map<string, Omit<EntradaControle, 'semanasAcumuladas'>[]>()
  for (const l of r.rows) {
    const lista = porAcao.get(l.acao_id) ?? []
    lista.push({
      elegiveisTratados: Number(l.elegiveis_tratados),
      visitasTratados: Number(l.visitas_tratados),
      elegiveisControle: Number(l.elegiveis_controle),
      visitasControle: Number(l.visitas_controle),
      resgates: Number(l.resgates),
    })
    porAcao.set(l.acao_id, lista)
  }
  return porAcao
}

/** Lê do banco tudo o que `montarSemana` pede, para a semana `semanaIso`. */
export async function lerDadosDaCasa(
  db: ExecutorLeitura,
  casa: CasaLida,
  semanaIso: string
): Promise<DadosDaCasa> {
  const [cartela, horarios, resultados, porSemana, decididas] = await Promise.all([
    lerCartelaDaCasa(db, casa.id, semanaIso),
    lerHorariosDaCasa(db, casa.id, semanaIso),
    lerResultadosDaCasa(db, casa.id),
    lerControlePorSemana(db, casa.id, semanaIso),
    db.query<{ n: number }>(
      `select count(*)::int as n from acao
        where restaurante_id = $1 and frente = 'cartela' and decisao <> 'pendente'
          and semana_iso < $2`,
      [casa.id, semanaIso]
    ),
  ])

  return {
    margem: casa.margem,
    ticket:
      casa.ticketMedio !== null && casa.ticketUnidade !== null
        ? { valor: casa.ticketMedio, unidade: casa.ticketUnidade }
        : null,
    cartela: cartela
      ? {
          totalSelos: cartela.totalSelos,
          selosBoasVindas: cartela.selosBoasVindas,
          distribuicao: cartela.distribuicao,
          vencendoEm7Dias: cartela.vencendoEm7Dias,
        }
      : null,
    decidiuSobreTroca: (decididas.rows[0]?.n ?? 0) > 0,
    horarios,
    usaDisplay: null,
    historico: resultados
      .filter((r) => r.acao.semanaIso <= semanaIso)
      .map((r) => ({
        frente: r.acao.frente,
        beneficio: r.beneficio
          ? {
              tipo: r.beneficio.tipo,
              valor: r.beneficio.valor,
              minimoPedido: r.beneficio.minimoPedido,
              tetoResgatesSemana: r.beneficio.tetoResgatesSemana,
              custoUnitario: r.beneficio.custoUnitario,
            }
          : null,
        semanas: porSemana.get(r.acao.id) ?? [],
      })),
  }
}
