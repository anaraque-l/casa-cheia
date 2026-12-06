// lib/motor/padroes.ts
//
// Os padrões que o produto usa quando o dono não informa um número.
//
// **Regra desta arquivo:** nada aqui é "número de mercado". Todo valor traz a
// fonte, o método, o tamanho da amostra e o limite de generalização, porque é
// exatamente o tipo de número que entra numa conta e some. Se um valor não tem
// fonte aberta com método, ele não entra — vira `[LACUNA]` e a tela pede ao
// dono.

import type { NivelEvidencia } from './tipos'

/**
 * Formato de serviço, **não** tipo de cozinha.
 *
 * A distinção importa e custou uma descoberta: a única fonte brasileira aberta
 * e revisada por pares com método publicado estratifica CMV por **formato de
 * serviço** (como o cliente se serve e paga), não por culinária. Não existe
 * benchmark brasileiro aberto por tipo de cozinha.
 *
 * Consequência prática: `restaurante.cozinha` **não serve** para escolher o
 * CMV padrão. É preciso o formato, que é outro dado.
 */
export type FormatoServico = 'por_quilo' | 'a_la_carte' | 'lanchonete_bar'

/**
 * CMV médio por formato de serviço, em fração de 0 a 1.
 *
 * FONTE ÚNICA: RAYMUNDO, L. *Gestão & Produção*, v. 22, n. 2, 2015.
 * DOI 10.1590/0104-530X826-13. Texto completo aberto.
 *
 * MÉTODO E LIMITE, que precisam viajar junto com os números:
 * - Amostra: filiados a associação do setor em Florianópolis (SC), coleta de
 *   janeiro a maio de 2013. De 126 da população, **23 analisados**, sendo 22
 *   micro e pequenas empresas.
 * - **O próprio autor desaconselha generalizar.** Uma cidade, um ano, menos de
 *   duas dezenas de casos.
 * - A amplitude observada vai de **19% a 60%**. A média geral é 36,2% simples
 *   e 34,13% ponderada. Ou seja: a dispersão é maior que a diferença entre as
 *   categorias, e um padrão errado erra a margem na mesma proporção.
 *
 * Por isso o padrão é **ponto de partida que o dono corrige**, nunca um valor
 * que o produto defenda. Quando ele vem daqui, a linha grava
 * `origem_fator = 'padrao_categoria'`, e a tela diz de onde veio.
 */
export const CMV_PADRAO_POR_FORMATO: Readonly<Record<FormatoServico, number>> = {
  por_quilo: 0.496,
  a_la_carte: 0.3524,
  lanchonete_bar: 0.285
}

/** Faixa observada na mesma fonte. Fora dela, o número do dono merece conferência. */
export const CMV_FAIXA_OBSERVADA = { minimo: 0.19, maximo: 0.60 } as const

/**
 * A procedência, em uma linha, para a tela poder mostrar sem que ninguém
 * precise abrir o código. Texto de template — o modelo nunca escreve isto.
 */
export const CMV_PADRAO_PROCEDENCIA =
  'Média por formato de serviço em 23 estabelecimentos de uma capital do Sul, ' +
  'coletados em 2013, com amplitude de 19% a 60%. É ponto de partida, não ' +
  'referência de mercado: confira com o seu número.'

/**
 * Janelas de retorno, em dias.
 *
 * **Não existe ótimo medido.** Nenhum estudo aberto compara janelas e elege
 * uma; 30, 60 e 90 são convenção. A literatura revisada por pares define
 * "cliente recorrente" como ≥2 visitas **sem janela**, tratando o tempo desde
 * a última visita como variável contínua. As janelas usadas em estudos de
 * promoção são curtas e não justificadas — duas semanas, cinco semanas, uma
 * semana (com os próprios autores admitindo ser curta demais).
 *
 * Por isso o produto **não elege uma**: reporta as três como curva acumulada,
 * e quem lê decide. Sai mais barato que escolher, e é mais honesto que fingir
 * que a escolha tem base.
 */
export const JANELAS_DE_RETORNO_DIAS = [30, 60, 90] as const

/**
 * Regra de leitura da cartela, que vem de experimento de campo e não de
 * opinião.
 *
 * A frequência de compra **acelera** perto da recompensa e **volta ao ritmo
 * inicial logo depois dela** — o intervalo entre visitas após o primeiro
 * prêmio cai de volta ao do começo da cartela, não ao ritmo acelerado do fim.
 * Ou seja: aceleração no fim da cartela é artefato de proximidade da meta,
 * **não hábito novo**.
 *
 * Consequência para o produto: ler retorno dentro de um pedaço de cartela
 * superestima retenção. A unidade de análise é o **ciclo completo da cartela**,
 * e é por isso que esta constante existe em vez de ficar como comentário.
 */
export const RETORNO_SE_LE_POR_CICLO_DE_CARTELA = true

/**
 * O fator da §3.8: quantos desvios-padrão separam o efeito mínimo detectável
 * de zero.
 *
 * 2,8 não é escolha de gosto. É z(0,975) + z(0,80) = 1,959964 + 0,841621 =
 * 2,8016, o fator padrão para 80% de poder a 5% bilateral. Fica como constante
 * exportada, e nunca como número solto numa fórmula, porque é um parâmetro
 * declarado do desenho — quem mudar o poder ou a confiança muda este valor, e
 * precisa saber que está mudando.
 *
 * **E ele tem um limite que precisa viajar junto.** 2,8 vem da normal, que
 * vale quando a amostra é grande. Com poucos pares o multiplicador correto é
 * o da t, e a diferença não é decorativa: `K_T_POR_PARES` abaixo. Usar 2,8
 * com 4 pares **subestima o efeito mínimo real em cerca de 1,5 vez** — ou
 * seja, o produto prometeria enxergar um efeito menor do que consegue.
 */
export const K_EFEITO_MINIMO = 2.8

/**
 * Multiplicador baseado na t, por número de pares, para o desenho pareado.
 *
 * Onde o número de pares é conhecido e pequeno, é este que vale, não o 2,8.
 * Fora desta tabela, cai para `K_EFEITO_MINIMO`, e aí o resultado é otimista
 * — o que precisa ser dito ao lado do número, não escondido.
 */
export const K_T_POR_PARES: Readonly<Record<number, number>> = {
  4: 4.161,
  6: 3.490,
  8: 3.261
}

/**
 * Piso do p-valor bilateral de um teste de permutação pareado com `n` pares.
 *
 * Com n pares existem 2^n trocas de sinal, e cada padrão e o seu negativo dão
 * a mesma estatística em módulo, então o menor p alcançável é 2^(1−n). Isso é
 * aritmética do desenho, não propriedade dos dados: **com 3 pares o p nunca
 * desce de 0,25; com 4, de 0,125; com 5, de 0,0625.** Só a partir de 6 pares
 * existe algum resultado abaixo de 0,05, e mesmo assim só com varredura
 * perfeita.
 *
 * Existe para que a tela nunca prometa significância que o desenho impede.
 */
export function pisoDoPValor(pares: number): number {
  if (!Number.isInteger(pares) || pares < 1) return 1
  return Math.min(1, Math.pow(2, 1 - pares))
}

/**
 * Pares fechados a partir dos quais a escada da §3.7 aceita chamar a evidência
 * de `forte`. Vem da spec (§3.7), não de literatura externa.
 */
export const PARES_MINIMOS_PARA_FORTE = 3

/** Níveis, na ordem em que destravam. Útil para dizer o que um bloqueio resolve. */
export const ORDEM_DOS_NIVEIS: readonly NivelEvidencia[] = ['fraca', 'media', 'forte']

/**
 * §4.3 — a régua do horário vazio.
 *
 * Um horário é vazio quando a média de check-ins dele fica **abaixo** de
 * metade da mediana dos horários da casa. O 0,5 é escolha de produto, sem
 * fonte externa: é o corte que separa "pouco movimento" de "o movimento
 * normal daqui". Fica como constante exportada para a tela de travas poder
 * citá-la pelo nome, e para que mudá-la seja uma decisão consciente.
 */
export const LIMITE_VAZIO = 0.5

/**
 * §4.3, Inv. 2 — semanas de mapa abaixo das quais o produto não decide nada
 * sobre horário. Com menos que isso, `lerHorarios` devolve as listas vazias e
 * a tela diz "ainda não sei".
 */
export const SEMANAS_MINIMAS_DE_MAPA = 3
