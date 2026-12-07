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

import { cookies } from 'next/headers'
import { refresh } from 'next/cache'
import { clienteNeon } from '@/lib/db/cliente'
import { casaPorSlug, lerAcoesDaSemana } from '@/lib/db/leitura'
import type { ExecutorLeitura } from '@/lib/db/leitura'
import { publicarDecisao } from '@/lib/comer-fora/fio'
import { repositorioDoProcesso } from '@/lib/comer-fora/repositorio'
import { segredoDoAmbiente } from '@/lib/comer-fora/segredo'
import { decidirAcao, desfazerDecisao, recomecarDemonstracao, type Decisao } from '@/lib/db/decisao'
import { SEMANA_DAS_TELAS } from '@/lib/db/telas'
import { apagarCasaCriada } from '@/lib/db/cadastro'
import { COOKIE_MINHA_CASA } from '@/logica/casa-criada'
import { gravarAvaliacao } from '@/lib/db/avaliacao'
import { comLimiteDoLink } from '@/lib/privacidade/limite-do-link'
import type { MotivoDaBarreira } from '@/lib/privacidade/frase-da-barreira'
import { estadoDaPublicacao, type PublicacaoNaTela } from '@/logica/frase-do-comer-fora'

export type RespostaDaDecisao =
  /**
   * `comerFora` só vem quando a ação chegou mesmo à plataforma simulada: a
   * tela usa isso para dizer ao dono, em uma linha, que a aprovação dele saiu
   * da tela. Ausente é silêncio, não erro — a decisão está gravada do mesmo
   * jeito.
   */
  | { gravou: true; comerFora?: PublicacaoNaTela }
  | { gravou: false; motivo: 'sem_banco' | 'casa_inexistente' | 'nao_gravou' | MotivoDaBarreira }

async function casaDoBanco(slug: string) {
  if (!process.env.DATABASE_URL) return 'sem_banco' as const
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,60}$/.test(slug)) return null
  const db = clienteNeon()
  const casa = await casaPorSlug(db, slug)
  return casa ? { db, casa } : null
}

/**
 * O fio com o Comer Fora, depois da decisão gravada.
 *
 * **A decisão do dono não depende disto.** Esta função roda depois da escrita,
 * nunca lança e o que ela devolve não entra na resposta da tela: publicação
 * que falha, que é recusada pela plataforma ou que nem acontece deixa a
 * aprovação exatamente como estava. Sem `SEGREDO_COMER_FORA` ela nem lê o
 * banco.
 *
 * O que ela devolve é só a frase da tela: `null` quando não houve publicação
 * nenhuma, por qualquer motivo.
 *
 * Hoje a maior parte dos cartões não publica, e isso está medido: o cartão da
 * semana é gravado sem parâmetro operacional nenhum, então só o **ajuste** do
 * dono tem o que a plataforma pediria. O porquê está em
 * `lib/comer-fora/traducao.ts`.
 */
async function publicarNoComerFora(
  db: ExecutorLeitura,
  casaId: string,
  slug: string,
  ordem: number,
  decisao: Decisao,
  ajuste: unknown
): Promise<PublicacaoNaTela | null> {
  const segredo = segredoDoAmbiente(process.env)
  if (!segredo.tem) return null

  try {
    const acoes = await lerAcoesDaSemana(db, casaId, SEMANA_DAS_TELAS)
    const acao = acoes.find((a) => a.ordem === ordem)
    if (!acao) return null

    const relato = await publicarDecisao(
      { repositorio: repositorioDoProcesso(), segredo: segredo.valor, agora: new Date() },
      {
        slug,
        ordem,
        frente: acao.frente,
        decisao: decisao === 'aprovada' || decisao === 'ajustada' ? decisao : 'recusada',
        ajuste,
        semanaIso: SEMANA_DAS_TELAS,
      }
    )
    return estadoDaPublicacao(relato)
  } catch (erro) {
    // O fio é um anexo da demonstração. Nada do que acontece nele pode chegar
    // à tela do dono, que já teve a decisão gravada.
    //
    // Mas calar não é o mesmo que isolar: sem esta linha, uma publicação que
    // falha em produção não deixa rastro nenhum — nem log, nem linha em
    // `ai_runs`, nem contador — e ninguém descobre que a plataforma parou de
    // receber. A Vercel coleta `console.error`, então o rastro custa uma linha
    // e não toca contrato, tabela nem resposta da tela.
    //
    // Vai só o que identifica a publicação: casa, ordem e decisão. Nada do
    // conteúdo do ajuste, que é texto escrito pelo dono.
    console.error('[comer-fora] publicação falhou', {
      slug,
      ordem,
      decisao,
      erro: erro instanceof Error ? erro.message : String(erro),
    })
    return null
  }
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
  const comerFora = p.resultado.gravou
    ? await publicarNoComerFora(r.db, r.casa.id, slug, ordem, decisao, null)
    : null
  refresh()
  if (!p.resultado.gravou) return { gravou: false, motivo: 'nao_gravou' }
  return comerFora ? { gravou: true, comerFora } : { gravou: true }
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
  const comerFora = p.resultado.gravou
    ? await publicarNoComerFora(r.db, r.casa.id, slug, ordem, 'ajustada', ajuste)
    : null
  refresh()
  if (!p.resultado.gravou) return { gravou: false, motivo: 'nao_gravou' }
  return comerFora ? { gravou: true, comerFora } : { gravou: true }
}

/**
 * O botão "recomeçar demonstração": a semana das telas volta a pendente nas
 * casas de exemplo, e a casa criada **neste navegador** é apagada, com o
 * cookie dela. A casa que outra pessoa criou fica: só quem a criou a apaga.
 */
export async function recomecarNoBanco(): Promise<RespostaDaDecisao> {
  if (!process.env.DATABASE_URL) return { gravou: false, motivo: 'sem_banco' }
  const db = clienteNeon()
  const loja = await cookies()
  const minha = loja.get(COOKIE_MINHA_CASA)?.value
  const p = await comLimiteDoLink('recomecar', async () => {
    if (minha) await apagarCasaCriada(db, minha)
    await recomecarDemonstracao(db, SEMANA_DAS_TELAS)
  })
  if (!p.liberada) return { gravou: false, motivo: p.motivo }
  if (minha) loja.delete(COOKIE_MINHA_CASA)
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
