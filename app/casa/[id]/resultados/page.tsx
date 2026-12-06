import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDosResultados } from '@/componentes/telas/TelaDosResultados'
import { CASAS_DE_EXEMPLO } from '@/mocks/casas'
import { resultadosDaCasa, semanaDaCasa } from '@/lib/db/fonte'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Resultados | Casa Cheia',
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const casa = await semanaDaCasa(id)
  const acoes = await resultadosDaCasa(id)
  if (!casa || !acoes) notFound()
  return <TelaDosResultados casa={casa} acoes={acoes} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo os resultados…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
