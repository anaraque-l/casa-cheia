// tests/motor/gerar-casas.test.ts — as três casas da §5 da spec
//
// O que o teste fecha (§11.2, N3): a Cantina reproduz 61/38/22/15/12 e o mapa
// da §4.3; o Café fecha em "ainda não sei".

import { describe, it, expect } from 'vitest'
import { gerarCasas, sorteador } from '../../scripts/gerar-casas'
import { lerCartela } from '../../lib/motor/cartela'
import { lerHorarios } from '../../lib/motor/horarios'
import { estimarF, veredito } from '../../lib/motor/controle'
import { elegerFrentes, type LeituraDaCasa } from '../../lib/motor/semana'

const [cantina, cafe, bistro] = gerarCasas()

describe('semente fixa', () => {
  it('a mesma semente dá as mesmas três casas', () => {
    expect(gerarCasas()).toEqual(gerarCasas())
  })
  it('semente diferente muda o que não é alvo', () => {
    expect(gerarCasas(7)[2].distribuicao).not.toEqual(bistro.distribuicao)
  })
  it('o sorteador não usa Math.random e fica em [0, 1)', () => {
    const r = sorteador(1)
    for (let i = 0; i < 200; i++) {
      const x = r()
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })
})

describe('§5: a Cantina do Bairro', () => {
  it('reproduz a distribuição 61/38/22/15/12, com 148 ativos', () => {
    expect(cantina.distribuicao.map((d) => d.clientes)).toEqual([61, 38, 22, 15, 12])
    const r = lerCartela(cantina.distribuicao, cantina.totalSelos)
    expect(r.ativos).toBe(148)
    expect(r.aUmDoPremio).toBe(12)
  })
  it('reproduz o mapa da §4.3: mediana 18,5, limite 9,25 e três vazios no jantar', () => {
    const h = lerHorarios(cantina.mapa, cantina.semanasDeUso)
    expect(h.numeros.horarios_mediana_checkins.valor).toBe(18.5)
    expect(h.numeros.horarios_limite_vazio_checkins.valor).toBe(9.25)
    // Segunda, terça e quarta no jantar: a grade da proposta começa na segunda.
    expect(h.vazios).toEqual([
      { diaSemana: 1, periodo: 'jantar' },
      { diaSemana: 2, periodo: 'jantar' },
      { diaSemana: 3, periodo: 'jantar' }
    ])
  })
  it('a semana completa: cartela, horário vazio e salão', () => {
    const leitura: LeituraDaCasa = {
      cartela: {
        total: cantina.totalSelos,
        aUmDoPremio: 12,
        vencendoEm7Dias: 0,
        temSeloBoasVindas: cantina.temSeloBoasVindas,
        decidiuSobreTroca: false
      },
      horarios: { vazios: lerHorarios(cantina.mapa, 6).vazios, semanasFaltantes: 0 },
      salao: { usaDisplay: null },
      beneficios: []
    }
    expect(elegerFrentes(leitura).map((f) => f.frente)).toEqual([
      'cartela',
      'cartela',
      'horario_vazio'
    ])
  })
})

describe('§5: o Café da Praça, o arranque frio', () => {
  it('a cartela ainda não tem distribuição: onde ela para é "ainda não sei"', () => {
    expect(cafe.distribuicao).toEqual([])
  })
  it('uma semana de mapa: faltam 2 e não há vazio para agir', () => {
    const h = lerHorarios(cafe.mapa, cafe.semanasDeUso)
    expect(h.numeros.horarios_semanas_faltantes.valor).toBe(2)
    expect(h.vazios).toEqual([])
  })
  it('não há o que medir: o controle é nulo e o veredito é "ainda não sei"', () => {
    expect(cafe.controle).toBeNull()
    expect(veredito(null, 0.7)).toBe('ainda_nao_sei')
  })
  it('a semana propõe só o que não precisa de histórico', () => {
    const leitura: LeituraDaCasa = {
      cartela: {
        total: cafe.totalSelos,
        aUmDoPremio: 0,
        vencendoEm7Dias: 0,
        temSeloBoasVindas: false,
        decidiuSobreTroca: false
      },
      horarios: { vazios: [], semanasFaltantes: 2 },
      salao: { usaDisplay: null },
      beneficios: []
    }
    expect(elegerFrentes(leitura).map((f) => f.frente)).toEqual(['cartela', 'salao'])
  })
})

describe('§5: o Bistrô da Vila, com resultado medido', () => {
  it('tem controle grande o bastante para dar intervalo', () => {
    expect(bistro.controle).not.toBeNull()
    const r = estimarF(bistro.controle!)
    expect(r.f).not.toBeNull()
    expect(r.visitasAMais).toBeGreaterThan(0)
  })
  it('o cashback de 10% fica abaixo do equilíbrio: c/g = 9,5 ÷ 26,6 = 0,357', () => {
    const r = estimarF(bistro.controle!)
    // o efeito plantado é pequeno (22% dos resgates), e o intervalo fecha
    // abaixo do equilíbrio do cashback — é a casa que mostra um benefício caro
    expect(r.f!.alto).toBeLessThan(0.357)
    expect(veredito(r.f, 0.357)).toBe('abaixo_do_equilibrio')
  })
})
