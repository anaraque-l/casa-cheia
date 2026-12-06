import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDoKit } from '@/componentes/telas/TelaDoKit'
import { CASAS_DE_EXEMPLO, casaPorId } from '@/mocks/casas'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Kit da semana | Casa Cheia',
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const casa = casaPorId(id)
  if (!casa) notFound()
  return <TelaDoKit casa={casa} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo o kit…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
