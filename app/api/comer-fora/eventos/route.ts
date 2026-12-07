/**
 * POST /api/comer-fora/eventos — o caminho de volta.
 *
 * **Simulador.** Não fala com nenhum sistema do iFood. Contrato em
 * docs/spec-api-conexao-comer-fora.md §7.
 *
 * O corpo vem **cru**, com `pedido.text()`, porque a assinatura é sobre os
 * bytes recebidos: reserializar o objeto mudaria espaços e ordem de chaves e
 * quebraria a conferência.
 *
 * O dado que entra por aqui é agregado por dia e turno. Não existe campo para
 * pessoa em schema nenhum desta API.
 */

import { connection } from 'next/server'

import { CABECALHO_DA_ASSINATURA } from '@/lib/comer-fora/assinatura'
import { receberEventos } from '@/lib/comer-fora/eventos'
import { repositorioDoProcesso } from '@/lib/comer-fora/repositorio'
import { segredoDoAmbiente } from '@/lib/comer-fora/segredo'

const SEM_CACHE = { 'cache-control': 'no-store' }

export async function POST(pedido: Request) {
  await connection()

  const segredo = segredoDoAmbiente(process.env)
  if (!segredo.tem) {
    return Response.json(
      { erro: 'simulador_sem_segredo', motivo: segredo.motivo },
      { status: 503, headers: SEM_CACHE }
    )
  }

  const r = await receberEventos({
    repositorio: repositorioDoProcesso(),
    segredo: segredo.valor,
    corpoCru: await pedido.text(),
    assinatura: pedido.headers.get(CABECALHO_DA_ASSINATURA),
  })

  if (!r.ok) {
    if (r.erro === 'assinatura_invalida') {
      return Response.json({ erro: r.erro, motivo: r.motivo }, { status: 401, headers: SEM_CACHE })
    }
    if (r.erro === 'acao_desconhecida') {
      return Response.json({ erro: r.erro }, { status: 404, headers: SEM_CACHE })
    }
    return Response.json({ erro: r.erro, problemas: r.problemas }, { status: 422, headers: SEM_CACHE })
  }

  return Response.json(
    { acaoId: r.acaoId, semanaIso: r.semanaIso, entradaDeHistorico: r.entradaDeHistorico },
    { headers: SEM_CACHE }
  )
}
