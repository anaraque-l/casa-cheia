// lib/dados/protecao.ts
//
// Etapa "anonimizar" do tratamento da semana: a contagem pequena de clientes
// nunca sai exata.
//
// A tela de permissão promete ao dono que "contagem pequena aparece como
// 'menos de 5'". Esta é a regra que cumpre a promessa, num lugar só. Ela roda
// na leitura, antes de qualquer número chegar à tela ou ao modelo: quem monta
// a tela e quem monta o prompt recebem o número já protegido, e não precisam
// lembrar de nada.
//
// Por que 5: com 1, 2 ou 3 clientes numa faixa, o dono reconhece a pessoa
// ("os dois que vêm toda sexta"). Cinco é o piso usual de supressão de célula
// pequena em estatística oficial, e é escolha de produto, não lei.
// [INFERÊNCIA] Revisar com o jurídico antes de abrir para casas reais.

import { formatarPtBr } from '../motor/numeros'
import type { Distribuicao } from '../motor/cartela'
import type { NumeroNomeado } from '../motor/tipos'

/** Abaixo disto, a contagem de clientes sai como faixa, nunca exata. */
export const K_MINIMO = 5

/** O que a tela e o modelo veem no lugar da contagem pequena. */
export const TEXTO_DA_CONTAGEM_PEQUENA = 'menos de 5'

/**
 * Os números que contam **clientes**. É lista fechada de propósito: número
 * novo de gente entra aqui, ou fica de fora da proteção, e o teste
 * `todo número de contagem está classificado` falha até alguém decidir.
 */
export const CONTAGENS_DE_CLIENTES: ReadonlySet<string> = new Set([
  'cartela_ativos',
  'cartela_a_um_do_premio',
  'cartela_vencendo_7_dias',
  'cartela_uma_visita',
])

/**
 * Contagens que não são de gente, e por isso ficam exatas: quantos horários,
 * quantos selos tem a cartela, quantos meses de uso, de cada dez resgates.
 * Ninguém se reconhece num "3 horários vazios".
 */
export const CONTAGENS_QUE_NAO_SAO_DE_CLIENTES: ReadonlySet<string> = new Set([
  'cartela_total_selos',
  'horarios_mediana_checkins',
  'horarios_limite_vazio_checkins',
  'horarios_vazios_contagem',
  'beneficio_equilibrio_em_10',
  'casa_meses_de_uso',
])

/** Check-in por turno (`horarios_checkins_<dia>_<periodo>`) é média de visitas, não gente contada. */
function ehMediaDeTurno(nome: string): boolean {
  return /^horarios_checkins_/.test(nome)
}

export function ehContagemDeClientes(n: Pick<NumeroNomeado, 'nome'>): boolean {
  return CONTAGENS_DE_CLIENTES.has(n.nome)
}

/** Verdadeiro quando a contagem precisa sair como faixa. Zero não identifica ninguém. */
export function contagemPequena(valor: number): boolean {
  return valor > 0 && valor < K_MINIMO
}

/**
 * Protege um número. Contagem de clientes entre 1 e 4 sai com o `formatado`
 * "menos de 5" e **sem o valor exato**: o `valor` vira o piso da faixa (1), e
 * `protegido` diz a quem lê que aquilo é faixa. O valor cru não fica guardado
 * em lugar nenhum do objeto, porque o objeto inteiro vai para o navegador.
 */
export function protegerNumero(n: NumeroNomeado): NumeroNomeado {
  if (!ehContagemDeClientes(n) || !contagemPequena(n.valor)) return n
  return { ...n, valor: 1, formatado: TEXTO_DA_CONTAGEM_PEQUENA, protegido: true }
}

/** Protege um dicionário inteiro. Devolve um objeto novo; o de entrada não muda. */
export function protegerNumeros<T extends Record<string, NumeroNomeado>>(numeros: T): T {
  const saida: Record<string, NumeroNomeado> = {}
  for (const [chave, n] of Object.entries(numeros)) saida[chave] = protegerNumero(n)
  return saida as T
}

/** A faixa de selos da cartela, já protegida para a tela. */
export type LinhaProtegida = { selos: number; clientes: number; protegido?: true }

/**
 * A distribuição de selos para a tela. Faixa com 1 a 4 clientes sai com
 * `clientes: 0` e `protegido`, e a tela escreve "menos de 5".
 *
 * O custo, dito: a conta do editor de cartela, que roda no navegador, passa a
 * contar sem essas faixas. Cada faixa protegida tira no máximo 4 clientes da
 * conta. É o preço de o número exato não sair do servidor.
 */
export function protegerDistribuicao(d: Distribuicao): LinhaProtegida[] {
  return d.map((linha) =>
    contagemPequena(linha.clientes)
      ? { selos: linha.selos, clientes: 0, protegido: true as const }
      : { selos: linha.selos, clientes: linha.clientes }
  )
}

/** Como uma contagem de clientes aparece escrita: exata a partir de 5, faixa abaixo. */
export function contagemParaTexto(valor: number): string {
  return contagemPequena(valor) ? TEXTO_DA_CONTAGEM_PEQUENA : formatarPtBr(valor, 0)
}

/** Para o teste de classificação: todo nome de contagem tem de cair numa das listas. */
export function contagemClassificada(nome: string): boolean {
  return CONTAGENS_DE_CLIENTES.has(nome) || CONTAGENS_QUE_NAO_SAO_DE_CLIENTES.has(nome) || ehMediaDeTurno(nome)
}
