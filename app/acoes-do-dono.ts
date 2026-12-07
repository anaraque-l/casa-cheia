'use server'

// app/acoes-do-dono.ts — as Server Actions da decisão do dono
//
// A tela "Sua semana" chama estas funções; elas só traduzem o slug da rota no
// id da casa e repassam para `lib/db/decisao.ts`, onde mora a regra (pendente
// só se decide uma vez, permissão de pé, ajuste validado). Nada de SQL aqui.
//
// Toda Server Action é alcançável por POST direto, não só pela tela. Por isso
// a entrada é validada de novo do lado do banco, e nenhuma delas aceita id
// interno: só o slug público da casa e a ordem do cartão.
//
// Sem DATABASE_URL (máquina sem a Neon), elas respondem `sem_banco` e a tela
// guarda a decisão só enquanto está aberta, como fazia antes.
//
// Toda escrita passa antes pelo limite de uso do link (`comLimiteDoLink`): cada
// tipo tem a sua cota por visitante e no dia. Barrada, a escrita não acontece e
// a resposta diz por quê (`muitas_tentativas` ou `fora_do_ar`); a tela mostra
// uma frase curta, sem erro.

import { refresh } from 'next/cache'
import { clienteNeon } from '@/lib/db/cliente'
import { casaPorSlug } from '@/lib/db/leitura'
import { decidirAcao, desfazerDecisao, recomecarDemonstracao, type Decisao } from '@/lib/db/decisao'
import { SEMANA_DAS_TELAS } from '@/lib/db/telas'
import { apagarCasasCriadas } from '@/lib/db/cadastro'
import { gravarAvaliacao } from '@/lib/db/avaliacao'
import { comLimiteDoLink } from '@/lib/privacidade/limite-do-link'
import type { MotivoDaBarreira } from '@/lib/privacidade/frase-da-barreira'

export type RespostaDaDecisao =
  | { gravou: true }
  | { gravou: false; motivo: 'sem_banco' | 'casa_inexistente' | 'nao_gravou' | MotivoDaBarreira }

async function casaDoBanco(slug: string) {
  if (!process.env.DATABASE_URL) return 'sem_banco' as const
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,60}$/.test(slug)) return null
  const db = clienteNeon()
  const casa = await casaPorSlug(db, slug)
  return casa ? { db, casa } : null
}

export async function decidirNoBanco(slug: string, ordem: number, decisao: Decisao): Promise<RespostaDaDecisao> {
  const r = await casaDoBanco(slug)
  if (r === 'sem_banco') return { gravou: false, motivo: 'sem_banco' }
  if (!r) return { gravou: false, motivo: 'casa_inexistente' }
  // O ajuste com valores vem do editor; o cartão só aprova ou recusa.
  if (decisao !== 'aprovada' && decisao !== 'recusada') return { gravou: false, motivo: 'nao_gravou' }
  const p = await comLimiteDoLink('decisao', () =>
    decidirAcao(r.db, { restauranteId: r.casa.id, semanaIso: SEMANA_DAS_TELAS, ordem, decisao })
  )
  if (!p.liberada) return { gravou: false, motivo: p.motivo }
  refresh()
  return p.resultado.gravou ? { gravou: true } : { gravou: false, motivo: 'nao_gravou' }
}

export async function desfazerNoBanco(slug: string, ordem: number): Promise<RespostaDaDecisao> {
  const r = await casaDoBanco(slug)
  if (r === 'sem_banco') return { gravou: false, motivo: 'sem_banco' }
  if (!r) return { gravou: false, motivo: 'casa_inexistente' }
  const p = await comLimiteDoLink('decisao', () =>
    desfazerDecisao(r.db, { restauranteId: r.casa.id, semanaIso: SEMANA_DAS_TELAS, ordem })
  )
  if (!p.liberada) return { gravou: false, motivo: p.motivo }
  refresh()
  return p.resultado ? { gravou: true } : { gravou: false, motivo: 'nao_gravou' }
}

/**
 * O "Ajustar" que termina no editor: a ação fica "ajustada", com o benefício
 * ou a cartela que o dono montou. A forma do ajuste é conferida em
 * `lib/db/decisao.ts`; o que não passa volta `nao_gravou`, sem gravar nada.
 */
export async function ajustarNoBanco(slug: string, ordem: number, ajuste: unknown): Promise<RespostaDaDecisao> {
  const r = await casaDoBanco(slug)
  if (r === 'sem_banco') return { gravou: false, motivo: 'sem_banco' }
  if (!r) return { gravou: false, motivo: 'casa_inexistente' }
  const p = await comLimiteDoLink('decisao', () =>
    decidirAcao(r.db, { restauranteId: r.casa.id, semanaIso: SEMANA_DAS_TELAS, ordem, decisao: 'ajustada', ajuste })
  )
  if (!p.liberada) return { gravou: false, motivo: p.motivo }
  refresh()
  return p.resultado.gravou ? { gravou: true } : { gravou: false, motivo: 'nao_gravou' }
}

/**
 * O botão "recomeçar demonstração": a semana das telas volta a pendente nas
 * casas de exemplo, e as casas criadas na entrada são apagadas.
 */
export async function recomecarNoBanco(): Promise<RespostaDaDecisao> {
  if (!process.env.DATABASE_URL) return { gravou: false, motivo: 'sem_banco' }
  const db = clienteNeon()
  const p = await comLimiteDoLink('recomecar', async () => {
    await apagarCasasCriadas(db)
    await recomecarDemonstracao(db, SEMANA_DAS_TELAS)
  })
  if (!p.liberada) return { gravou: false, motivo: p.motivo }
  refresh()
  return { gravou: true }
}

/** A resposta de "as sugestões ajudaram?". Só a opção vai ao banco; o texto livre fica na tela. */
export async function responderAvaliacao(
  slug: string,
  utilidade: 'ajudou' | 'em_parte' | 'nao_ajudou'
): Promise<RespostaDaDecisao> {
  const r = await casaDoBanco(slug)
  if (r === 'sem_banco') return { gravou: false, motivo: 'sem_banco' }
  if (!r) return { gravou: false, motivo: 'casa_inexistente' }
  const p = await comLimiteDoLink('avaliacao', () =>
    gravarAvaliacao(r.db, { restauranteId: r.casa.id, semanaIso: SEMANA_DAS_TELAS, utilidade })
  )
  if (!p.liberada) return { gravou: false, motivo: p.motivo }
  return p.resultado ? { gravou: true } : { gravou: false, motivo: 'nao_gravou' }
}
