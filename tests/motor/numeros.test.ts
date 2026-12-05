// tests/motor/numeros.test.ts — as duas invariantes da §3.1 da spec

import { describe, it, expect } from 'vitest'
import { nomear, fundir, formatarPtBr, ErroNumero } from '../../lib/motor/numeros'
import { NOMES_DE_NUMERO } from '../../lib/motor/tipos'

describe('§3.1, Inv. 1: nomear é determinística e formata em pt-BR', () => {
  it('milhar com ponto e decimal com vírgula', () => {
    expect(formatarPtBr(1234.56, 2)).toBe('1.234,56')
    expect(formatarPtBr(1234567, 0)).toBe('1.234.567')
    expect(formatarPtBr(999, 0)).toBe('999')
    expect(formatarPtBr(1000, 0)).toBe('1.000')
    expect(formatarPtBr(0, 2)).toBe('0,00')
    expect(formatarPtBr(-1234.5, 2)).toBe('-1.234,50')
  })

  it('R$ à frente quando a unidade é BRL', () => {
    const n = nomear('margem_incremental', 1234.56, 'BRL', 2, 'margem incremental por semana')
    expect(n.formatado).toBe('R$ 1.234,56')
  })

  it('% ao fim quando a unidade é pp, sem multiplicar por 100', () => {
    // a convenção: o valor de `pp` já está em pontos percentuais
    const n = nomear('taxa_canibalizacao', 86, 'pp', 0, 'parte do benefício para quem já viria')
    expect(n.formatado).toBe('86%')
    expect(n.valor).toBe(86)
  })

  it('unidade de contagem não ganha prefixo nem sufixo', () => {
    expect(nomear('clientes_a_mais', 3, 'pessoa', 0, 'clientes a mais por semana').formatado)
      .toBe('3')
  })

  it('mesma entrada, mesma saída', () => {
    const a = nomear('ticket_medio', 60, 'BRL', 2, 'ticket médio')
    const b = nomear('ticket_medio', 60, 'BRL', 2, 'ticket médio')
    expect(a).toEqual(b)
  })

  it('nome fora da forma do marcador da §4.4 não passa', () => {
    expect(() => nomear('Clientes A Mais', 3, 'pessoa', 0, 'x')).toThrow(ErroNumero)
    expect(() => nomear('ab', 3, 'pessoa', 0, 'x')).toThrow(ErroNumero)
    expect(() => nomear('1_errado', 3, 'pessoa', 0, 'x')).toThrow(ErroNumero)
  })

  it('todo nome já fixado nos documentos passa na forma do marcador', () => {
    for (const nome of NOMES_DE_NUMERO) {
      expect(() => nomear(nome, 1, 'contagem', 0, 'rótulo')).not.toThrow()
    }
  })
})

describe('§3.1, Inv. 2: fundir', () => {
  const a = { clientes_a_mais: nomear('clientes_a_mais', 3, 'pessoa', 0, 'clientes a mais') }
  const b = { ticket_medio: nomear('ticket_medio', 60, 'BRL', 2, 'ticket médio') }

  it('junta dicionários diferentes', () => {
    expect(Object.keys(fundir(a, b)).sort()).toEqual(['clientes_a_mais', 'ticket_medio'])
  })

  it('nome duplicado com valor igual é aceito', () => {
    const a2 = { clientes_a_mais: nomear('clientes_a_mais', 3, 'pessoa', 0, 'clientes a mais') }
    expect(() => fundir(a, a2)).not.toThrow()
    expect(fundir(a, a2).clientes_a_mais.valor).toBe(3)
  })

  it('nome duplicado com valor diferente lança', () => {
    const a3 = { clientes_a_mais: nomear('clientes_a_mais', 4, 'pessoa', 0, 'clientes a mais') }
    expect(() => fundir(a, a3)).toThrow(ErroNumero)
  })
})

describe('§3.1: sinal de dinheiro negativo', () => {
  it('o menos vem antes do R$, como se escreve em pt-BR', () => {
    const n = nomear('margem_incremental', -76, 'BRL', 2, 'margem incremental')
    expect(n.formatado).toBe('-R$ 76,00')
  })

  it('negativo em pp mantém o menos à frente e o % ao fim', () => {
    expect(nomear('cmv_percentual', -3.5, 'pp', 1, 'variação').formatado).toBe('-3,5%')
  })
})
