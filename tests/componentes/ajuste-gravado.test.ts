// tests/componentes/ajuste-gravado.test.ts — o ajuste gravado volta para o cartão e para o editor
import { describe, it, expect } from 'vitest'
import { fraseDoAjuste, lerAjusteGravado } from '../../logica/ajuste-gravado'
import { cartaoParaTela } from '../../lib/db/telas'
import type { AcaoLida } from '../../lib/db/leitura'

const cupom = {
  tipo: 'cupom',
  valor: 12,
  minimoPedido: 60,
  tetoResgatesSemana: 30,
  validadeDias: 28,
  periodo: 'jantar',
  diasSemana: [3, 2],
}

describe('lerAjusteGravado', () => {
  it('lê o benefício e a cartela como o editor gravou', () => {
    expect(lerAjusteGravado(cupom)).toEqual({ editor: 'beneficio', ...cupom })
    expect(lerAjusteGravado({ metaCartela: 8, seloInicial: 2 })).toEqual({
      editor: 'cartela',
      metaCartela: 8,
      seloInicial: 2,
    })
  })

  it('o que vem torto do banco vira nulo, e a tela fica com a proposta', () => {
    for (const torto of [
      null,
      'cupom',
      [],
      { ...cupom, tipo: 'pix' },
      { ...cupom, valor: '12' },
      { ...cupom, diasSemana: [] },
      { ...cupom, diasSemana: [9] },
      { ...cupom, periodo: 'madrugada' },
      { metaCartela: 6, seloInicial: 6 },
      { metaCartela: 8 },
    ]) {
      expect(lerAjusteGravado(torto), JSON.stringify(torto)).toBeNull()
    }
  })
})

describe('fraseDoAjuste', () => {
  it('diz o que o dono montou, sem jargão', () => {
    const b = lerAjusteGravado(cupom)!
    expect(fraseDoAjuste(b)).toBe(
      'Você ajustou para um cupom de R$ 12,00, no jantar de terça e quarta, até 30 resgates na semana.',
    )
    expect(fraseDoAjuste(lerAjusteGravado({ ...cupom, periodo: 'dia_todo', diasSemana: [0] })!)).toContain(
      'domingo, o dia todo',
    )
    expect(fraseDoAjuste(lerAjusteGravado({ metaCartela: 8, seloInicial: 2 })!)).toBe(
      'Você aprovou a cartela de 8 selos, com 2 já marcados na primeira visita.',
    )
    expect(fraseDoAjuste(lerAjusteGravado({ metaCartela: 5, seloInicial: 0 })!)).toBe(
      'Você aprovou a cartela de 5 selos.',
    )
  })
})

function acao(parcial: Partial<AcaoLida>): AcaoLida {
  return {
    id: 'a',
    semanaIso: '2026-W49',
    ordem: 1,
    frente: 'cartela',
    autonomia: 'dono_decide',
    fraseAbertura: 'texto',
    fichasCitadas: [],
    numerosCitados: [],
    numeros: {},
    fonteTexto: 'reserva',
    versaoPrompt: 'v',
    decisao: 'pendente',
    ajusteDoDono: null,
    beneficioProposto: null,
    beneficioId: null,
    titulo: null,
    diagnostico: null,
    modelo: null,
    variante: null,
    versaoMotor: null,
    hashEntrada: null,
    ...parcial,
  } as AcaoLida
}

describe('cartaoParaTela', () => {
  it('só a troca da cartela abre o editor da cartela; o lembrete não tem editor', () => {
    expect(cartaoParaTela(acao({ variante: 'troca' })).destinoDoAjuste).toBe('cartela')
    expect(cartaoParaTela(acao({ variante: 'perto_do_premio' })).destinoDoAjuste).toBeNull()
    expect(cartaoParaTela(acao({ frente: 'horario_vazio', variante: 'horario_vazio' })).destinoDoAjuste).toBe(
      'beneficio',
    )
  })

  it('ação ajustada leva o ajuste e o pior caso dele, com o ticket da casa', () => {
    const c = cartaoParaTela(
      acao({ frente: 'horario_vazio', variante: 'horario_vazio', decisao: 'ajustada', ajusteDoDono: cupom }),
      { ticket: 70, margemPct: 30 },
    )
    expect(c.ajusteGravado).toEqual({ editor: 'beneficio', ...cupom })
    // 30 resgates a R$ 12,00: o mesmo pior caso que o editor mostra.
    expect(c.piorCasoDoAjuste).toBe('-R$ 360,00')
  })

  it('ajuste de ação desfeita ou só aprovada não aparece', () => {
    for (const decisao of ['pendente', 'aprovada', 'recusada'] as const) {
      const c = cartaoParaTela(acao({ variante: 'troca', decisao, ajusteDoDono: { metaCartela: 8, seloInicial: 2 } }))
      expect(c.ajusteGravado, decisao).toBeNull()
      expect(c.piorCasoDoAjuste, decisao).toBeNull()
    }
  })
})
