/**
 * GET /api/comer-fora/acoes/<id> — o estado da ação.
 *
 * **Simulador.** Não fala com nenhum sistema do iFood. Contrato em
 * docs/spec-api-conexao-comer-fora.md §5.
 *
 * O status é derivado do relógio contra a janela; não há processo de fundo
 * mudando linha nenhuma. O id é opaco e não carrega o slug, então o 404 daqui
 * não diz de que casa se trata.
 */

import { connection } from 'next/server'

import { FRASE_DA_RECUSA, statusDaAcao } from '@/lib/comer-fora/publicar'
import { repositorioDoProcesso } from '@/lib/comer-fora/repositorio'
import { segredoDoAmbiente } from '@/lib/comer-fora/segredo'

const SEM_CACHE = { 'cache-control': 'no-store' }

export async function GET(_pedido: Request, ctx: { params: Promise<{ id: string }> }) {
  await connection()

  const segredo = segredoDoAmbiente(process.env)
  if (!segredo.tem) {
    return Response.json(
      { erro: 'simulador_sem_segredo', motivo: segredo.motivo },
      { status: 503, headers: SEM_CACHE }
    )
  }

  const { id } = await ctx.params
  const acao = await repositorioDoProcesso().porId(id)
  if (!acao) {
    return Response.json({ erro: 'acao_desconhecida' }, { status: 404, headers: SEM_CACHE })
  }

  return Response.json(
    {
      id: acao.id,
      slug: acao.slug,
      ordem: acao.ordem,
      tipo: acao.tipo,
      status: statusDaAcao(acao, new Date()),
      janela: acao.janela,
      motivo: acao.recusa ? FRASE_DA_RECUSA[acao.recusa] : null,
    },
    { headers: SEM_CACHE }
  )
}
