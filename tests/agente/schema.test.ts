// tests/agente/schema.test.ts
//
// §6.3: o esquema da resposta do agente e a trava de números.
//
// A trava é a peça que decide se o agente pode escrever para o dono. A regra
// da §6.1 é que o LLM nunca escreve dígito: ele escreve `{{marcador}}` e o
// motor substitui. Este arquivo fixa a ordem dos seis passos da §6.3 e os
// invariantes, inclusive os dois que a spec declara como limite conhecido.
//
// Import por caminho relativo: o vitest deste projeto não resolve `@/`.

import { describe, expect, it } from 'vitest'
import { nomear } from '../../lib/motor/numeros'
import type { NumeroNomeado } from '../../lib/motor/tipos'
import {
  CONSTANTES_PERMITIDAS,
  ErroTrava,
  MARCADOR,
  NUMERO_PTBR,
  RespostaAgente,
  filtrarPelaOrdem,
  travarNumeros,
} from '../../lib/agente/schema'

// ---------------------------------------------------------------------------
// O dicionário que o motor entrega à trava
// ---------------------------------------------------------------------------

function dicionario(): Record<string, NumeroNomeado> {
  return {
    clientes_a_mais: nomear('clientes_a_mais', 12, 'contagem', 0, 'clientes a mais'),
    margem_incremental: nomear('margem_incremental', 1234.5, 'BRL', 2, 'margem incremental'),
    taxa_cumprimento: nomear('taxa_cumprimento', 86, 'pp', 1, 'taxa de cumprimento'),
  }
}

const RESPOSTA_VALIDA = {
  diagnostico: 'A semana fechou acima do equilíbrio, com folga pequena na cartela.',
  cartoes: [
    {
      ordem: 1,
      titulo: 'Clientes perto do prêmio',
      frase_abertura: 'A cartela trouxe {{clientes_a_mais}} clientes a mais nesta semana.',
      fichas_citadas: ['F-CART-01'],
      numeros_citados: ['clientes_a_mais'],
    },
  ],
}

// ---------------------------------------------------------------------------
// O esquema
// ---------------------------------------------------------------------------

describe('o esquema RespostaAgente, da §6.3', () => {
  it('aceita a resposta bem formada', () => {
    expect(RespostaAgente.safeParse(RESPOSTA_VALIDA).success).toBe(true)
  })

  it('exige o título do cartão, e título curto ou longo demais não passa', () => {
    const { titulo: _sem, ...semTitulo } = RESPOSTA_VALIDA.cartoes[0]
    expect(RespostaAgente.safeParse({ ...RESPOSTA_VALIDA, cartoes: [semTitulo] }).success).toBe(false)
    for (const titulo of ['curto', 'a'.repeat(81)]) {
      expect(
        RespostaAgente.safeParse({
          ...RESPOSTA_VALIDA,
          cartoes: [{ ...RESPOSTA_VALIDA.cartoes[0], titulo }],
        }).success
      ).toBe(false)
    }
  })

  it('recusa campo a mais no topo e dentro do cartão, porque é strict', () => {
    expect(
      RespostaAgente.safeParse({ ...RESPOSTA_VALIDA, modelo: 'qualquer' }).success
    ).toBe(false)
    expect(
      RespostaAgente.safeParse({
        ...RESPOSTA_VALIDA,
        cartoes: [{ ...RESPOSTA_VALIDA.cartoes[0], frente: 'cartela' }],
      }).success
    ).toBe(false)
  })

  it('recusa diagnóstico curto demais e longo demais', () => {
    expect(
      RespostaAgente.safeParse({ ...RESPOSTA_VALIDA, diagnostico: 'curto' }).success
    ).toBe(false)
    expect(
      RespostaAgente.safeParse({ ...RESPOSTA_VALIDA, diagnostico: 'a'.repeat(401) }).success
    ).toBe(false)
  })

  it('recusa zero cartão e mais de três cartões', () => {
    expect(RespostaAgente.safeParse({ ...RESPOSTA_VALIDA, cartoes: [] }).success).toBe(false)
    const quatro = [1, 2, 3, 1].map((ordem) => ({ ...RESPOSTA_VALIDA.cartoes[0], ordem }))
    expect(RespostaAgente.safeParse({ ...RESPOSTA_VALIDA, cartoes: quatro }).success).toBe(false)
  })

  it('recusa ordem fora de 1..3 e ordem fracionária', () => {
    for (const ordem of [0, 4, 1.5]) {
      expect(
        RespostaAgente.safeParse({
          ...RESPOSTA_VALIDA,
          cartoes: [{ ...RESPOSTA_VALIDA.cartoes[0], ordem }],
        }).success
      ).toBe(false)
    }
  })

  it('recusa mais de quatro fichas citadas e mais de seis números citados', () => {
    expect(
      RespostaAgente.safeParse({
        ...RESPOSTA_VALIDA,
        cartoes: [{ ...RESPOSTA_VALIDA.cartoes[0], fichas_citadas: ['a', 'b', 'c', 'd', 'e'] }],
      }).success
    ).toBe(false)
    expect(
      RespostaAgente.safeParse({
        ...RESPOSTA_VALIDA,
        cartoes: [
          { ...RESPOSTA_VALIDA.cartoes[0], numeros_citados: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] },
        ],
      }).success
    ).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// A regex do marcador e a do número
// ---------------------------------------------------------------------------

describe('o marcador e a regex de número pt-BR', () => {
  it('o marcador é {{nome}} na mesma forma que `nomear` exige', () => {
    const achados = [...'{{clientes_a_mais}} e {{Taxa}} e {{ab}}'.matchAll(MARCADOR)].map(
      (m) => m[1]
    )
    expect(achados).toEqual(['clientes_a_mais'])
  })

  it('a regex de número pega moeda, milhar, decimal, escala e percentual', () => {
    for (const cru of ['R$ 1.234,50', '1.234', '12,5', '3 mil', '86%', '12']) {
      expect(cru.match(NUMERO_PTBR)).not.toBeNull()
    }
  })

  it('a regex de número não pega texto sem dígito', () => {
    expect('doze clientes a mais na semana'.match(NUMERO_PTBR)).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// A trava, nos seis passos da §6.3
// ---------------------------------------------------------------------------

describe('a trava de números barra o dígito cru', () => {
  it('barra número cru com motivo numero_cru, e diz qual trecho', () => {
    const r = travarNumeros('A cartela trouxe 12 clientes a mais.', dicionario())
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.motivo).toBe('numero_cru')
    expect(r.detalhe).toContain('12')
  })

  it('barra moeda, milhar e percentual crus', () => {
    for (const texto of [
      'Sobrou R$ 1.234,50 de margem.',
      'Foram 1.234 visitas.',
      'A taxa ficou em 86%.',
    ]) {
      const r = travarNumeros(texto, dicionario())
      expect(r.ok).toBe(false)
      if (!r.ok) expect(r.motivo).toBe('numero_cru')
    }
  })

  it('deixa passar as constantes permitidas da §6.3', () => {
    for (const constante of CONSTANTES_PERMITIDAS) {
      const r = travarNumeros(`O combinado foi ${constante} nesta semana.`, dicionario())
      expect(r.ok).toBe(true)
    }
  })

  it('deixa passar id de ficha, que tem dígito e não é número', () => {
    const r = travarNumeros('Como diz a F-CART-01 e a F-IFOOD-04.', dicionario())
    expect(r.ok).toBe(true)
  })

  it('deixa passar marcador e troca pelo formatado do motor', () => {
    const r = travarNumeros('Vieram {{clientes_a_mais}} clientes.', dicionario())
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.texto).toBe('Vieram 12 clientes.')
    expect(r.marcadores).toEqual(['clientes_a_mais'])
  })

  it('troca moeda e percentual pela grafia pt-BR do motor', () => {
    const r = travarNumeros(
      'Sobrou {{margem_incremental}} e a taxa foi {{taxa_cumprimento}}.',
      dicionario()
    )
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.texto).toBe('Sobrou R$ 1.234,50 e a taxa foi 86,0%.')
  })

  it('barra marcador que não existe no dicionário, com motivo marcador_desconhecido', () => {
    const r = travarNumeros('Vieram {{clientes_de_menos}} clientes.', dicionario())
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.motivo).toBe('marcador_desconhecido')
    expect(r.detalhe).toContain('clientes_de_menos')
  })

  it('confere o marcador desconhecido antes de substituir, mesmo com outro marcador bom junto', () => {
    const r = travarNumeros('{{clientes_a_mais}} e {{inventado_aqui}}.', dicionario())
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.motivo).toBe('marcador_desconhecido')
  })

  it('o passo 6 confere o texto final contra o valor, com tolerância de meia casa', () => {
    const mentiroso = {
      clientes_a_mais: {
        ...nomear('clientes_a_mais', 12, 'contagem', 0, 'clientes a mais'),
        formatado: '19',
      },
    }
    const r = travarNumeros('Vieram {{clientes_a_mais}} clientes.', mentiroso)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.motivo).toBe('valor_divergente')
  })

  it('a tolerância de meia casa aceita o arredondamento legítimo', () => {
    const arredondado = {
      taxa_cumprimento: nomear('taxa_cumprimento', 86.44, 'pp', 1, 'taxa de cumprimento'),
    }
    const r = travarNumeros('A taxa foi {{taxa_cumprimento}}.', arredondado)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.texto).toBe('A taxa foi 86,4%.')
  })

  it('texto sem número nenhum passa inteiro', () => {
    const r = travarNumeros('Vale olhar o salão antes de mexer na cartela.', dicionario())
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.marcadores).toEqual([])
  })

  it('recusa dicionário vazio quando o texto tem marcador', () => {
    expect(() => travarNumeros('Vieram {{clientes_a_mais}}.', {})).toThrow(ErroTrava)
  })
})

// ---------------------------------------------------------------------------
// O limite declarado da §6.3
// ---------------------------------------------------------------------------

describe('o que a trava NÃO pega, declarado aqui para não virar surpresa', () => {
  it('número por extenso passa: "doze clientes" não tem dígito', () => {
    const r = travarNumeros('Vieram doze clientes a mais.', dicionario())
    expect(r.ok).toBe(true)
    // A defesa contra isso não é a trava: é o esquema pedir marcador, e o
    // prompt proibir dígito e número por extenso. Está declarado na §6.3.
  })

  it('a trava não lê a frase: afirmação exagerada com marcador certo passa', () => {
    const r = travarNumeros(
      'A cartela garante {{clientes_a_mais}} clientes todo mês, sem falha.',
      dicionario()
    )
    expect(r.ok).toBe(true)
    // Quem barraria isso é a revisão da frase contra o `limite` da ficha, que
    // não existe neste bloco.
  })
})

// ---------------------------------------------------------------------------
// A invariante nova da §6.3: ordem
// ---------------------------------------------------------------------------

describe('o campo ordem só aceita as ordens que o motor elegeu', () => {
  it('descarta o cartão de ordem não eleita e registra o descarte', () => {
    const resposta = {
      ...RESPOSTA_VALIDA,
      cartoes: [
        { ...RESPOSTA_VALIDA.cartoes[0], ordem: 1 },
        { ...RESPOSTA_VALIDA.cartoes[0], ordem: 3 },
      ],
    }
    const { cartoes, descartados } = filtrarPelaOrdem(resposta, [1, 2])
    expect(cartoes.map((c) => c.ordem)).toEqual([1])
    expect(descartados).toEqual([3])
  })

  it('descarta o cartão repetido e registra, porque o motor elege uma ordem uma vez', () => {
    const resposta = {
      ...RESPOSTA_VALIDA,
      cartoes: [
        { ...RESPOSTA_VALIDA.cartoes[0], ordem: 1 },
        { ...RESPOSTA_VALIDA.cartoes[0], ordem: 1 },
      ],
    }
    const { cartoes, descartados } = filtrarPelaOrdem(resposta, [1, 2])
    expect(cartoes).toHaveLength(1)
    expect(descartados).toEqual([1])
  })

  it('não mexe quando todas as ordens foram eleitas', () => {
    const { cartoes, descartados } = filtrarPelaOrdem(RESPOSTA_VALIDA, [1, 2, 3])
    expect(cartoes).toHaveLength(1)
    expect(descartados).toEqual([])
  })
})
