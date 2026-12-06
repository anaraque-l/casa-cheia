import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TelaDosHorarios } from '@/componentes/telas/TelaDosHorarios'
import { CASAS_DE_EXEMPLO } from '@/mocks/casas'
import { horariosDaCasa, semanaDaCasa } from '@/lib/db/fonte'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Horários | Casa Cheia',
}

async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const casa = await semanaDaCasa(id)
  const horarios = await horariosDaCasa(id)
  // Casa sem check-in nenhum ainda (a recém-criada na entrada) não tem mapa:
  // a tela abre e diz que ainda não sabe, em vez de sumir.
  if (!casa) notFound()
  return <TelaDosHorarios casa={casa} horarios={horarios} />
}

export default function Pagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo os horários…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
