/**
 * POST /api/comer-fora/acoes — o Casa Cheia publica a ação que o dono aprovou.
 *
 * **Simulador.** Esta rota não fala com nenhum sistema do iFood: ela faz o
 * papel do Comer Fora, com contrato de verdade, para o laço do produto fechar
 * de ponta a ponta. Contrato inteiro em
 * docs/spec-api-conexao-comer-fora.md §4.
 *
 * Aqui só se liga o ambiente e o relógio; a lógica mora em
 * `lib/comer-fora/publicar.ts`, como a conta da saúde mora em `lib/saude.ts`.
 */

import { connection } from 'next/server'

import { FRASE_DA_RECUSA, publicarAcao, statusDaAcao } from '@/lib/comer-fora/publicar'
import { repositorioDoProcesso } from '@/lib/comer-fora/repositorio'
import { segredoDoAmbiente } from '@/lib/comer-fora/segredo'

const SEM_CACHE = { 'cache-control': 'no-store' }

export async function POST(pedido: Request) {
  // Tira a rota do prerender: a resposta é o estado deste instante.
  await connection()

  const segredo = segredoDoAmbiente(process.env)
  if (!segredo.tem) {
    return Response.json(
      { erro: 'simulador_sem_segredo', motivo: segredo.motivo },
      { status: 503, headers: SEM_CACHE }
    )
  }

  let corpo: unknown
  try {
    corpo = await pedido.json()
  } catch {
    return Response.json(
      { erro: 'corpo_invalido', motivo: 'o corpo precisa ser JSON' },
      { status: 400, headers: SEM_CACHE }
    )
  }

  const agora = new Date()
  const r = await publicarAcao(
    { repositorio: repositorioDoProcesso(), segredo: segredo.valor, agora },
    corpo
  )

  if (!r.ok) {
    return r.erro === 'chave_ja_usada'
      ? Response.json({ erro: r.erro, motivo: r.motivo }, { status: 409, headers: SEM_CACHE })
      : Response.json({ erro: r.erro, problemas: r.problemas }, { status: 422, headers: SEM_CACHE })
  }

  return Response.json(
    {
      id: r.acao.id,
      status: statusDaAcao(r.acao, agora),
      janela: r.acao.janela,
      repetida: r.repetida,
      // Recusa não é erro: o pedido estava bem formado, a plataforma simulada
      // é que não o aceita.
      motivo: r.acao.recusa ? FRASE_DA_RECUSA[r.acao.recusa] : null,
    },
    { status: r.repetida ? 200 : 201, headers: SEM_CACHE }
  )
}
