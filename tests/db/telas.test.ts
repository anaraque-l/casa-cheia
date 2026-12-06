// tests/db/telas.test.ts — do banco para o formato das telas
//
// As telas foram escritas contra fixtures. Este teste prova que o que sai do
// banco cabe no mesmo contrato e que o motor roda em cima dele sem lançar:
// a tela de Resultados chama `contaDoBeneficio` e `estimarF` com o que vem
// daqui, e um campo faltando apareceria como tela quebrada, não como teste.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas } from '../../scripts/seed'
import { casaPorSlug, type CasaLida } from '../../lib/db/leitura'
import {
  cartelaParaTela,
  casasParaEntrada,
  chaveDoTurno,
  descreverBeneficio,
  descreverDias,
  horariosParaTela,
  resultadosParaTela,
  tempoDeCasa
} from '../../lib/db/telas'
import { lerHorarios } from '../../lib/motor/horarios'
import { contaDoBeneficio } from '../../lib/motor/beneficio'
import { estimarF } from '../../lib/motor/controle'

let db: PGlite
const casas: Record<string, CasaLida> = {}

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
  for (const slug of ['cantina-do-bairro', 'cafe-da-praca', 'bistro-da-vila']) {
    casas[slug] = (await casaPorSlug(db, slug))!
  }
})

afterAll(async () => {
  await db.close()
})

describe('cartela para a tela', () => {
  it('a Cantina chega com 6 selos, a recompensa e a validade gravadas', async () => {
    const c = await cartelaParaTela(db, casas['cantina-do-bairro'])
    expect(c).toEqual({
      distribuicao: [
        { selos: 1, clientes: 61 },
        { selos: 2, clientes: 38 },
        { selos: 3, clientes: 22 },
        { selos: 4, clientes: 15 },
        { selos: 5, clientes: 12 }
      ],
      totalSelos: 6,
      recompensa: 'sobremesa',
      venceEmDias: 60
    })
  })

  it('o Café, na primeira semana, tem a cartela ligada e nenhuma distribuição ainda', async () => {
    const c = await cartelaParaTela(db, casas['cafe-da-praca'])
    expect(c?.totalSelos).toBe(6)
    expect(c?.distribuicao).toEqual([])
  })
})

describe('entrada', () => {
  it('lista as quatro casas com o tempo de casa que o banco tem', async () => {
    const lista = await casasParaEntrada(db)
    expect(Object.fromEntries(lista.map((c) => [c.slug, c.semanasDeUso]))).toEqual({
      'bistro-da-vila': 13,
      'cafe-da-praca': 1,
      'cantina-do-bairro': 6,
      'pizzaria-do-largo': 16
    })
  })

  it('até oito semanas conta em semanas; o Bistrô, com treze, conta 3 meses', () => {
    expect(tempoDeCasa(6).nome).toBe('casa_semanas_de_uso')
    expect(tempoDeCasa(6).valor).toBe(6)
    expect(tempoDeCasa(13).nome).toBe('casa_meses_de_uso')
    expect(tempoDeCasa(13).valor).toBe(3)
  })
})

describe('horários para a tela', () => {
  it('cada turno tem o seu número, pela mesma chave que a tela procura', async () => {
    const h = (await horariosParaTela(db, casas['cantina-do-bairro']))!
    expect(h.semanas).toBe(6)
    for (const turno of h.mapa) expect(h.numeros[chaveDoTurno(turno)]).toBeDefined()
    expect(h.numeros['horarios_semanas_no_mapa'].valor).toBe(6)
  })

  it('o número da célula é a média por semana: terça no jantar mostra 6', async () => {
    const h = (await horariosParaTela(db, casas['cantina-do-bairro']))!
    expect(h.numeros[chaveDoTurno({ diaSemana: 2, periodo: 'jantar' })].valor).toBe(6)
    expect(h.numeros[chaveDoTurno({ diaSemana: 0, periodo: 'almoco' })].valor).toBe(41)
  })

  it('a chave é a mesma de mocks/horarios.ts', () => {
    expect(chaveDoTurno({ diaSemana: 3, periodo: 'jantar' })).toBe('horarios_checkins_3_jantar')
  })

  it('o Café chega com uma semana, e a tela fica no "ainda não sei"', async () => {
    const h = (await horariosParaTela(db, casas['cafe-da-praca']))!
    expect(lerHorarios(h.mapa, h.semanas).numeros.horarios_semanas_faltantes.valor).toBe(2)
  })
})

describe('resultados para a tela', () => {
  it('a Cantina mostra o cupom, e o motor fecha a conta sem lançar', async () => {
    const [cupom] = await resultadosParaTela(db, casas['cantina-do-bairro'])
    expect(cupom.titulo).toBe('Cupom de terça e quarta no jantar')
    expect(cupom.oQueEra).toBe('cupom com pedido mínimo, só terça e quarta no jantar')
    expect(cupom.forca).toBe('forte')
    expect(() => contaDoBeneficio(cupom.beneficio)).not.toThrow()
    expect(() => estimarF(cupom.controle)).not.toThrow()
  })

  it('o Bistrô mostra o cashback, com o equilíbrio de 0,357 do teste do gerador', async () => {
    const [cashback] = await resultadosParaTela(db, casas['bistro-da-vila'])
    expect(cashback.titulo).toBe('Cashback de 10% na volta')
    expect(contaDoBeneficio(cashback.beneficio).equilibrioF).toBeCloseTo(0.357, 3)
  })

  it('o Café não tem resultado', async () => {
    expect(await resultadosParaTela(db, casas['cafe-da-praca'])).toEqual([])
  })
})

describe('descrição em palavras de dono', () => {
  it('os dias saem na ordem da semana do dono, começando na segunda', () => {
    expect(descreverDias([0, 2, 1])).toBe('segunda, terça e domingo')
    expect(descreverDias([0, 1, 2, 3, 4, 5, 6])).toBe('todos os dias')
  })

  it('o cashback leva o percentual formatado, não digitado', () => {
    const d = descreverBeneficio({
      id: 'x', tipo: 'cashback', valor: 12.5, minimoPedido: null, diasSemana: [0, 1, 2, 3, 4, 5, 6],
      periodo: 'dia_todo', tetoResgatesSemana: 10, custoUnitario: 5, ativo: true
    })
    expect(d.titulo).toBe('Cashback de 13% na volta')
  })
})
