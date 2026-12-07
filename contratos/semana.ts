// Contrato da semana do Comer Fora, lado do front.
//
// Fonte: docs/engenharia/spec-implementacao-casa-cheia.md §4.7 (frentes), §5 (as três
// casas), §7.3 (transparência) e §9 (telas). Enquanto o bloco N1/N4 do motor e
// do banco não entra, as telas leem este contrato a partir de `mocks/casas.ts`.
// Quando entrar, o mock some e a leitura passa a vir do banco: o contrato é o
// mesmo, e é por isso que ele mora aqui e não dentro do mock.
//
// **A regra que este arquivo existe para sustentar:** nenhum número é digitado
// na tela. Todo número chega em `numeros`, como `NumeroNomeado`, já formatado
// por `formatarPtBr` (spec §4). A tela lê `numeros[chave].formatado`.

import type { NumeroNomeado } from '@/lib/motor/tipos'
import type { Variante } from '@/lib/agente/prompt'

export type Frente = 'cartela' | 'horario_vazio' | 'salao' | 'retorno'

export type Autonomia = 'ia_sozinha' | 'dono_decide'

export type Decisao = 'pendente' | 'aprovada' | 'ajustada' | 'recusada'

/** Ficha de evidência, como a tela a mostra em "Por que estou vendo isso". */
export type FichaNaTela = {
  id: string
  /**
   * O degrau da evidência, em palavras do dono: "Estudo publicado", "Regra do
   * Comer Fora", "Critério do Casa Cheia", "Hipótese a confirmar". Vem do `tipo` da
   * ficha na base do agente, e existe porque premissa e estudo publicado não
   * podem chegar ao dono parecendo a mesma coisa (§6.2).
   */
  degrau: string
  afirmacao: string
  /** Só a evidência externa tem fonte para mostrar; critério e hipótese, não. */
  fonte: string | null
  /** O que a ficha NÃO permite afirmar. Nunca vazio (spec §6.2). */
  limite: string
}

export type CartaoDaSemana = {
  ordem: 1 | 2 | 3
  frente: Frente
  etiqueta: string
  /**
   * Qual situação da §4.7 elegeu o cartão. A cartela tem duas (perto do
   * prêmio e troca), e o "saiba mais" muda de assunto entre elas. Sem
   * variante, o contrato do back cai no texto da frente.
   */
  variante?: Variante
  autonomia: Autonomia
  /** Escrita pela IA, com os números já substituídos pelo motor. */
  tituloDoCartao: string
  fraseAbertura: string
  /** Texto fixo: a regra do motor que elegeu esta frente (spec §7.3). */
  regraDoMotor: string
  /**
   * Os ids das fichas que este cartão cita, na ordem em que aparecem. A tela
   * resolve contra `fichasPara(frente)` — o mesmo contrato que o agente usa
   * quando responde, para a tela e a resposta não divergirem.
   */
  fichasCitadas: readonly string[]
  /** Chaves de `numeros` que este cartão cita, na ordem em que aparecem. */
  numerosCitados: readonly string[]
  /** Pior caso da semana, −T·c, visível ANTES do botão (spec §7.2). */
  chavePiorCaso: string | null
  /** Para onde o "ajustar" leva. Nulo quando a ação não tem editor. */
  destinoDoAjuste: string | null
  /**
   * A decisão gravada no banco. Ausente na fixture, que não grava nada: a
   * tela começa pendente e guarda a decisão só enquanto está aberta.
   */
  decisao?: 'pendente' | 'aprovada' | 'ajustada' | 'recusada'
  /**
   * O que o dono montou no editor, quando a ação foi gravada como ajustada.
   * O cartão mostra isso no lugar do que a IA propôs, e o editor reabre com
   * esses valores. Ausente quando não há ajuste gravado.
   */
  ajusteGravado?: AjusteGravado | null
  /** O pior caso do benefício ajustado, já formatado. Só existe com ajuste de benefício. */
  piorCasoDoAjuste?: string | null
}

/** O ajuste do dono como ficou gravado, conferido na leitura (`logica/ajuste-gravado.ts`). */
export type AjusteGravado =
  | {
      editor: 'beneficio'
      tipo: 'cupom' | 'cashback' | 'item_gratis' | 'cortesia' | 'leve2pague1'
      valor: number
      minimoPedido: number | null
      tetoResgatesSemana: number
      validadeDias: number
      periodo: 'almoco' | 'jantar' | 'dia_todo'
      diasSemana: number[]
    }
  | { editor: 'cartela'; metaCartela: number; seloInicial: number }

/**
 * Um dos poucos números que abrem a semana da casa, com a leitura dele em uma
 * frase. Poucos de propósito: a faixa é para o dono bater o olho, e o detalhe
 * mora nas abas. O número vem de `numeros[chave]`, nunca escrito no texto.
 */
export type Destaque = {
  chave: string
  /** Outro número para comparar, como "terça contra sábado". */
  contra?: string
  /** O que o número quer dizer para a casa. Sem dígito: o número é o de cima. */
  leitura: string
  /** Pede atenção do dono. Marca o número com a cor de alerta e com texto. */
  alerta: boolean
}

/** O estado de uma casa quando o dado ainda é curto (spec §4.3 Inv. 2). */
export type AindaNaoSei = {
  oQueFalta: string
  chaveSemanasFaltantes: string | null
}

export type CasaDeExemplo = {
  id: string
  nome: string
  iniciais: string
  /** "6 semanas de Comer Fora", em texto; o número vem de `numeros`. */
  estado: string
  resumo: string
  semanaRotulo: string
  diagnostico: string
  cartoes: readonly CartaoDaSemana[]
  /** De um a três números que abrem a semana. Vazio esconde a faixa. */
  destaques?: readonly Destaque[]
  aindaNaoSei: readonly AindaNaoSei[]
  numeros: Record<string, NumeroNomeado>
}
