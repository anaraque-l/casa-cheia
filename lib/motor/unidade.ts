// lib/motor/unidade.ts
//
// Conversão de unidade, a B11 da §3.2 da spec.
//
// A unidade canônica do motor é `pessoa`. Toda série entra aqui antes de
// qualquer conta, porque uma linha em comanda somada a uma linha em pessoa é
// um número sem significado — e é o tipo de erro que não aparece na tela,
// aparece no resultado.

import type { Medida, FatorConversao } from './tipos'

export class ErroUnidade extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroUnidade'
  }
}

function conferirFator(f: FatorConversao): number {
  const p = f?.pessoasPorComanda
  if (typeof p !== 'number' || !Number.isFinite(p) || p <= 0) {
    throw new ErroUnidade(
      `fator de conversão inválido: ${JSON.stringify(f?.pessoasPorComanda)}`
    )
  }
  return p
}

function conferirMedida(m: Medida): Medida {
  if (!m || (m.unidade !== 'comanda' && m.unidade !== 'pessoa')) {
    throw new ErroUnidade(
      `medida sem unidade declarada: ${JSON.stringify(m?.unidade)}`
    )
  }
  if (typeof m.valor !== 'number' || !Number.isFinite(m.valor)) {
    throw new ErroUnidade(`medida sem valor finito: ${JSON.stringify(m?.valor)}`)
  }
  return m
}

/** Medida em pessoas. Já em pessoa, devolve o valor qualquer que seja o fator. */
export function paraPessoas(m: Medida, f: FatorConversao): number {
  conferirMedida(m)
  const p = conferirFator(f)
  return m.unidade === 'pessoa' ? m.valor : m.valor * p
}

/** Medida em comandas. Já em comanda, devolve o valor qualquer que seja o fator. */
export function paraComandas(m: Medida, f: FatorConversao): number {
  conferirMedida(m)
  const p = conferirFator(f)
  return m.unidade === 'comanda' ? m.valor : m.valor / p
}

/**
 * Ticket por pessoa.
 *
 * Ticket declarado em comanda é **dividido** pelo fator; ticket já em pessoa
 * não é tocado. Sentido oposto ao de `paraPessoas`, e de propósito: uma
 * contagem de comandas vira mais pessoas, mas o dinheiro de uma comanda,
 * repartido entre as pessoas dela, vira menos por cabeça.
 */
export function ticketPorPessoa(ticket: Medida, f: FatorConversao): number {
  conferirMedida(ticket)
  const p = conferirFator(f)
  return ticket.unidade === 'pessoa' ? ticket.valor : ticket.valor / p
}

/** Série mista, toda em pessoa, na ordem de entrada. */
export function normalizarSerie(linhas: Medida[], f: FatorConversao): number[] {
  conferirFator(f)
  return linhas.map((m) => paraPessoas(m, f))
}
