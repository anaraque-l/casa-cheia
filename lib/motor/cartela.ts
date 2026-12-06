// lib/motor/cartela.ts
//
// Leitura da cartela de selos e a regra de troca — a §4.2 da spec.
//
// Sem I/O, sem relógio, sem `Math.random`. A distribuição que entra aqui é
// sempre **contagem de clientes por selo**, nunca lista de cliente: a §8 não
// deixa o produto ver quem é quem, e o motor não precisa saber.

import { nomear } from './numeros'
import type { NumeroNomeado } from './tipos'

export class ErroCartela extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroCartela'
  }
}

/** Clientes por selo, de 1 a `total − 1`. Quem fecha a cartela sai dela. */
export type Distribuicao = { selos: number; clientes: number }[]

function conferirTotal(total: number, campo = 'total'): number {
  if (!Number.isInteger(total) || total < 2) {
    throw new ErroCartela(`${campo} de selos precisa ser inteiro ≥ 2: ${String(total)}`)
  }
  return total
}

function conferirDistribuicao(d: Distribuicao, total: number): Distribuicao {
  if (!Array.isArray(d)) throw new ErroCartela('distribuição precisa ser lista')
  for (const linha of d) {
    if (!Number.isInteger(linha?.selos) || linha.selos < 1 || linha.selos > total - 1) {
      throw new ErroCartela(
        `selo fora de 1..${total - 1}: ${String(linha?.selos)} — quem fecha a cartela sai dela`
      )
    }
    if (!Number.isInteger(linha?.clientes) || linha.clientes < 0) {
      throw new ErroCartela(`clientes precisa ser inteiro ≥ 0: ${String(linha?.clientes)}`)
    }
  }
  return d
}

/**
 * Lê a cartela: quantos clientes estão ativos nela e quantos estão a um selo
 * do prêmio. São os dois números que a frente de cartela da §4.7 usa para
 * decidir, e os dois que a tela 3 mostra.
 */
export function lerCartela(
  d: Distribuicao,
  total: number
): {
  ativos: number
  aUmDoPremio: number
  numeros: Record<string, NumeroNomeado>
} {
  conferirTotal(total)
  conferirDistribuicao(d, total)

  const ativos = d.reduce((s, x) => s + x.clientes, 0)
  const aUmDoPremio = d
    .filter((x) => x.selos === total - 1)
    .reduce((s, x) => s + x.clientes, 0)

  return {
    ativos,
    aUmDoPremio,
    numeros: {
      cartela_ativos: nomear(
        'cartela_ativos',
        ativos,
        'contagem',
        0,
        'clientes com cartela começada'
      ),
      cartela_a_um_do_premio: nomear(
        'cartela_a_um_do_premio',
        aUmDoPremio,
        'contagem',
        0,
        'clientes a um selo do prêmio'
      ),
      cartela_total_selos: nomear(
        'cartela_total_selos',
        total,
        'contagem',
        0,
        'selos para fechar a cartela'
      )
    }
  }
}

/**
 * A regra de troca da §4.2, em uma linha:
 *
 * ```
 * faltavam = totalAntigo − selos
 * novo = min( max( ceil(selos × totalNovo ÷ totalAntigo), totalNovo − faltavam ),
 *             totalNovo − 1 )
 * ```
 *
 * O `max` garante que **ninguém fica mais longe do prêmio**: faltam no máximo
 * as mesmas visitas que faltavam. O `min` garante que **ninguém ganha o prêmio
 * sem visitar**: todo mundo fica a pelo menos um selo.
 *
 * As duas tabelas escritas à mão (6→5 e 6→8) e a varredura de 3 a 12 estão em
 * `tests/motor/cartela.test.ts`.
 */
export function selosAposTroca(
  selos: number,
  totalAntigo: number,
  totalNovo: number
): number {
  conferirTotal(totalAntigo, 'totalAntigo')
  conferirTotal(totalNovo, 'totalNovo')
  if (!Number.isInteger(selos) || selos < 1 || selos > totalAntigo - 1) {
    throw new ErroCartela(`selos fora de 1..${totalAntigo - 1}: ${String(selos)}`)
  }

  const faltavam = totalAntigo - selos
  const proporcional = Math.ceil((selos * totalNovo) / totalAntigo)
  return Math.min(Math.max(proporcional, totalNovo - faltavam), totalNovo - 1)
}

/**
 * Converte a distribuição inteira para a cartela nova.
 *
 * Dois selos antigos podem cair no mesmo selo novo (6→5 funde o 4 e o 5), e
 * por isso os clientes são **somados** por selo de destino. A soma total não
 * muda: é a Inv. 3 da §4.2.
 *
 * `ninguemMaisLonge` é `true` por construção — a regra acima o garante — e o
 * teste de varredura o prova para todo par de 3 a 12. O campo existe para a
 * tela poder dizer isso ao dono sem repetir a conta.
 */
export function trocarCartela(
  d: Distribuicao,
  totalAntigo: number,
  totalNovo: number
): {
  nova: Distribuicao
  ninguemMaisLonge: true
  numeros: Record<string, NumeroNomeado>
} {
  conferirTotal(totalAntigo, 'totalAntigo')
  conferirTotal(totalNovo, 'totalNovo')
  conferirDistribuicao(d, totalAntigo)

  const porSelo = new Map<number, number>()
  for (const linha of d) {
    const novo = selosAposTroca(linha.selos, totalAntigo, totalNovo)
    porSelo.set(novo, (porSelo.get(novo) ?? 0) + linha.clientes)
  }

  const nova: Distribuicao = [...porSelo.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([selos, clientes]) => ({ selos, clientes }))

  return {
    nova,
    ninguemMaisLonge: true,
    numeros: lerCartela(nova, totalNovo).numeros
  }
}
