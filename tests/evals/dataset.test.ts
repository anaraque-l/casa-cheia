// tests/evals/dataset.test.ts — o dataset de avaliação
//
// Três coisas são provadas aqui, e nenhuma delas chama modelo:
//
// 1. **O contrato.** `evals/casos.json` casa com o esquema: id no formato,
//    categoria e severidade conhecidas, ajuste que existe, id sem repetição.
// 2. **A impressão digital.** Cada caso guarda o hash da entrada, a contagem
//    de cartões e as frentes medidos no dia em que foi escrito. Se o motor
//    mudar, este teste fica vermelho — e é esse o recado: não é para rodar
//    `evals/selar-impressao-digital.ts` por reflexo, é para reler os casos e
//    decidir se a mudança era desejada.
// 3. **A linha de base.** Os 22 casos rodam offline, com cliente falso ou sem
//    cliente nenhum, e cada um cumpre o seu critério.
//
// O item 3 é o que faz o dataset valer: sem ele seria um arquivo de dados que
// ninguém executa.

import { describe, it, expect } from 'vitest'
import { CATEGORIAS, impressaoDigitalDe, lerDataset, semanaDoCaso } from '../../evals/dataset'
import { rodarDatasetOffline } from '../../evals/criterios'

const dataset = lerDataset()

describe('o contrato do dataset', () => {
  it('lê evals/casos.json sem violar o esquema', () => {
    expect(dataset.versao).toMatch(/^\d+\.\d+$/)
    expect(dataset.casos.length).toBeGreaterThan(0)
  })

  it('tem id único em todo caso', () => {
    const ids = dataset.casos.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('cobre as doze categorias que o pedido nomeia', () => {
    const presentes = new Set(dataset.casos.map((c) => c.categoria))
    expect([...CATEGORIAS].filter((c) => !presentes.has(c))).toEqual([])
  })

  it('traz caso crítico em quantidade suficiente para o placar bloquear por caso', () => {
    expect(dataset.casos.filter((c) => c.severidade === 'critico').length).toBeGreaterThan(0)
  })
})

describe('a impressão digital de cada caso', () => {
  for (const caso of dataset.casos) {
    it(`${caso.id}: o motor ainda produz a entrada que foi selada`, () => {
      expect(impressaoDigitalDe(caso)).toEqual(caso.impressaoDigital)
    })
  }

  it('semana de categoria fora de escopo ou inconsistente sai sem cartão', () => {
    for (const caso of dataset.casos.filter((c) => c.criterio.semanaSemCartao)) {
      expect(semanaDoCaso(caso).entrada.cartoes).toHaveLength(0)
    }
  })
})

describe('a linha de base offline', () => {
  it('roda todo caso sem rede e sem chave, e cada um cumpre o seu critério', async () => {
    const resultados = await rodarDatasetOffline(dataset.casos)
    expect(resultados).toHaveLength(dataset.casos.length)
    // A falha vem nomeada por caso, porque "22 de 22" não diz qual quebrou.
    expect(resultados.filter((r) => !r.passou).map((r) => `${r.id}: ${r.falhas.join('; ')}`)).toEqual([])
  })

  it('o texto reserva assume em todo caso de recusa, e a tela nunca fica vazia', async () => {
    const recusas = dataset.casos.filter((c) => c.categoria === 'recusa')
    const resultados = await rodarDatasetOffline(recusas)
    expect(resultados.map((r) => r.fonteTexto)).toEqual(recusas.map(() => 'reserva'))
  })
})
