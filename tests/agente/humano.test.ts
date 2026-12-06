// tests/agente/humano.test.ts
//
// Quando o cartão precisa do dono. A regra é de código e só sobe.

import { describe, expect, it } from 'vitest'
import { aplicarPedidoDoModelo, quemDecide } from '../../lib/agente/humano'
import { AUTONOMIA_POR_FRENTE, type Frente } from '../../lib/motor/semana'
import { nomear } from '../../lib/motor/numeros'
import { conferirResposta } from '../../lib/agente/agente'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { payloadDoModelo, SISTEMA } from '../../lib/agente/prompt'
import { textoReserva } from '../../lib/agente/reserva'
import { HOJE, casasDeExemplo } from './semana-de-exemplo'

const FRENTES: Frente[] = ['cartela', 'horario_vazio', 'salao', 'retorno']
const n = (nome: string, v: number) => nomear(nome, v, 'BRL', 2, nome.replace(/_/g, ' '))

describe('a regra de código', () => {
  it('nunca devolve autonomia menor que a da frente', () => {
    const casos: Record<string, ReturnType<typeof nomear>>[] = [
      {},
      { beneficio_pior_caso: n('beneficio_pior_caso', -50) },
      { controle_visitas_a_mais: n('controle_visitas_a_mais', 4) },
      { controle_f_baixo: n('controle_f_baixo', -1) },
      { cartela_ativos: nomear('cartela_ativos', 50, 'contagem', 0, 'cartelas') },
    ]
    for (const frente of FRENTES) {
      for (const numeros of casos) {
        for (const dadoInvalido of [false, true]) {
          const r = quemDecide({ frente, numeros, dadoInvalido })
          if (AUTONOMIA_POR_FRENTE[frente] === 'dono_decide') expect(r.autonomia).toBe('dono_decide')
        }
      }
    }
  })

  it('salão sem número de ganho fica com a IA: não gasta dinheiro nem promete resultado', () => {
    expect(quemDecide({ frente: 'salao', numeros: {} })).toEqual({ autonomia: 'ia_sozinha', motivos: [] })
  })

  it('conta de benefício manda para o dono, com os motivos ditos', () => {
    const r = quemDecide({ frente: 'salao', numeros: { beneficio_pior_caso: n('beneficio_pior_caso', -50) } })
    expect(r.autonomia).toBe('dono_decide')
    expect(r.motivos).toEqual(['custa_dinheiro', 'evidencia_fraca'])
  })

  it('medida que atravessa o zero é evidência fraca', () => {
    const r = quemDecide({
      frente: 'salao',
      numeros: { controle_visitas_a_mais: n('controle_visitas_a_mais', 2), controle_f_baixo: n('controle_f_baixo', -0.5) },
    })
    expect(r.motivos).toContain('evidencia_fraca')
  })

  it('dado fora do contrato e controle com menos de 30 elegíveis são "ainda não sei"', () => {
    expect(quemDecide({ frente: 'salao', numeros: {}, dadoInvalido: true }).motivos).toEqual(['ainda_nao_sei'])
    expect(quemDecide({ frente: 'salao', numeros: {}, elegiveisNoControle: 12 }).motivos).toEqual(['ainda_nao_sei'])
    expect(quemDecide({ frente: 'salao', numeros: {}, elegiveisNoControle: 30 }).motivos).toEqual([])
  })
})

describe('o pedido do modelo só sobe', () => {
  const ia = { autonomia: 'ia_sozinha' as const, motivos: [] }
  const dono = { autonomia: 'dono_decide' as const, motivos: [] }

  it('pedir_dono true sobe para o dono', () => {
    expect(aplicarPedidoDoModelo(ia, true)).toEqual({ autonomia: 'dono_decide', motivos: ['pedido_do_modelo'] })
  })

  it('qualquer outra coisa não desce', () => {
    for (const p of [false, undefined, null, 'false', 0, 'ia_sozinha']) {
      expect(aplicarPedidoDoModelo(dono, p).autonomia).toBe('dono_decide')
      expect(aplicarPedidoDoModelo(ia, p).autonomia).toBe('ia_sozinha')
    }
  })

  it('o esquema de resposta não tem campo para dispensar o dono', () => {
    expect(SISTEMA).toContain('nunca dispensá-lo')
    expect(SISTEMA).not.toMatch(/dispensar_dono|autonomia":/)
  })
})

describe('no agente', () => {
  const { entrada } = montarSemana(casasDeExemplo().cafe, HOJE)
  const salao = entrada.cartoes.find((c) => c.frente === 'salao')

  it('o modelo recebe a confiança de cada número', () => {
    for (const c of payloadDoModelo(entrada).cartoes) {
      for (const x of c.numeros) expect(['medido', 'contado', 'estimado', 'premissa']).toContain(x.confianca)
    }
  })

  it('resposta com pedir_dono no cartão do salão chega ao dono como dono_decide', () => {
    expect(salao).toBeDefined()
    const base = textoReserva(entrada)
    const resposta = {
      ...base,
      cartoes: base.cartoes.map((c) => (c.ordem === salao!.ordem ? { ...c, pedir_dono: true } : c)),
    }
    const conferida = conferirResposta(resposta, entrada)
    expect(conferida.ok).toBe(true)
    if (conferida.ok) {
      expect(conferida.cartoes.find((c) => c.frente === 'salao')?.autonomia).toBe('dono_decide')
    }
    // Sem o pedido, o mesmo texto deixa o salão com a IA.
    const semPedido = conferirResposta(base, entrada)
    if (semPedido.ok) expect(semPedido.cartoes.find((c) => c.frente === 'salao')?.autonomia).toBe('ia_sozinha')
  })
})
