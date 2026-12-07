// tests/componentes/acao-do-ajuste.test.ts — o "?acao=" do endereço só vale para ação desta casa e deste editor
import { describe, it, expect } from 'vitest'
import { acaoDoAjuste } from '../../logica/acao-do-ajuste'
import type { CasaDeExemplo } from '../../contratos/semana'

const casa = {
  cartoes: [
    { ordem: 1, destinoDoAjuste: 'beneficio', decisao: 'pendente' },
    {
      ordem: 2,
      destinoDoAjuste: 'cartela',
      decisao: 'ajustada',
      ajusteGravado: { editor: 'cartela', metaCartela: 5, seloInicial: 0 },
    },
    { ordem: 3, destinoDoAjuste: null },
  ],
} as unknown as CasaDeExemplo

describe('acaoDoAjuste', () => {
  it('acha a ação que leva a este editor, com a decisão gravada', () => {
    expect(acaoDoAjuste(casa, '1', 'beneficio')).toEqual({ ordem: 1, decisao: 'pendente', ajuste: null })
    expect(acaoDoAjuste(casa, '2', 'cartela')).toEqual({
      ordem: 2,
      decisao: 'ajustada',
      ajuste: { editor: 'cartela', metaCartela: 5, seloInicial: 0 },
    })
  })

  it('ação de outro editor, sem ajuste ou fora da semana abre o editor sem ação', () => {
    expect(acaoDoAjuste(casa, '2', 'beneficio')).toBeNull()
    expect(acaoDoAjuste(casa, '3', 'beneficio')).toBeNull()
    expect(acaoDoAjuste(casa, '4', 'beneficio')).toBeNull()
  })

  it('o que vem torto no endereço é ignorado', () => {
    for (const torto of [undefined, '', '01', '1.0', ' 1', 'um', ['1', '2']]) {
      expect(acaoDoAjuste(casa, torto, 'beneficio'), JSON.stringify(torto)).toBeNull()
    }
  })
})
