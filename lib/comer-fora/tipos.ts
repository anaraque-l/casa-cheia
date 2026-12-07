// lib/comer-fora/tipos.ts
//
// O vocabulário da conexão simulada com o Comer Fora.
//
// Fonte da verdade: docs/spec-api-conexao-comer-fora.md §3 (as quatro ações),
// §4 (recusa) e §5 (status).
//
// Os quatro tipos de ação são as quatro frentes que o motor já elege
// (`lib/dados/contrato.ts`). O mapa `FRENTE_DA_ACAO` mora aqui, e não nas
// rotas, porque é o que liga os dois vocabulários — duas traduções do mesmo
// par em arquivos diferentes envelheceriam separadas.

/** O que o Casa Cheia pede à plataforma. Um por frente do motor. */
export type TipoDeAcao =
  | 'cupom_em_horario'
  | 'mensagem_perto_do_premio'
  | 'troca_de_cartela'
  | 'display_no_salao'

/** As frentes do motor, como `lib/dados/contrato.ts` as nomeia. */
export type Frente = 'cartela' | 'horario_vazio' | 'salao' | 'retorno'

export const FRENTE_DA_ACAO: Record<TipoDeAcao, Frente> = {
  cupom_em_horario: 'horario_vazio',
  mensagem_perto_do_premio: 'retorno',
  troca_de_cartela: 'cartela',
  display_no_salao: 'salao',
}

export type Periodo = 'almoco' | 'jantar'

/**
 * `agendada`, `no_ar` e `encerrada` são **derivados do relógio** contra a
 * janela; nenhum processo de fundo muda linha nenhuma. `recusada` é decidida
 * na publicação e não muda nunca.
 */
export type StatusDaAcao = 'agendada' | 'no_ar' | 'encerrada' | 'recusada'

/** Os três motivos de recusa da plataforma simulada (spec §4). */
export type MotivoDaRecusa =
  | 'beneficio_acima_do_teto'
  | 'cartela_longa_demais'
  | 'tiragem_acima_do_teto'

/** Instantes em ISO 8601, porque é o que atravessa JSON sem ambiguidade. */
export type Janela = { inicio: string; fim: string }

/** O que o repositório guarda de cada ação publicada. */
export type AcaoPublicada = {
  id: string
  slug: string
  ordem: number
  tipo: TipoDeAcao
  parametros: Record<string, unknown>
  chaveDeIdempotencia: string
  janela: Janela
  /** Preenchido só quando a plataforma simulada recusou. */
  recusa: MotivoDaRecusa | null
}

/** Um dia e turno de resultado, no grão agregado do contrato do produto. */
export type LinhaDeEvento = {
  /** AAAA-MM-DD. */
  data: string
  periodo: Periodo
  elegiveisTratados: number
  visitasTratados: number
  elegiveisControle: number
  visitasControle: number
  resgates: number
}

/** A soma da semana, nos cinco campos de `SemanaDoControle`. */
export type SemanaAgregada = {
  elegiveisTratados: number
  visitasTratados: number
  elegiveisControle: number
  visitasControle: number
  resgates: number
}

/**
 * A entrada de `historico` que `lib/dados/contrato.ts` aceita. É o formato de
 * saída do caminho de volta: o medidor do produto lê isto sem tradução.
 */
export type EntradaDeHistorico = {
  frente: Frente
  beneficio: unknown
  semanas: SemanaAgregada[]
}
