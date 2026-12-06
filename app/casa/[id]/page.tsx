import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDaSemana } from '@/componentes/telas/TelaDaSemana'
import { semanaDaCasa } from '@/lib/db/fonte'
import { CASAS_DE_EXEMPLO, casaPorId } from '@/mocks/casas'

/**
 * As três casas são conhecidas em tempo de build (spec §5), então a casca da
 * rota sai no build para as três. A semana em si vem do banco a cada pedido
 * (`semanaDaCasa`).
 *
 * O `<Suspense>` em volta de quem lê `params` é exigência do `cacheComponents`
 * desta versão do Next: sem ele, a casca estática não sai antes do dado da
 * URL, e o console avisa que a navegação deixa de ser instantânea.
 */
export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const casa = casaPorId(id)
  return {
    title: casa ? `${casa.nome} | Sua semana no Casa Cheia` : 'Casa Cheia',
  }
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const casa = await semanaDaCasa(id)
  if (!casa) notFound()
  return <TelaDaSemana casa={casa} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo a sua semana…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
