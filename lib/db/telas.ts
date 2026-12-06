// lib/db/telas.ts
//
// Do banco para o formato que cada tela já recebe. As telas foram escritas
// contra fixtures (`mocks/`), e o contrato daquelas fixtures é o que esta
// camada entrega: a tela não muda, só a origem do dado.
//
// Nenhuma conta mora aqui. O que este arquivo faz é **nomear** — transformar a
// contagem lida em `NumeroNomeado` — e **descrever** o benefício em palavras de
// dono a partir da configuração gravada, para que nenhum número seja digitado
// em texto (spec §4, §9).
//
// Imports relativos e `import type` para as fixtures: o vitest não resolve o
// alias `@/`, e este módulo é testado no PGlite.

import { formatarPtBr, nomear } from '../motor/numeros'
import type { NumeroNomeado, TipoBeneficio } from '../motor/tipos'
import type { EntradaBeneficio } from '../motor/beneficio'
import type { CartelaDaCasa } from '../../mocks/cartelas'
import type { HorariosDaCasa } from '../../mocks/horarios'
import type { AcaoMedida } from '../../mocks/resultados'
import {
  casaPorSlug,
  listarCasas,
  lerCartelaDaCasa,
  lerHorariosDaCasa,
  lerResultadosDaCasa,
  type BeneficioLido,
  type CasaLida,
  type ExecutorLeitura,
  type ResultadoLido
} from './leitura'

/**
 * A semana que as telas mostram. [INFERÊNCIA] O motor não tem relógio e o
 * seed grava tudo até a `2026-W49`, a semana da demonstração; quando houver
 * dado de semana real, isto vira parâmetro da rota.
 */
export const SEMANA_DAS_TELAS = '2026-W49'

/**
 * A mesma chave de `chaveDoTurno` em `mocks/horarios.ts`, que a tela usa para
 * achar o número de cada célula. Repetida aqui porque o módulo da fixture
 * importa por `@/` e o teste não resolveria; se uma mudar, a tela de horários
 * mostra célula vazia, e o teste de `horariosParaTela` acusa.
 */
export function chaveDoTurno(t: { diaSemana: number; periodo: string }): string {
  return `horarios_checkins_${t.diaSemana}_${t.periodo}`
}

// ---------------------------------------------------------------------------
// Entrada — a lista de casas da tela `/`
// ---------------------------------------------------------------------------

export type CasaListada = {
  slug: string
  nome: string
  /** Semanas de check-in que a casa já tem no banco até a semana das telas. */
  semanasDeUso: number
}

/** As casas do Portal e quanto tempo cada uma já tem de Comer Fora. */
export async function casasParaEntrada(
  db: ExecutorLeitura,
  semana: string = SEMANA_DAS_TELAS
): Promise<CasaListada[]> {
  const casas = await listarCasas(db)
  return Promise.all(
    casas.map(async (c) => ({
      slug: c.slug,
      nome: c.nome,
      semanasDeUso: (await lerHorariosDaCasa(db, c.id, semana)).semanas
    }))
  )
}

/** A partir de quantas semanas o tempo de casa se conta em meses. */
const SEMANAS_PARA_CONTAR_EM_MESES = 9

/** "6 semanas", "1 semana" ou "3 meses": o tempo de casa já nomeado. */
export function tempoDeCasa(semanas: number): NumeroNomeado {
  if (semanas >= SEMANAS_PARA_CONTAR_EM_MESES) {
    return nomear('casa_meses_de_uso', Math.round((semanas * 7) / 30), 'contagem', 0, 'meses de Comer Fora')
  }
  return nomear('casa_semanas_de_uso', semanas, 'semana', 0, 'semanas de Comer Fora')
}

// ---------------------------------------------------------------------------
// Cartela
// ---------------------------------------------------------------------------

/** Validade usada quando a casa não declarou uma. É a da cartela padrão das casas de exemplo. */
const VALIDADE_PADRAO_DIAS = 60

export async function cartelaParaTela(
  db: ExecutorLeitura,
  casa: CasaLida,
  semana: string = SEMANA_DAS_TELAS
): Promise<CartelaDaCasa | null> {
  const c = await lerCartelaDaCasa(db, casa.id, semana)
  if (!c) return null
  return {
    distribuicao: c.distribuicao,
    totalSelos: c.totalSelos,
    recompensa: c.recompensa ?? 'o prêmio da cartela',
    venceEmDias: c.validadeDias ?? VALIDADE_PADRAO_DIAS
  }
}

// ---------------------------------------------------------------------------
// Horários
// ---------------------------------------------------------------------------

export async function horariosParaTela(
  db: ExecutorLeitura,
  casa: CasaLida,
  semana: string = SEMANA_DAS_TELAS
): Promise<HorariosDaCasa | null> {
  const h = await lerHorariosDaCasa(db, casa.id, semana)
  if (h.semanas === 0 || h.mapa.length === 0) return null

  const numeros: Record<string, NumeroNomeado> = {}
  for (const turno of h.mapa) {
    const chave = chaveDoTurno(turno)
    numeros[chave] = nomear(chave, turno.checkins / h.semanas, 'contagem', 0, 'check-ins por semana neste turno')
  }
  numeros['horarios_semanas_no_mapa'] = nomear(
    'horarios_semanas_no_mapa',
    h.semanas,
    'semana',
    0,
    'semanas de check-ins que o mapa já acumulou'
  )
  return { mapa: h.mapa, semanas: h.semanas, numeros }
}

// ---------------------------------------------------------------------------
// Resultados
// ---------------------------------------------------------------------------

const NOME_DO_DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** "terça e quarta", "segunda, terça e quarta", "todos os dias". */
export function descreverDias(dias: readonly number[]): string {
  if (dias.length === 7) return 'todos os dias'
  const nomes = [...dias].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => NOME_DO_DIA[d])
  if (nomes.length === 1) return nomes[0]
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`
}

const NO_PERIODO: Record<BeneficioLido['periodo'], string> = {
  almoco: ' no almoço',
  jantar: ' no jantar',
  dia_todo: ''
}

const NOME_DO_TIPO: Record<TipoBeneficio, string> = {
  cupom: 'Cupom',
  cashback: 'Cashback',
  cartela: 'Cartela',
  item_gratis: 'Item grátis',
  cortesia: 'Cortesia',
  leve2pague1: 'Leve 2, pague 1'
}

/**
 * O título e o "era o quê" do benefício, a partir da configuração gravada. O
 * percentual do cashback entra formatado pelo motor, nunca digitado.
 */
export function descreverBeneficio(b: BeneficioLido): { titulo: string; oQueEra: string } {
  const quando = b.diasSemana.length === 7 ? '' : ` de ${descreverDias(b.diasSemana)}`
  const periodo = NO_PERIODO[b.periodo]
  if (b.tipo === 'cashback' && b.valor !== null) {
    const pct = `${formatarPtBr(b.valor, 0)}%`
    return {
      titulo: `Cashback de ${pct} na volta`,
      oQueEra: `cashback de ${pct} para quem voltasse${quando}${periodo}`
    }
  }
  const comMinimo = b.minimoPedido !== null ? ' com pedido mínimo' : ''
  return {
    titulo: `${NOME_DO_TIPO[b.tipo]}${quando}${periodo}`,
    oQueEra: `${NOME_DO_TIPO[b.tipo].toLowerCase()}${comMinimo}${quando ? `, só${quando.replace(/^ de/, '')}` : ''}${periodo}`
  }
}

/** Cenário do controle deslizante na abertura da tela, antes do dono mexer. */
const CENARIO_F_INICIAL = 0.5

/**
 * A entrada de `contaDoBeneficio` para uma ação medida: a configuração do
 * benefício mais o ticket e a margem da casa. Sem ticket ou sem margem a conta
 * não fecha, e a ação fica fora da tela em vez de aparecer com custo suposto.
 */
export function entradaDoBeneficio(b: BeneficioLido, casa: CasaLida): EntradaBeneficio | null {
  if (casa.ticketMedio === null || casa.ticketUnidade === null || casa.margem === null) return null
  if (b.valor === null && (b.tipo === 'cupom' || b.tipo === 'cashback')) return null
  return {
    tipo: b.tipo,
    valor: b.valor ?? 0,
    minimoPedido: b.minimoPedido,
    ticket: { valor: casa.ticketMedio, unidade: casa.ticketUnidade },
    margem: casa.margem,
    tetoSemana: b.tetoResgatesSemana,
    cenarioF: CENARIO_F_INICIAL,
    custoItem: b.custoUnitario
  }
}

/**
 * Todo controle gravado aqui é sorteio de clientes feito dentro do Comer
 * Fora: os dois grupos saem da mesma lista de elegíveis. É o degrau forte da
 * §7.3. [INFERÊNCIA] Quando entrar o sorteio de turnos (Apêndice A), a forma
 * do sorteio precisa ir para o banco e esta constante sai.
 */
const COMO_SORTEOU =
  'O Comer Fora sorteou quem recebia o benefício entre os elegíveis. Os dois grupos saíram da mesma lista, nas mesmas semanas.'

export function acaoMedidaParaTela(r: ResultadoLido, casa: CasaLida): AcaoMedida | null {
  if (!r.beneficio) return null
  const beneficio = entradaDoBeneficio(r.beneficio, casa)
  if (!beneficio) return null
  const { titulo, oQueEra } = descreverBeneficio(r.beneficio)
  return {
    id: r.acao.id,
    titulo,
    oQueEra,
    forca: 'forte',
    comoSorteou: COMO_SORTEOU,
    controle: r.controle,
    beneficio
  }
}

export async function resultadosParaTela(db: ExecutorLeitura, casa: CasaLida): Promise<AcaoMedida[]> {
  const lidos = await lerResultadosDaCasa(db, casa.id)
  return lidos.map((r) => acaoMedidaParaTela(r, casa)).filter((a): a is AcaoMedida => a !== null)
}

export { casaPorSlug }
