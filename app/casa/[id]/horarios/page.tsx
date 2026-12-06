import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDosHorarios } from '@/componentes/telas/TelaDosHorarios'
import { CASAS_DE_EXEMPLO, casaPorId } from '@/mocks/casas'
import { HORARIOS_POR_CASA } from '@/mocks/horarios'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Horários | Casa Cheia',
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const casa = casaPorId(id)
  const horarios = HORARIOS_POR_CASA[id]
  if (!casa || !horarios) notFound()
  return <TelaDosHorarios casa={casa} horarios={horarios} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo os horários…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
