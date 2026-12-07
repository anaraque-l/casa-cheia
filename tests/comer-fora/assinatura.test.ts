// A assinatura do caminho de volta: quem não tem o segredo não escreve
// resultado, e não descobre nada pela resposta.

import { describe, expect, it } from 'vitest'

import { assinarCorpo, conferirAssinatura } from '../../lib/comer-fora/assinatura'
import { receberEventos } from '../../lib/comer-fora/eventos'
import { publicarAcao } from '../../lib/comer-fora/publicar'
import { repositorioEmMemoria, type Repositorio } from '../../lib/comer-fora/repositorio'

const SEGREDO = 'segredo-de-teste-do-comer-fora'
const AGORA = new Date('2026-12-07T12:00:00.000Z')

async function acaoPublicada(repositorio: Repositorio) {
  const r = await publicarAcao(
    { repositorio, segredo: SEGREDO, agora: AGORA },
    {
      slug: 'casa-cheia-exemplo',
      ordem: 1,
      tipo: 'cupom_em_horario',
      parametros: { tipo: 'cupom', valor: 12, minimoPedido: 40, tetoResgatesSemana: 60, validadeDias: 14, periodo: 'jantar', diasSemana: [2, 3] },
      chaveDeIdempotencia: 'casa-cheia-exemplo-2026-W49-1',
    }
  )
  if (!r.ok) throw new Error('a publicação deveria ter dado certo')
  return r.acao
}

describe('conferirAssinatura', () => {
  const corpo = '{"acaoId":"acao_000000000000"}'

  it('aceita a assinatura do próprio corpo', () => {
    expect(conferirAssinatura(SEGREDO, corpo, assinarCorpo(SEGREDO, corpo))).toEqual({ valida: true })
  })

  it('recusa assinatura ausente, malformada, de outro segredo e de outro corpo', () => {
    expect(conferirAssinatura(SEGREDO, corpo, null)).toEqual({ valida: false, motivo: 'ausente' })
    expect(conferirAssinatura(SEGREDO, corpo, 'sha256=nao-e-hex')).toEqual({
      valida: false,
      motivo: 'malformada',
    })
    expect(conferirAssinatura(SEGREDO, corpo, assinarCorpo(SEGREDO, corpo).slice(7))).toEqual({
      valida: false,
      motivo: 'malformada',
    })
    expect(conferirAssinatura(SEGREDO, corpo, assinarCorpo('outro-segredo', corpo))).toEqual({
      valida: false,
      motivo: 'nao_confere',
    })
    expect(conferirAssinatura(SEGREDO, corpo, assinarCorpo(SEGREDO, `${corpo} `))).toEqual({
      valida: false,
      motivo: 'nao_confere',
    })
  })
})

describe('a rota de eventos', () => {
  it('aceita o pacote assinado', async () => {
    const repositorio = repositorioEmMemoria()
    const acao = await acaoPublicada(repositorio)
    const corpoCru = JSON.stringify({
      acaoId: acao.id,
      semanaIso: '2026-W50',
      dias: [
        {
          data: '2026-12-08',
          periodo: 'jantar',
          elegiveisTratados: 120,
          visitasTratados: 31,
          elegiveisControle: 40,
          visitasControle: 8,
          resgates: 12,
        },
      ],
    })

    const r = await receberEventos({
      repositorio,
      segredo: SEGREDO,
      corpoCru,
      assinatura: assinarCorpo(SEGREDO, corpoCru),
    })
    expect(r.ok).toBe(true)
  })

  it('recusa assinatura inválida com motivo, antes de olhar o corpo', async () => {
    const repositorio = repositorioEmMemoria()
    await acaoPublicada(repositorio)

    const r = await receberEventos({
      repositorio,
      segredo: SEGREDO,
      corpoCru: 'isto nem é JSON',
      assinatura: assinarCorpo('outro-segredo', 'isto nem é JSON'),
    })

    expect(r.ok).toBe(false)
    // Corpo malformado com assinatura inválida é assinatura inválida, não
    // pacote inválido: a ordem é parte do contrato.
    if (!r.ok) {
      expect(r.erro).toBe('assinatura_invalida')
      if (r.erro === 'assinatura_invalida') {
        expect(r.motivo).not.toContain(SEGREDO)
      }
    }
  })

  it('não diz se a ação existe quando a assinatura não confere', async () => {
    const repositorio = repositorioEmMemoria()
    const acao = await acaoPublicada(repositorio)
    const corpoConhecido = JSON.stringify({ acaoId: acao.id, semanaIso: '2026-W50', dias: [] })
    const corpoInventado = JSON.stringify({
      acaoId: 'acao_ffffffffffff',
      semanaIso: '2026-W50',
      dias: [],
    })

    const semSegredo = (corpoCru: string) =>
      receberEventos({
        repositorio,
        segredo: SEGREDO,
        corpoCru,
        assinatura: assinarCorpo('outro-segredo', corpoCru),
      })

    const a = await semSegredo(corpoConhecido)
    const b = await semSegredo(corpoInventado)
    expect(a).toEqual(b)
  })
})
