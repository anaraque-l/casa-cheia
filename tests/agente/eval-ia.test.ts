// tests/agente/eval-ia.test.ts — o relatório da avaliação de IA
//
// O script `scripts/eval-ia.ts` chama o modelo de verdade e fica fora do
// `npm test`. Aqui se confere só a conta do relatório, com saídas de clientes
// falsos: quanto ficou do modelo, quanto caiu no reserva, em que etapa
// reprovou, os percentis de latência e os tokens.

import { describe, it, expect } from 'vitest'
import { executarAgente } from '../../lib/agente/agente'
import { ErroDoModelo } from '../../lib/agente/cliente'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { montarRelatorio, percentil, relatorioEmMarkdown } from '../../scripts/eval-ia'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'
import { clienteFalso, respostaBoa, respostaComNumeroCru, respostaComPromessa } from './clientes-falsos'

const { entrada } = montarSemana(casasDeExemplo().cantina, HOJE)

describe('percentil', () => {
  it('p50 e p95 por posição na lista ordenada', () => {
    const v = [5, 1, 4, 2, 3, 10, 9, 8, 7, 6]
    expect(percentil(v, 50)).toBe(5)
    expect(percentil(v, 95)).toBe(10)
    expect(percentil([], 95)).toBe(0)
  })
})

describe('montarRelatorio', () => {
  it('conta o que ficou do modelo, o reserva, a etapa que reprovou e os tokens', async () => {
    const comUso = (respostas: string[], uso: { entrada: number; saida: number }) => {
      const c = clienteFalso(respostas)
      c.ultimoUso = () => uso
      return c
    }
    const rodadas = [
      // Passa de primeira.
      await executarAgente(entrada, comUso([respostaBoa(entrada)], { entrada: 4000, saida: 800 })),
      // Reprova na trava e depois passa.
      await executarAgente(entrada, comUso([respostaComNumeroCru(entrada), respostaBoa(entrada)], { entrada: 4000, saida: 800 })),
      // Reprova no revisor duas vezes e cai no reserva.
      await executarAgente(entrada, comUso([respostaComPromessa(entrada), respostaComPromessa(entrada)], { entrada: 4000, saida: 800 })),
      // A API não responde a tempo.
      await executarAgente(entrada, clienteFalso([new ErroDoModelo('tempo', 'a API não respondeu')])),
    ].map((saida) => ({ casa: 'cantina-do-bairro', saida, latenciaMs: 0 }))

    const r = montarRelatorio(rodadas, [0.4, 0.2])
    expect(r).toMatchObject({ execucoes: 4, ficouModelo: 2, reserva: 2, erroDeApi: 1, ruidoDoJuiz: 0.4, notaMedia: null })
    expect(r.achadosPorEtapa.trava).toBeGreaterThan(0)
    expect(r.achadosPorEtapa.revisor).toBeGreaterThan(0)
    expect(r.achadosPorEtapa.modelo).toBe(1)
    // Só as execuções que contaram token entram na média: 4000 por chamada, somado nas tentativas.
    expect(r.tokensEntradaMedia).toBe(Math.round(((4000 + 8000 + 8000) / 3) * 10) / 10)
  })

  it('o markdown diz se a latência por chamada cabe no limite', async () => {
    const saida = await executarAgente(entrada, clienteFalso([respostaBoa(entrada)]))
    const md = relatorioEmMarkdown('teste', montarRelatorio([{ casa: 'x', saida, latenciaMs: 0 }], []))
    expect(md).toMatch(/Latência por chamada, p95 \| .* ✓/)
    expect(md).toMatch(/Texto do modelo ficou \| 1 \(100%\)/)
  })
})
