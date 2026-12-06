import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDoBeneficio } from '@/componentes/telas/TelaDoBeneficio'
import { beneficioDaCasa } from '@/lib/db/fonte'
import { CASAS_DE_EXEMPLO } from '@/mocks/casas'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Editor de benefício | Casa Cheia',
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const dados = await beneficioDaCasa(id)
  if (!dados) notFound()
  return <TelaDoBeneficio casa={dados.casa} inicio={dados.inicio} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo o editor…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
