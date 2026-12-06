import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDaCartela } from '@/componentes/telas/TelaDaCartela'
import { CASAS_DE_EXEMPLO, casaPorId } from '@/mocks/casas'
import { CARTELA_POR_CASA } from '@/mocks/cartelas'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Cartela | Casa Cheia',
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const casa = casaPorId(id)
  const cartela = CARTELA_POR_CASA[id]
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
