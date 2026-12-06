// scripts/gerar-casas.ts
//
// O gerador sintético das três casas de exemplo (§5) e das mil casas do eval
// E1 (§4.5, Inv. 4).
//
// **Semente fixa, sem `Math.random`.** O mesmo comando gera sempre os mesmos
// números, e por isso o teste pode conferir a distribuição da Cantina e o mapa
// de horários da §4.3 contra a proposta.
//
// **Nenhum número é digitado na tela** (§5): a tela lê a casa daqui, pelo
// banco. [INFERÊNCIA] A spec diz que "os números da proposta-final.html são o
// alvo do gerador" sem dizer como o alvo é alcançado. Alcançá-lo por sorteio
// até bater seria falso: o perfil de cada casa declara os seus números de
// forma e o gerador deriva deles o resto da semana (resgates, elegíveis,
// grupo de controle). O sorteio existe onde o número não é alvo de nada.
//
// Este arquivo não executa nada ao ser importado: ele só exporta funções.

import type { Distribuicao } from '../lib/motor/cartela'
import type { Mapa } from '../lib/motor/horarios'

export const SEMENTE_PADRAO = 20261205

/**
 * Gerador congruente linear, o mesmo do teste da §4.7: determinístico, barato
 * e suficiente para dado de demonstração. Não serve para criptografia, e não
 * é usado para nada além de preencher números que não são alvo.
 */
export function sorteador(semente: number = SEMENTE_PADRAO): () => number {
  let x = semente % 2147483648
  if (x <= 0) x += 2147483647
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648
    return x / 2147483648
  }
}

/** Inteiro em [minimo, maximo], pelo sorteador. */
function inteiro(r: () => number, minimo: number, maximo: number): number {
  return minimo + Math.floor(r() * (maximo - minimo + 1))
}

// ---------------------------------------------------------------------------
// §5 — as três casas de exemplo
// ---------------------------------------------------------------------------

/** Cartela de 6 selos: o padrão do Comer Fora, e o que as três casas usam. */
export const SELOS_PADRAO_IFOOD = 6

/**
 * O benefício que a casa rodou e que o grupo de controle mediu. Guardado como
 * componente, e não como texto, porque é dele que saem o custo por resgate e o
 * ganho por visita da tela de Resultados — e porque o benefício muda de uma
 * casa para outra e, na mesma casa, de uma semana para outra.
 */
export type BeneficioMedido = {
  frente: 'horario_vazio' | 'retorno'
  tipo: 'cupom' | 'cashback'
  /** R$ no cupom; percentual (10 é 10%) no cashback. */
  valor: number
  minimoPedido: number | null
  /** 0 é domingo. */
  diasSemana: number[]
  periodo: 'almoco' | 'jantar' | 'dia_todo'
  tetoResgatesSemana: number
  /** O c da §4.4, em R$ por resgate. */
  custoUnitario: number
}

export type CasaSintetica = {
  idPortal: string
  nome: string
  estado: 'seis_semanas' | 'semana_1' | 'tres_meses' | 'sucesso'
  semanasDeUso: number
  margem: number
  ticketPorPessoa: number
  totalSelos: number
  temSeloBoasVindas: boolean
  /** O prêmio da cartela, em palavras do dono. */
  recompensa: string
  validadeDias: number
  distribuicao: Distribuicao
  /** Clientes com selo vencendo em 7 dias, por número de selos. Ausente = nenhum. */
  vencendoPorSelo?: Readonly<Record<number, number>>
  mapa: Mapa
  /** Vazio na casa que ainda não tem o que medir. */
  controle: {
    elegiveisTratados: number
    visitasTratados: number
    elegiveisControle: number
    visitasControle: number
    resgates: number
    semanasAcumuladas: number
  } | null
  /** O benefício medido pelo controle. Nulo junto com `controle`. */
  beneficioMedido: BeneficioMedido | null
}

/** A distribuição da Cantina, alvo vindo da proposta: 61/38/22/15/12 = 148. */
const DISTRIBUICAO_CANTINA: Distribuicao = [
  { selos: 1, clientes: 61 },
  { selos: 2, clientes: 38 },
  { selos: 3, clientes: 22 },
  { selos: 4, clientes: 15 },
  { selos: 5, clientes: 12 }
]

/**
 * O mapa da §4.3, média por semana, **de segunda a domingo** — a ordem da grade
 * da `public/proposta-final.html` (Seg, Ter, Qua, Qui, Sex, Sáb, Dom). Os
 * vazios caem em segunda, terça e quarta no jantar (9, 6 e 8), e é por isso
 * que o cartão da proposta fala em "terça e quarta no jantar".
 */
const ALMOCO_CANTINA = [18, 15, 17, 19, 26, 38, 41]
const JANTAR_CANTINA = [9, 6, 8, 14, 33, 44, 21]

/**
 * Converte a posição na lista de segunda a domingo para o `diaSemana` do
 * motor, que segue o JavaScript: 0 é domingo. A lista começa na segunda porque
 * é assim que o dono lê a semana, e a proposta também.
 */
const diaDaPosicao = (posicao: number): number => (posicao + 1) % 7

function mapaDe(almoco: number[], jantar: number[], semanas: number): Mapa {
  return [
    ...almoco.map((c, d) => ({ diaSemana: diaDaPosicao(d), periodo: 'almoco' as const, checkins: c * semanas })),
    ...jantar.map((c, d) => ({ diaSemana: diaDaPosicao(d), periodo: 'jantar' as const, checkins: c * semanas }))
  ]
}

/**
 * As três casas da §5, escolhidas por estado para cobrir o laço inteiro:
 * a Cantina com seis semanas, o Café no arranque frio e o Bistrô com resultado
 * já medido pelo grupo de controle.
 */
export function gerarCasas(semente: number = SEMENTE_PADRAO): CasaSintetica[] {
  const r = sorteador(semente)

  const cantina: CasaSintetica = {
    idPortal: 'portal-cantina-do-bairro',
    nome: 'Cantina do Bairro',
    estado: 'seis_semanas',
    semanasDeUso: 6,
    margem: 0.3,
    ticketPorPessoa: 70,
    totalSelos: SELOS_PADRAO_IFOOD,
    temSeloBoasVindas: false,
    recompensa: 'sobremesa',
    validadeDias: 60,
    distribuicao: DISTRIBUICAO_CANTINA,
    mapa: mapaDe(ALMOCO_CANTINA, JANTAR_CANTINA, 6),
    controle: {
      elegiveisTratados: inteiro(r, 280, 320),
      visitasTratados: 0, // preenchido abaixo, a partir do f plantado
      elegiveisControle: inteiro(r, 70, 90),
      visitasControle: 0,
      resgates: inteiro(r, 60, 80),
      semanasAcumuladas: 2
    },
    // O cupom da proposta: R$ 15 com mínimo de R$ 60, terça e quarta no jantar.
    beneficioMedido: {
      frente: 'horario_vazio',
      tipo: 'cupom',
      valor: 15,
      minimoPedido: 60,
      diasSemana: [2, 3],
      periodo: 'jantar',
      tetoResgatesSemana: 30,
      custoUnitario: 15
    }
  }
  // A Cantina tem efeito moderado plantado: 45% dos resgates são visita a mais.
  if (cantina.controle) {
    const c = cantina.controle
    const taxaBase = 0.38
    c.visitasControle = Math.round(c.elegiveisControle * taxaBase)
    c.visitasTratados = Math.round(c.elegiveisTratados * taxaBase + 0.45 * c.resgates)
  }

  // Semana 1: o arranque frio. Uma semana de mapa, e nada para medir ainda.
  // Os dois sorteios abaixo eram a distribuição de selos do Café, que saiu.
  // Continuam consumidos para que a sequência do sorteador não mude e os
  // números do Bistrô, já semeados na Neon, fiquem os mesmos.
  inteiro(r, 10, 18)
  inteiro(r, 3, 8)
  const cafe: CasaSintetica = {
    idPortal: 'portal-cafe-da-praca',
    nome: 'Café da Praça',
    estado: 'semana_1',
    semanasDeUso: 1,
    margem: 0.35,
    ticketPorPessoa: 32,
    totalSelos: SELOS_PADRAO_IFOOD,
    temSeloBoasVindas: false,
    recompensa: 'sobremesa',
    validadeDias: 60,
    // Sem distribuição: na primeira semana a casa ainda está montando a
    // cartela, e a tela diz "ainda não sei" onde as cartelas param (§5).
    distribuicao: [],
    mapa: mapaDe(
      [8, 6, 7, 9, 11, 14, 12].map((c) => c + inteiro(r, -2, 2)),
      [3, 2, 2, 4, 7, 9, 5].map((c) => c + inteiro(r, -1, 1)),
      1
    ),
    controle: null,
    beneficioMedido: null
  }

  // Três meses, cashback de 10%: resultado medido e comparação de benefícios.
  const bistro: CasaSintetica = {
    idPortal: 'portal-bistro-da-vila',
    nome: 'Bistrô da Vila',
    estado: 'tres_meses',
    semanasDeUso: 13,
    margem: 0.28,
    ticketPorPessoa: 95,
    totalSelos: SELOS_PADRAO_IFOOD,
    temSeloBoasVindas: true,
    recompensa: 'entrada da casa',
    validadeDias: 90,
    distribuicao: [
      { selos: 1, clientes: inteiro(r, 70, 90) },
      { selos: 2, clientes: inteiro(r, 50, 65) },
      { selos: 3, clientes: inteiro(r, 35, 50) },
      { selos: 4, clientes: inteiro(r, 25, 35) },
      { selos: 5, clientes: inteiro(r, 15, 25) }
    ],
    mapa: mapaDe([22, 19, 24, 28, 31, 44, 39], [17, 14, 16, 25, 41, 52, 33], 13),
    controle: {
      elegiveisTratados: inteiro(r, 900, 1100),
      visitasTratados: 0,
      elegiveisControle: inteiro(r, 420, 520),
      visitasControle: 0,
      resgates: inteiro(r, 300, 380),
      semanasAcumuladas: 8
    },
    // Cashback de 10% sobre o ticket de R$ 95: c = R$ 9,50 por resgate.
    beneficioMedido: {
      frente: 'retorno',
      tipo: 'cashback',
      valor: 10,
      minimoPedido: null,
      diasSemana: [0, 1, 2, 3, 4, 5, 6],
      periodo: 'dia_todo',
      tetoResgatesSemana: 40,
      custoUnitario: 9.5
    }
  }
  if (bistro.controle) {
    const c = bistro.controle
    const taxaBase = 0.42
    c.visitasControle = Math.round(c.elegiveisControle * taxaBase)
    // Efeito pequeno de propósito: o Bistrô é a casa que mostra um cashback
    // que trouxe pouca gente, e a tela de Resultados mostra isso em reais. O
    // controle dele é grande (oito semanas acumuladas) justamente para o
    // intervalo fechar abaixo do equilíbrio, em vez de parar em "ainda não sei".
    c.visitasTratados = Math.round(c.elegiveisTratados * taxaBase + 0.12 * c.resgates)
  }

  // A casa em que tudo deu certo, para o case mostrar o laço fechado do lado
  // bom. Números fixos, sem o sorteador: assim as outras três casas, já
  // semeadas na Neon, não mudam. O efeito plantado é alto (70% dos resgates
  // viram visita a mais) e o controle é grande, para o intervalo fechar bem
  // acima do equilíbrio. Nenhum horário fica abaixo do limite de vazio.
  const pizzaria: CasaSintetica = {
    idPortal: 'portal-pizzaria-do-largo',
    nome: 'Pizzaria do Largo',
    estado: 'sucesso',
    semanasDeUso: 16,
    margem: 0.36,
    ticketPorPessoa: 78,
    totalSelos: SELOS_PADRAO_IFOOD,
    temSeloBoasVindas: true,
    recompensa: 'pizza broto',
    validadeDias: 90,
    distribuicao: [
      { selos: 1, clientes: 96 },
      { selos: 2, clientes: 84 },
      { selos: 3, clientes: 71 },
      { selos: 4, clientes: 58 },
      { selos: 5, clientes: 34 }
    ],
    vencendoPorSelo: { 3: 9, 4: 11, 5: 7 },
    mapa: mapaDe([24, 22, 23, 26, 32, 41, 38], [28, 25, 27, 34, 52, 61, 44], 16),
    controle: {
      elegiveisTratados: 1200,
      visitasTratados: 0,
      elegiveisControle: 600,
      visitasControle: 0,
      resgates: 420,
      semanasAcumuladas: 8
    },
    // Cupom de R$ 10 com mínimo de R$ 60, de segunda a quinta no jantar.
    beneficioMedido: {
      frente: 'horario_vazio',
      tipo: 'cupom',
      valor: 10,
      minimoPedido: 60,
      diasSemana: [1, 2, 3, 4],
      periodo: 'jantar',
      tetoResgatesSemana: 60,
      custoUnitario: 10
    }
  }
  if (pizzaria.controle) {
    const c = pizzaria.controle
    const taxaBase = 0.4
    c.visitasControle = Math.round(c.elegiveisControle * taxaBase)
    c.visitasTratados = Math.round(c.elegiveisTratados * taxaBase + 0.7 * c.resgates)
  }

  return [cantina, cafe, bistro, pizzaria]
}

// ---------------------------------------------------------------------------
// §4.5, Inv. 4 — as mil casas do eval E1
// ---------------------------------------------------------------------------

export type CasaDeControle = {
  fVerdadeiro: number
  elegiveisTratados: number
  visitasTratados: number
  elegiveisControle: number
  visitasControle: number
  resgates: number
}

/** Visitas sorteadas, uma Bernoulli por elegível. Sem `Math.random`. */
function visitasSorteadas(r: () => number, elegiveis: number, taxa: number): number {
  let visitas = 0
  for (let i = 0; i < elegiveis; i++) if (r() < taxa) visitas++
  return visitas
}

/**
 * Casas com `f` plantado, para medir a cobertura do intervalo de 90%.
 *
 * O desenho: o grupo de controle visita à taxa de base; o grupo tratado visita
 * à mesma taxa **mais** `f × resgates ÷ elegiveisTratados`. É exatamente o
 * modelo que `estimarF` supõe, e é por isso que a cobertura medida diz algo
 * sobre a fórmula e não sobre o gerador.
 */
export function gerarCasasDeControle(
  quantas: number,
  semente: number = SEMENTE_PADRAO
): CasaDeControle[] {
  const r = sorteador(semente)
  const casas: CasaDeControle[] = []
  for (let i = 0; i < quantas; i++) {
    const nT = inteiro(r, 600, 1200)
    const nC = inteiro(r, 600, 1200)
    const taxaBase = 0.25 + r() * 0.2
    const resgates = Math.round(nT * (0.3 + r() * 0.2))
    const fVerdadeiro = 0.3 + r() * 0.4
    const taxaTratados = Math.min(0.95, taxaBase + (fVerdadeiro * resgates) / nT)
    casas.push({
      fVerdadeiro,
      elegiveisTratados: nT,
      visitasTratados: visitasSorteadas(r, nT, taxaTratados),
      elegiveisControle: nC,
      visitasControle: visitasSorteadas(r, nC, taxaBase),
      resgates
    })
  }
  return casas
}
