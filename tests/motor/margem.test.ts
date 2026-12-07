// tests/motor/margem.test.ts — as seis invariantes da §3.9 da spec
//
// Todo número esperado aqui foi escrito à mão, não copiado da saída da função.
// É a única forma de o teste servir: conta conferida fora do código.

import { describe, it, expect } from 'vitest'
import { calcularMargem, calcularCanibalizacao, ratearRecompensa } from '../../lib/motor/margem'
import { ErroUnidade } from '../../lib/motor/unidade'
import type { Medida } from '../../lib/motor/tipos'

const semBeneficioExtra = {
  custoDoisPorUm: 40,
  recompensasNaSemana: 0,
  custoPorRecompensa: 0,
  visitasDaCartelaNaSemana: 0
}

describe('§3.9, Inv. 1: margem incremental', () => {
  it('3 × 60 × (1 − 0,35) − 40 = 77, o caso do §4.3 da stack', () => {
    const r = calcularMargem({
      clientesAMais: 3,
      ticketPorPessoa: 60,
      cmv: 0.35,
      ...semBeneficioExtra
    })
    expect(r.margemIncremental).toBeCloseTo(77, 10)
    expect(r.numeros.margem_incremental.formatado).toBe('R$ 77,00')
  })

  it('o custo das recompensas entra inteiro na subtração, não rateado', () => {
    // 10 × 50 × 0,7 = 350; − 0 de 2x1; − 4 × 25 = 100  →  250
    const r = calcularMargem({
      clientesAMais: 10,
      ticketPorPessoa: 50,
      cmv: 0.3,
      custoDoisPorUm: 0,
      recompensasNaSemana: 4,
      custoPorRecompensa: 25,
      visitasDaCartelaNaSemana: 40
    })
    expect(r.margemIncremental).toBeCloseTo(250, 10)
  })
})

describe('§3.9, Inv. 2: a unidade do dinheiro', () => {
  it('ticket declarado em comanda, sem converter, lança ErroUnidade', () => {
    // montado à mão: o tipo impede escrever isto normalmente, e é exatamente
    // o engano que a B11 existe para pegar
    const ticketPorComanda = { valor: 60, unidade: 'comanda' } as unknown as number
    expect(() =>
      calcularMargem({
        clientesAMais: 3,
        ticketPorPessoa: ticketPorComanda,
        cmv: 0.35,
        ...semBeneficioExtra
      })
    ).toThrow(ErroUnidade)
  })

  it('clientes a mais como Medida, em vez de número em pessoa, também lança', () => {
    // Tipado como `Medida` de proposito: o nome do teste promete que a
    // recusa e de uma medida com unidade, e nao de um objeto qualquer.
    const medida: Medida = { valor: 3, unidade: 'comanda' }
    const emComanda = medida as unknown as number
    expect(() =>
      calcularMargem({
        clientesAMais: emComanda,
        ticketPorPessoa: 60,
        cmv: 0.35,
        ...semBeneficioExtra
      })
    ).toThrow(ErroUnidade)
  })

  it('cmv em porcentagem, e não em fração, é recusado', () => {
    expect(() =>
      calcularMargem({
        clientesAMais: 3,
        ticketPorPessoa: 60,
        cmv: 35,
        ...semBeneficioExtra
      })
    ).toThrow(ErroUnidade)
  })

  it('cmv fica em pp no dicionário, sem multiplicar duas vezes', () => {
    const r = calcularMargem({
      clientesAMais: 3,
      ticketPorPessoa: 60,
      cmv: 0.35,
      ...semBeneficioExtra
    })
    expect(r.numeros.cmv_percentual.valor).toBeCloseTo(35, 10)
    expect(r.numeros.cmv_percentual.formatado).toBe('35,0%')
  })
})

describe('§3.9, Inv. 3: rateio da recompensa', () => {
  it('4 recompensas de R$ 25 em 40 visitas: R$ 2,50 por visita, R$ 100 no total', () => {
    const r = ratearRecompensa(4, 25, 40)
    expect(r.custoTotal).toBeCloseTo(100, 10)
    expect(r.custoRateadoPorVisita).toBeCloseTo(2.5, 10)
    expect(r.numeros.custo_recompensa.formatado).toBe('R$ 100,00')
  })

  it('sem visita de cartela na semana, o rateado é 0 e o total continua inteiro', () => {
    const r = ratearRecompensa(2, 30, 0)
    expect(r.custoTotal).toBeCloseTo(60, 10)
    expect(r.custoRateadoPorVisita).toBe(0)
    expect(Number.isFinite(r.custoRateadoPorVisita)).toBe(true)
  })

  it('Inv. 6b: o rateado por visita agora tem nome, e sai no dicionário', () => {
    // a ordem foi respeitada: enquanto `custo_rateado_por_visita` não estava
    // em NOMES_DE_NUMERO, o valor existia como campo e não ia para a tela
    const r = ratearRecompensa(4, 25, 40)
    expect(Object.keys(r.numeros).sort()).toEqual([
      'custo_rateado_por_visita',
      'custo_recompensa'
    ])
    expect(r.numeros.custo_rateado_por_visita.formatado).toBe('R$ 2,50')
    expect(r.numeros.custo_rateado_por_visita.valor).toBe(r.custoRateadoPorVisita)
  })

  it('os dois nomes do rateio estão em NOMES_DE_NUMERO', async () => {
    const { NOMES_DE_NUMERO } = await import('../../lib/motor/tipos')
    for (const chave of Object.keys(ratearRecompensa(4, 25, 40).numeros)) {
      expect(NOMES_DE_NUMERO as readonly string[]).toContain(chave)
    }
  })
})

describe('§3.9, Inv. 4: canibalização', () => {
  it('50 check-ins e 12 clientes a mais: 38 canibalizados, 76%', () => {
    const r = calcularCanibalizacao({ checkinsComBeneficio: 50, clientesAMais: 12 })
    expect(r.canibalizados).toBe(38)
    expect(r.taxa).toBeCloseTo(76, 10)
    expect(r.numeros.taxa_canibalizacao.formatado).toBe('76%')
  })

  it('clientes a mais acima dos check-ins não produz número negativo', () => {
    const r = calcularCanibalizacao({ checkinsComBeneficio: 10, clientesAMais: 15 })
    expect(r.canibalizados).toBe(0)
    expect(r.taxa).toBe(0)
  })

  it('sem check-in nenhum, a taxa é 0 e não NaN', () => {
    const r = calcularCanibalizacao({ checkinsComBeneficio: 0, clientesAMais: 0 })
    expect(r.taxa).toBe(0)
    expect(Number.isNaN(r.taxa)).toBe(false)
  })

  it('o mock do contrato de front fecha: 21 check-ins e 3 a mais dão 18 e 86%', () => {
    const r = calcularCanibalizacao({ checkinsComBeneficio: 21, clientesAMais: 3 })
    expect(r.canibalizados).toBe(18)
    expect(Math.round(r.taxa)).toBe(86)
  })
})

describe('§3.9, Inv. 5: margem negativa aparece', () => {
  it('benefício que custa mais do que traz devolve negativo, sem piso em zero', () => {
    // 1 × 40 × 0,6 = 24; − 100 de 2x1  →  −76
    const r = calcularMargem({
      clientesAMais: 1,
      ticketPorPessoa: 40,
      cmv: 0.4,
      custoDoisPorUm: 100,
      recompensasNaSemana: 0,
      custoPorRecompensa: 0,
      visitasDaCartelaNaSemana: 0
    })
    expect(r.margemIncremental).toBeCloseTo(-76, 10)
    expect(r.numeros.margem_incremental.formatado).toBe('-R$ 76,00')
  })
})

describe('§3.9, Inv. 6: campo de retorno e chave do dicionário', () => {
  it('as duas chaves estão presentes, e nenhuma chave `taxa` solta existe', () => {
    const r = calcularCanibalizacao({ checkinsComBeneficio: 50, clientesAMais: 12 })
    expect(Object.keys(r.numeros).sort()).toEqual(['canibalizados', 'taxa_canibalizacao'])
    expect(r.numeros).not.toHaveProperty('taxa')
  })

  it('o campo curto e a chave qualificada carregam o mesmo valor', () => {
    const r = calcularCanibalizacao({ checkinsComBeneficio: 50, clientesAMais: 12 })
    expect(r.numeros.canibalizados.valor).toBe(r.canibalizados)
    expect(r.numeros.taxa_canibalizacao.valor).toBeCloseTo(r.taxa, 10)
  })

  it('toda chave de numeros da margem está em NOMES_DE_NUMERO', async () => {
    const { NOMES_DE_NUMERO } = await import('../../lib/motor/tipos')
    const r = calcularMargem({
      clientesAMais: 3,
      ticketPorPessoa: 60,
      cmv: 0.35,
      ...semBeneficioExtra
    })
    for (const chave of Object.keys(r.numeros)) {
      expect(NOMES_DE_NUMERO as readonly string[]).toContain(chave)
    }
  })
})
