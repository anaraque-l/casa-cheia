import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { acaoDoAjuste } from '@/logica/acao-do-ajuste'
import { TelaDaCartela } from '@/componentes/telas/TelaDaCartela'
import { CASAS_DE_EXEMPLO } from '@/mocks/casas'
import { cartelaDaCasa, semanaDaCasa } from '@/lib/db/fonte'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Cartela | Casa Cheia',
}

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function Conteudo({ params, searchParams }: Props) {
  const { id } = await params
  const { acao } = await searchParams
  const casa = await semanaDaCasa(id)
  const cartela = await cartelaDaCasa(id)
  if (!casa || !cartela) notFound()
  return <TelaDaCartela casa={casa} cartela={cartela} acao={acaoDoAjuste(casa, acao, 'cartela')} />
}

export default function Pagina({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo a cartela…</p>}>
      <Conteudo params={params} searchParams={searchParams} />
    </Suspense>
  )
}
