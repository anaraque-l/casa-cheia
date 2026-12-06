// tests/motor/semana.test.ts — as invariantes da §4.7 da spec

import { describe, it, expect } from 'vitest'
import { elegerFrentes, AUTONOMIA_POR_FRENTE, type LeituraDaCasa } from '../../lib/motor/semana'

/** Uma casa em que nada casa: serve de base, e cada teste liga um gatilho. */
const quieta: LeituraDaCasa = {
  cartela: {
    total: 8,
    aUmDoPremio: 1,
    vencendoEm7Dias: 0,
    temSeloBoasVindas: true,
    decidiuSobreTroca: true
  },
  horarios: { vazios: [], semanasFaltantes: 0 },
  salao: { usaDisplay: true },
  beneficios: []
}

const soFrentes = (casa: LeituraDaCasa) => elegerFrentes(casa).map((f) => f.frente)

describe('a ordem da tabela da §4.7', () => {
  it('cinco a um do prêmio chamam a frente de cartela', () => {
    const casa = { ...quieta, cartela: { ...quieta.cartela, aUmDoPremio: 5 } }
    expect(soFrentes(casa)).toEqual(['cartela'])
    expect(elegerFrentes(casa)[0].motivo).toContain('a um selo do prêmio')
  })
  it('quatro a um do prêmio não chamam, mas selo vencendo em 7 dias chama', () => {
    expect(soFrentes({ ...quieta, cartela: { ...quieta.cartela, aUmDoPremio: 4 } })).toEqual([])
    expect(
      soFrentes({ ...quieta, cartela: { ...quieta.cartela, vencendoEm7Dias: 3 } })
    ).toEqual(['cartela'])
  })
  it('cartela sem boas-vindas e sem decisão propõe a troca', () => {
    const casa = {
      ...quieta,
      cartela: { ...quieta.cartela, temSeloBoasVindas: false, decidiuSobreTroca: false }
    }
    expect(soFrentes(casa)).toEqual(['cartela'])
    expect(elegerFrentes(casa)[0].motivo).toContain('boas-vindas')
  })
  it('casa que já decidiu a troca não recebe a proposta de novo', () => {
    expect(
      soFrentes({ ...quieta, cartela: { ...quieta.cartela, temSeloBoasVindas: false } })
    ).toEqual([])
  })
  it('horário vazio chama a frente de horário', () => {
    const casa = {
      ...quieta,
      horarios: { vazios: [{ diaSemana: 1, periodo: 'jantar' as const }], semanasFaltantes: 0 }
    }
    expect(soFrentes(casa)).toEqual(['horario_vazio'])
  })
  it('não usar o display, ou não ter marcado, chama o salão', () => {
    expect(soFrentes({ ...quieta, salao: { usaDisplay: false } })).toEqual(['salao'])
    expect(soFrentes({ ...quieta, salao: { usaDisplay: null } })).toEqual(['salao'])
  })
  it('duas semanas abaixo do equilíbrio chamam o retorno', () => {
    const casa: LeituraDaCasa = {
      ...quieta,
      beneficios: [{ frente: 'horario_vazio', semanasAbaixoDoEquilibrio: 2 }]
    }
    expect(soFrentes(casa)).toEqual(['retorno'])
  })
  it('uma semana abaixo ainda não chama o retorno', () => {
    expect(
      soFrentes({
        ...quieta,
        beneficios: [{ frente: 'horario_vazio', semanasAbaixoDoEquilibrio: 1 }]
      })
    ).toEqual([])
  })
  it('a ordem é a da tabela, e no máximo três entram', () => {
    const cheia: LeituraDaCasa = {
      cartela: {
        total: 6,
        aUmDoPremio: 12,
        vencendoEm7Dias: 4,
        temSeloBoasVindas: false,
        decidiuSobreTroca: false
      },
      horarios: {
        vazios: [
          { diaSemana: 0, periodo: 'jantar' },
          { diaSemana: 1, periodo: 'jantar' }
        ],
        semanasFaltantes: 0
      },
      salao: { usaDisplay: false },
      beneficios: [{ frente: 'salao', semanasAbaixoDoEquilibrio: 3 }]
    }
    expect(soFrentes(cheia)).toEqual(['cartela', 'cartela', 'horario_vazio'])
    expect(elegerFrentes(cheia)).toHaveLength(3)
  })
})

describe('§7.2: parada depois de 2 semanas abaixo', () => {
  it('a frente abaixo do equilíbrio não é proposta de novo', () => {
    const casa: LeituraDaCasa = {
      ...quieta,
      horarios: { vazios: [{ diaSemana: 1, periodo: 'jantar' }], semanasFaltantes: 0 },
      beneficios: [{ frente: 'horario_vazio', semanasAbaixoDoEquilibrio: 2 }]
    }
    expect(soFrentes(casa)).toEqual(['retorno'])
  })
})

describe('dado curto não decide', () => {
  it('mapa com semanas faltando não chama a frente de horário', () => {
    const casa = {
      ...quieta,
      horarios: { vazios: [{ diaSemana: 1, periodo: 'jantar' as const }], semanasFaltantes: 2 }
    }
    expect(soFrentes(casa)).toEqual([])
  })
  it('nada casou: lista vazia, e a tela diz "não mexer esta semana"', () => {
    expect(elegerFrentes(quieta)).toEqual([])
  })
})

describe('§4.7, Inv. 3: a autonomia é do motor', () => {
  it('toda frente com benefício proposto é do dono', () => {
    expect(AUTONOMIA_POR_FRENTE.horario_vazio).toBe('dono_decide')
    expect(AUTONOMIA_POR_FRENTE.cartela).toBe('dono_decide')
    expect(AUTONOMIA_POR_FRENTE.retorno).toBe('dono_decide')
    expect(AUTONOMIA_POR_FRENTE.salao).toBe('ia_sozinha')
  })
  it('a autonomia vem da constante, em toda frente eleita', () => {
    const casa = { ...quieta, salao: { usaDisplay: false } }
    for (const f of elegerFrentes(casa)) {
      expect(f.autonomia).toBe(AUTONOMIA_POR_FRENTE[f.frente])
    }
  })
})

// --- Inv. 1 e Inv. 2, com 200 casas sintéticas -----------------------------
//
// Gerador determinístico, sem Math.random: um gerador congruente linear com
// semente fixa. Cada casa tem ao menos um gatilho da tabela ligado por
// construção — é o espaço em que a Inv. 1 ("nunca vazia") faz sentido, já que
// uma casa sem nenhum gatilho é justamente o caso "não mexer esta semana".

function* sementeFixa(semente = 20261205): Generator<number> {
  let x = semente
  for (;;) {
    x = (x * 1103515245 + 12345) % 2147483648
    yield x / 2147483648
  }
}

function casasSinteticas(quantas: number): LeituraDaCasa[] {
  const r = sementeFixa()
  const proximo = () => r.next().value as number
  const casas: LeituraDaCasa[] = []
  for (let i = 0; i < quantas; i++) {
    const gatilho = i % 5
    casas.push({
      cartela: {
        total: proximo() < 0.5 ? 6 : 8,
        aUmDoPremio: gatilho === 0 ? 5 + Math.floor(proximo() * 20) : Math.floor(proximo() * 5),
        vencendoEm7Dias: gatilho === 1 ? 1 + Math.floor(proximo() * 9) : 0,
        temSeloBoasVindas: gatilho === 2 ? false : proximo() < 0.5,
        decidiuSobreTroca: gatilho !== 2
      },
      horarios:
        gatilho === 3
          ? { vazios: [{ diaSemana: Math.floor(proximo() * 7), periodo: 'jantar' }], semanasFaltantes: 0 }
          : { vazios: [], semanasFaltantes: 0 },
      salao: { usaDisplay: gatilho === 4 ? false : true },
      beneficios:
        proximo() < 0.2
          ? [{ frente: 'horario_vazio', semanasAbaixoDoEquilibrio: 2 }]
          : []
    })
  }
  return casas
}

describe('§4.7, Inv. 1 e 2: 200 casas sintéticas', () => {
  const casas = casasSinteticas(200)
  it('nunca sai vazia, e nunca passa de três', () => {
    for (const casa of casas) {
      const fs = elegerFrentes(casa)
      expect(fs.length).toBeGreaterThanOrEqual(1)
      expect(fs.length).toBeLessThanOrEqual(3)
    }
  })
  it('a mesma casa dá sempre a mesma ordem', () => {
    for (const casa of casas) {
      expect(elegerFrentes(casa)).toEqual(elegerFrentes(casa))
    }
  })
  it('toda frente eleita tem motivo não vazio e autonomia da constante', () => {
    for (const casa of casas) {
      for (const f of elegerFrentes(casa)) {
        expect(f.motivo.length).toBeGreaterThan(0)
        expect(f.autonomia).toBe(AUTONOMIA_POR_FRENTE[f.frente])
      }
    }
  })
})
