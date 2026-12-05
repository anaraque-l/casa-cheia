// lib/motor/emd.ts
//
// Efeito mínimo detectável — a §3.8 da spec.
//
// Duas contas diferentes, com dois multiplicadores diferentes, e isso **não** é
// detalhe de implementação: no DiD os graus de liberdade vêm de dezenas de
// dias, e a normal serve; no pareado vêm de uma mão de pares, e a normal
// subestima o efeito mínimo em cerca de um sexto. Usar 2,8 nos dois prometeria
// ao dono enxergar um efeito menor do que o desenho consegue.

import { nomear } from './numeros'
import { K_EFEITO_MINIMO, K_T_POR_PARES } from './padroes'
import type { NumeroNomeado } from './tipos'

/**
 * Piso de diferenças fechadas, vindo da §3.4: abaixo de 8 o teste de
 * permutação não tem margem — o p pode cruzar 0,05 em 6, mas só no padrão mais
 * extremo de todos. Com 8, seis padrões diferentes rejeitam.
 */
export const PISO_DE_PARES = 8

/** Teto da busca de `paresParaEfeito`: um ano de pares, e aí não adianta mais. */
const TETO_DE_PARES = 365

export class ErroEmd extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroEmd'
  }
}

export type DesenhoDid = {
  diasAlvoAntes: number
  diasAlvoDepois: number
  diasCompAntes: number
  diasCompDepois: number
}

/** Desvio-padrão amostral, em n − 1. */
export function desvioPadraoDiario(clientes: number[]): number {
  if (!Array.isArray(clientes) || clientes.length < 2) {
    throw new ErroEmd('desvio-padrão amostral precisa de ao menos dois dias')
  }
  const n = clientes.length
  const media = clientes.reduce((s, x) => s + x, 0) / n
  const soma = clientes.reduce((s, x) => s + (x - media) ** 2, 0)
  return Math.sqrt(soma / (n - 1))
}

/**
 * Efeito mínimo do desenho de diferença em diferenças.
 *
 * O `k` fica como parâmetro com default 2,8 — que é z(0,975) + z(0,80) — porque
 * aqui ele está certo: os graus de liberdade vêm da contagem de dias.
 */
export function emdDid(
  sigma: number,
  d: DesenhoDid,
  k: number = K_EFEITO_MINIMO
): { erroPadrao: number; emd: number; numeros: Record<string, NumeroNomeado> } {
  const dias = [d?.diasAlvoAntes, d?.diasAlvoDepois, d?.diasCompAntes, d?.diasCompDepois]
  for (const [i, v] of dias.entries()) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) {
      throw new ErroEmd(`contador de dias ${i} precisa ser positivo: ${JSON.stringify(v)}`)
    }
  }
  if (typeof sigma !== 'number' || !Number.isFinite(sigma) || sigma < 0) {
    throw new ErroEmd(`sigma precisa ser não negativo: ${JSON.stringify(sigma)}`)
  }

  const erroPadrao = sigma * Math.sqrt(dias.reduce((s, v) => s + 1 / (v as number), 0))
  const emd = k * erroPadrao

  return {
    erroPadrao,
    emd,
    numeros: {
      efeito_minimo_detectavel: nomear(
        'efeito_minimo_detectavel',
        emd,
        'pessoa',
        1,
        'menor efeito que este desenho consegue enxergar, por dia'
      )
    }
  }
}

/**
 * Multiplicador da t para o desenho pareado, por número de pares planejados.
 *
 * t(0,975) + t(0,80) com n − 1 graus. A tabela de `padroes.ts` traz 4, 6 e 8,
 * que são os três que o MVP usa.
 *
 * Fora da tabela, usa-se o valor do **maior n tabelado que não passa do n
 * recebido**, com piso no valor de 4 pares. Como o multiplicador cai quando o n
 * sobe, essa regra sempre devolve um multiplicador maior ou igual ao correto —
 * ou seja, erra para o lado de exigir mais evidência, nunca para o lado de
 * prometer sensibilidade que não existe.
 */
export function multiplicadorPareado(pares: number): number {
  const tabelados = Object.keys(K_T_POR_PARES)
    .map(Number)
    .sort((a, b) => a - b)
  const menor = tabelados[0]
  if (pares <= menor) return K_T_POR_PARES[menor]
  let escolhido = menor
  for (const n of tabelados) if (n <= pares) escolhido = n
  return K_T_POR_PARES[escolhido]
}

/**
 * Efeito mínimo do desenho pareado.
 *
 * erroPadrao = desvioAmostral(d) ÷ raiz(paresPlanejados)
 * emd = multiplicador da t × erroPadrao
 *
 * **Não existe parâmetro `k` aqui**, de propósito: quem chamasse com 2,8
 * receberia um número otimista sem nenhum aviso. O multiplicador usado volta na
 * saída, porque é ele que explica por que o número é o que é.
 */
export function emdPareado(
  d: number[],
  paresPlanejados: number
): {
  emd: number
  erroPadrao: number
  multiplicador: number
  paresParaEfeito: (efeito: number) => number
  numeros: Record<string, NumeroNomeado>
} {
  if (!Number.isInteger(paresPlanejados) || paresPlanejados < 1) {
    throw new ErroEmd(
      `pares planejados precisa ser inteiro positivo: ${JSON.stringify(paresPlanejados)}`
    )
  }
  const desvio = desvioPadraoDiario(d)
  const multiplicador = multiplicadorPareado(paresPlanejados)
  const erroPadrao = desvio / Math.sqrt(paresPlanejados)
  const emd = multiplicador * erroPadrao

  /**
   * Quantos pares para enxergar um efeito deste tamanho.
   *
   * Responde a **duas** perguntas e devolve a mais exigente: a potência pede um
   * n, e o piso do p da §3.4 pede outro. Uma função que só olhasse a potência
   * devolveria 6 para um efeito de 4 e prometeria ao dono uma leitura que o
   * teste de permutação não pode devolver.
   */
  const paresParaEfeito = (efeito: number): number => {
    if (typeof efeito !== 'number' || !Number.isFinite(efeito) || efeito <= 0) {
      throw new ErroEmd(`efeito precisa ser positivo: ${JSON.stringify(efeito)}`)
    }
    for (let n = 1; n <= TETO_DE_PARES; n++) {
      if ((multiplicadorPareado(n) * desvio) / Math.sqrt(n) <= efeito) {
        return Math.max(n, PISO_DE_PARES)
      }
    }
    return TETO_DE_PARES
  }

  return {
    emd,
    erroPadrao,
    multiplicador,
    paresParaEfeito,
    numeros: {
      efeito_minimo_detectavel: nomear(
        'efeito_minimo_detectavel',
        emd,
        'pessoa',
        2,
        'menor efeito que este sorteio consegue enxergar, por turno'
      )
    }
  }
}
