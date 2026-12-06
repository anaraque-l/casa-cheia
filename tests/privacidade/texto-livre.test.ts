// tests/privacidade/texto-livre.test.ts — F5 e a barreira 3 da §8.2
//
// "O texto livre do dono passa pelo filtro de padrões. CPF falso válido é
// recusado; 'R$ 1.234,56' passa."
//
// O filtro é a decisão que fechava F5: o texto do dono **não ganha coluna**, e
// nada o persiste. Ele passa por aqui a caminho do prompt, e o que é recusado
// não chega nem ao modelo nem ao banco.

import { describe, it, expect } from 'vitest'

import {
  LIMITE_DE_CARACTERES,
  ErroTextoLivre,
  filtrarTextoLivre
} from '../../lib/privacidade/texto-livre'

describe('o que o filtro recusa', () => {
  it('recusa CPF falso, mas válido nos dígitos verificadores', () => {
    const r = filtrarTextoLivre('o cliente 111.444.777-35 reclamou da fila')
    expect(r.limpo).toBe(false)
    expect(r.achados.map((a) => a.tipo)).toContain('cpf')
  })

  it('recusa CPF escrito só com dígitos, quando os verificadores batem', () => {
    const r = filtrarTextoLivre('anota aí 11144477735')
    expect(r.limpo).toBe(false)
    expect(r.achados.map((a) => a.tipo)).toContain('cpf')
  })

  it('recusa qualquer coisa com cara de CPF pontuado, mesmo com dígito errado', () => {
    const r = filtrarTextoLivre('123.456.789-00')
    expect(r.limpo).toBe(false)
  })

  it('recusa e-mail', () => {
    const r = filtrarTextoLivre('me manda em fulano@exemplo.com.br')
    expect(r.limpo).toBe(false)
    expect(r.achados.map((a) => a.tipo)).toContain('email')
  })

  it('recusa telefone com DDD', () => {
    const r = filtrarTextoLivre('o fornecedor é (21) 98888-7777')
    expect(r.limpo).toBe(false)
    expect(r.achados.map((a) => a.tipo)).toContain('telefone')
  })

  it('recusa CNPJ', () => {
    const r = filtrarTextoLivre('a nota saiu em 11.222.333/0001-81')
    expect(r.limpo).toBe(false)
    expect(r.achados.map((a) => a.tipo)).toContain('cnpj')
  })

  it('junta os achados em vez de parar no primeiro', () => {
    const r = filtrarTextoLivre('111.444.777-35 e fulano@exemplo.com')
    expect(r.achados.length).toBeGreaterThan(1)
  })

  it('o achado não devolve o dado inteiro de volta', () => {
    const r = filtrarTextoLivre('o cliente 111.444.777-35 reclamou')
    for (const a of r.achados) expect(a.trecho).not.toContain('111.444.777-35')
  })
})

describe('o que o filtro deixa passar', () => {
  const passam = [
    'R$ 1.234,56',
    'a segunda-feira some, o sábado lota',
    'ticket médio de R$ 78,90 no jantar',
    'troquei a cartela de 6 para 8 em 05/12/2026',
    'o cupom de 15 reais não se paga com 4 de cada 10',
    'margem de 30% e 148 clientes ativos'
  ]

  for (const texto of passam) {
    it(`deixa passar: ${texto}`, () => {
      const r = filtrarTextoLivre(texto)
      expect(r.limpo, r.achados.map((a) => a.tipo).join(', ')).toBe(true)
      expect(r.achados).toEqual([])
    })
  }

  it('texto vazio é limpo, não erro', () => {
    expect(filtrarTextoLivre('').limpo).toBe(true)
  })
})

describe('limite de tamanho', () => {
  it('texto acima do limite é erro de entrada, não achado de privacidade', () => {
    expect(() => filtrarTextoLivre('a'.repeat(LIMITE_DE_CARACTERES + 1))).toThrow(ErroTextoLivre)
  })

  it('exatamente no limite passa', () => {
    expect(filtrarTextoLivre('a'.repeat(LIMITE_DE_CARACTERES)).limpo).toBe(true)
  })
})

describe('o limite declarado do filtro', () => {
  it('nome de pessoa passa, e o filtro não promete pegá-lo', () => {
    // Está declarado no cabeçalho do módulo: padrão com forma, o filtro pega;
    // nome próprio não tem forma, e nenhuma regex o distingue de um prato.
    const r = filtrarTextoLivre('a Maria da mesa 4 pediu a sobremesa')
    expect(r.limpo).toBe(true)
  })
})
