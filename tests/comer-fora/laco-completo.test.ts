// O laço inteiro, que é a razão desta API existir: o dono aprova, o Casa Cheia
// publica, o Comer Fora devolve o que aconteceu, e o agregado sai no formato
// que `lib/dados/contrato.ts` aceita — sem tradução no meio.

import { describe, expect, it } from 'vitest'

import { conferirContrato } from '../../lib/dados/contrato'
import { assinarCorpo } from '../../lib/comer-fora/assinatura'
import { receberEventos, somarSemana } from '../../lib/comer-fora/eventos'
import { publicarAcao, statusDaAcao } from '../../lib/comer-fora/publicar'
import { repositorioEmMemoria } from '../../lib/comer-fora/repositorio'
import { simularEventos } from '../../lib/comer-fora/simulador'

const SEGREDO = 'segredo-de-teste-do-comer-fora'
const AGORA = new Date('2026-12-07T12:00:00.000Z')

/**
 * Uma semana de casa que o contrato aceita, para encaixar o histórico que
 * volta da API. Os outros campos são o mínimo válido: o que este teste prova é
 * o encaixe do histórico, não a semana.
 */
function semanaDaCasa(historico: unknown[]) {
  return {
    margem: 0.3,
    ticket: { valor: 60, unidade: 'pessoa' as const },
    cartela: null,
    decidiuSobreTroca: false,
    horarios: { semanas: 4, mapa: [] },
    usaDisplay: true,
    historico,
  }
}

describe('o laço completo', () => {
  it('publica, devolve eventos e entrega agregado no formato do contrato', async () => {
    const repositorio = repositorioEmMemoria()

    // 1. O dono aprovou o cartão; o Casa Cheia publica a ação.
    const publicacao = await publicarAcao(
      { repositorio, segredo: SEGREDO, agora: AGORA },
      {
        slug: 'casa-cheia-exemplo',
        ordem: 1,
        tipo: 'cupom_em_horario',
        parametros: { tipo: 'cupom', valor: 12, minimoPedido: 40, tetoResgatesSemana: 60, validadeDias: 14, periodo: 'jantar', diasSemana: [2, 3] },
        chaveDeIdempotencia: 'casa-cheia-exemplo-2026-W49-1',
      }
    )
    if (!publicacao.ok) throw new Error('a publicação deveria ter dado certo')
    expect(publicacao.acao.recusa).toBeNull()
    expect(statusDaAcao(publicacao.acao, new Date('2026-12-09T20:00:00.000Z'))).toBe('no_ar')

    // 2. A semana passa; o Comer Fora simula o que aconteceu e devolve assinado.
    const dias = simularEventos({ acaoId: publicacao.acao.id, primeiroDia: '2026-12-08' })
    const corpoCru = JSON.stringify({ acaoId: publicacao.acao.id, semanaIso: '2026-W50', dias })

    const volta = await receberEventos({
      repositorio,
      segredo: SEGREDO,
      corpoCru,
      assinatura: assinarCorpo(SEGREDO, corpoCru),
    })
    if (!volta.ok) throw new Error('o pacote de eventos deveria ter sido aceito')

    // 3. O agregado é a soma dos dias, e a frente é a que o motor conhece.
    expect(volta.entradaDeHistorico.frente).toBe('horario_vazio')
    expect(volta.entradaDeHistorico.semanas[0]).toEqual(somarSemana(dias))

    // 4. E o contrato do produto aceita a entrada como está.
    const conferido = conferirContrato(semanaDaCasa([volta.entradaDeHistorico]))
    expect(conferido).toEqual({ valido: true })
  })

  it('recusa soma que o contrato do produto não aceitaria', async () => {
    const repositorio = repositorioEmMemoria()
    const publicacao = await publicarAcao(
      { repositorio, segredo: SEGREDO, agora: AGORA },
      {
        slug: 'casa-cheia-exemplo',
        ordem: 2,
        tipo: 'display_no_salao',
        parametros: { peca: 'mesa', quantidade: 10 },
        chaveDeIdempotencia: 'casa-cheia-exemplo-2026-W49-2',
      }
    )
    if (!publicacao.ok) throw new Error('a publicação deveria ter dado certo')

    const corpoCru = JSON.stringify({
      acaoId: publicacao.acao.id,
      semanaIso: '2026-W50',
      dias: [
        {
          data: '2026-12-08',
          periodo: 'almoco',
          elegiveisTratados: 50,
          visitasTratados: 4,
          elegiveisControle: 12,
          visitasControle: 2,
          // Mais resgates do que visitas de quem recebeu.
          resgates: 9,
        },
      ],
    })

    const volta = await receberEventos({
      repositorio,
      segredo: SEGREDO,
      corpoCru,
      assinatura: assinarCorpo(SEGREDO, corpoCru),
    })
    expect(volta.ok).toBe(false)
    if (!volta.ok) expect(volta.erro).toBe('pacote_invalido')
  })

  it('recusa par de dia e turno repetido, e ação desconhecida', async () => {
    const repositorio = repositorioEmMemoria()
    const linha = {
      data: '2026-12-08',
      periodo: 'almoco',
      elegiveisTratados: 50,
      visitasTratados: 4,
      elegiveisControle: 12,
      visitasControle: 2,
      resgates: 1,
    }

    const repetido = JSON.stringify({
      acaoId: 'acao_ffffffffffff',
      semanaIso: '2026-W50',
      dias: [linha, linha],
    })
    const r1 = await receberEventos({
      repositorio,
      segredo: SEGREDO,
      corpoCru: repetido,
      assinatura: assinarCorpo(SEGREDO, repetido),
    })
    expect(r1.ok).toBe(false)
    if (!r1.ok) expect(r1.erro).toBe('pacote_invalido')

    const desconhecida = JSON.stringify({
      acaoId: 'acao_ffffffffffff',
      semanaIso: '2026-W50',
      dias: [linha],
    })
    const r2 = await receberEventos({
      repositorio,
      segredo: SEGREDO,
      corpoCru: desconhecida,
      assinatura: assinarCorpo(SEGREDO, desconhecida),
    })
    expect(r2.ok).toBe(false)
    if (!r2.ok) expect(r2.erro).toBe('acao_desconhecida')
  })
})
