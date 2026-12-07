// lib/motor/tipos.ts
//
// Os tipos de base do motor, e o contrato que a tela consome.
//
// Fonte da verdade: docs/engenharia/spec-implementacao-casa-cheia.md §3.1 (tipos),
// §3.10 (`SaidaLeitura`) e §3.11 (`Prontidao`, `Bloqueio`).
//
// **Este arquivo é o lado do backend do contrato.** O front, que vive no
// repositório do Lovable, declara o seu próprio `src/contratos/leitura.ts`
// a partir da §5 e da §17.2 do `docs/historico/proposta-anterior/prompt-lovable-front.md`. Os dois precisam
// ser comparados campo a campo antes do acoplamento — a lista do que comparar
// está na §9 do docs/historico/proposta-anterior/BACKEND_DESIGN_REVIEW.md. Foi exatamente a falta desse
// confronto que produziu as divergências C4, C5 e C6.

// ---------------------------------------------------------------------------
// §3.1 — tipos de base
// ---------------------------------------------------------------------------

export type Unidade = 'comanda' | 'pessoa'

export type Medida = { valor: number; unidade: Unidade }

export type FatorConversao = { pessoasPorComanda: number }

export type Intervalo = { baixo: number; alto: number; confianca: number }

export type NivelEvidencia = 'forte' | 'media' | 'fraca'

/**
 * Os seis benefícios oficiais do Comer Fora, como a §2 da spec os modela.
 * Mora aqui, e não em `beneficio.ts` nem no schema, porque é vocabulário de
 * domínio que o motor, o banco e a tela compartilham — duas definições do
 * mesmo tipo em arquivos diferentes é como C4 e C5 nasceram.
 */
export type TipoBeneficio =
  | 'cupom' | 'cashback' | 'cartela' | 'item_gratis' | 'cortesia' | 'leve2pague1'

/** Os períodos de uma refeição, da §4.3. O mapa de horários só tem os dois. */
export type Periodo = 'almoco' | 'jantar'

export type StatusLeitura = 'positivo' | 'negativo' | 'inconclusivo'

// ---------------------------------------------------------------------------
// O número nomeado
// ---------------------------------------------------------------------------

/**
 * A regra do número nomeado (§3.1): toda função pública do motor devolve,
 * além do valor, uma entrada em `Record<string, NumeroNomeado>`. **Nenhum
 * número chega à tela ou ao prompt fora desse dicionário.** A trava da §4
 * depende disso — ela não procura números no texto, só aceita nomes que
 * existem aqui.
 *
 * Mora neste arquivo, e não em `lib/db/schema.ts`, porque é conceito de
 * motor; o schema importa daqui. Duas definições do mesmo tipo em arquivos
 * diferentes é como C4 e C5 nasceram.
 */
export type NumeroNomeado = {
  nome: string               // 'clientes_a_mais'
  valor: number              // valor cru, já na unidade canônica
  unidade: UnidadeDeNumero
  casas: number              // casas decimais, para formatar e para a tolerância da trava
  formatado: string          // '12', 'R$ 1.234,56', '18%'
  rotulo: string             // 'clientes a mais por semana'
  /**
   * Contagem de clientes abaixo de 5, que sai como "menos de 5" e sem o valor
   * exato (lib/dados/protecao.ts). Ausente em todo número que não foi protegido.
   */
  protegido?: true
}

export type UnidadeDeNumero =
  | 'pessoa' | 'comanda' | 'BRL' | 'pp' | 'semana' | 'par' | 'dia' | 'contagem'
  | 'probabilidade'

/**
 * Regra de nome, da Invariante 6 da §3.9: **campo de retorno e chave do
 * dicionário não são a mesma coisa.** O campo é local à função e pode ser
 * curto (`calcularCanibalizacao` devolve `taxa`); a chave em `numeros` é um
 * espaço de nome único para a leitura inteira, e por isso é sempre
 * qualificada (`taxa_canibalizacao`).
 *
 * Esta lista cresce a cada função do bloco 1. Quem a fecha é o teste da
 * Invariante 4 da §3.10, que falha se `montarLeitura` produzir um nome fora
 * dela. Até lá, ela é o que os documentos já fixaram.
 */
export const NOMES_DE_NUMERO = [
  'clientes_a_mais',
  'margem_incremental',
  'canibalizados',
  'taxa_canibalizacao',
  'ticket_medio',
  'cmv_percentual',
  'custo_recompensa',
  'custo_rateado_por_visita',
  'efeito_minimo_detectavel',
  'efeito_intervalo_baixo',
  'efeito_intervalo_alto',
  'p_do_efeito',
  'piso_do_p',
  'diferenca_de_ordem',
  'pares_necessarios',
  'pares_faltantes',
  'taxa_cumprimento',
  'checkins_qr',
  'custo_impressao',
  'variacao_pico_vizinho',
  // §4.2, cartela
  'cartela_ativos',
  'cartela_a_um_do_premio',
  'cartela_total_selos',
  // §4.3, horários
  'horarios_mediana_checkins',
  'horarios_limite_vazio_checkins',
  'horarios_vazios_contagem',
  'horarios_semanas_faltantes',
  // §4.4, a conta do benefício
  'beneficio_custo_por_resgate',
  'beneficio_ganho_por_visita',
  'beneficio_equilibrio_f',
  'beneficio_equilibrio_em_10',
  'beneficio_pior_caso',
  'beneficio_melhor_caso',
  'beneficio_cenario_semana',
  'beneficio_custo_maximo_semana',
  // §4.5, grupo de controle
  'controle_visitas_a_mais',
  'controle_f_baixo',
  'controle_f_alto',
  'controle_semanas_acumuladas',
  'resultado_valor_final'
] as const

export type NomeDeNumero = (typeof NOMES_DE_NUMERO)[number]

// ---------------------------------------------------------------------------
// §3.10 — a leitura montada, que é o que a tela de resultado recebe
// ---------------------------------------------------------------------------

export type SaidaLeitura = {
  nivel: 'basico' | 'completo'
  nivelEvidencia: NivelEvidencia
  status: StatusLeitura
  intervalo: Intervalo | null
  fatorAplicado: number
  linhasPorUnidade: { comanda: number; pessoa: number }
  diasUsados: number
  /** Dias de contagem que faltam. Nunca "semanas que faltam" (§3.10, Inv. 5). */
  diasFaltantes: number
  temHistoricoAntes: boolean
  /**
   * No nível `basico`, as chaves `clientes_a_mais`, `margem_incremental` e
   * `canibalizados` **não existem** aqui (§3.10, Inv. 3). Ausentes, não zero:
   * é o que impede a tela de afirmar incrementalidade sem dado.
   */
  numeros: Record<string, NumeroNomeado>
  versaoMotor: string
}

// ---------------------------------------------------------------------------
// §3.11 — prontidão do perfil, calculada enquanto o dono digita
// ---------------------------------------------------------------------------

export type Bloqueio = {
  /** Qual campo do perfil resolve este bloqueio. */
  campo: string
  /** Frase de template, nunca escrita pelo LLM. */
  oQueFalta: string
  /** O nível a que o perfil chega se este bloqueio for resolvido. */
  nivelQueDestrava: NivelEvidencia
}

/**
 * Prospectiva, e se declara prospectiva: o campo é `nivelAlcancavel`, nunca
 * `nivelEvidencia` (§3.11, Inv. 1).
 *
 * `bloqueios` é **lista**, e não um campo anulável: um perfil pode estar
 * bloqueado por mais de um campo ao mesmo tempo — benefício nos sete dias
 * **e** unidade incoerente com o ticket. A tira pode renderizar só o primeiro
 * item e nada quebra; o contrário não é verdade.
 *
 * Não tem, e não pode ganhar, campo `score`, `pontuacao` ou `percentual`
 * (§3.11, Inv. 2). Número sem método não entra na tela, e um índice de 0 a 100
 * seria exatamente isso.
 */
export type Prontidao = {
  nivelAlcancavel: NivelEvidencia
  bloqueios: Bloqueio[]
  paresNecessarios: number | null
  diasAteFechar: number | null
  emdPrevisto: NumeroNomeado | null
  numeros: Record<string, NumeroNomeado>
}
