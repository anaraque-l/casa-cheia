import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDaCartela } from '@/componentes/telas/TelaDaCartela'
import { CASAS_DE_EXEMPLO } from '@/mocks/casas'
import { cartelaDaCasa, semanaDaCasa } from '@/lib/db/fonte'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Cartela | Casa Cheia',
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const casa = await semanaDaCasa(id)
  const cartela = await cartelaDaCasa(id)
  if (!casa || !cartela) notFound()
  return <TelaDaCartela casa={casa} cartela={cartela} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo a cartela…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
