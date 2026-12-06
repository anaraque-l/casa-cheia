import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { acaoDoAjuste } from '@/logica/acao-do-ajuste'
import { TelaDoBeneficio } from '@/componentes/telas/TelaDoBeneficio'
import { beneficioDaCasa } from '@/lib/db/fonte'
import { CASAS_DE_EXEMPLO } from '@/mocks/casas'

export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.map((casa) => ({ id: casa.id }))
}

export const metadata: Metadata = {
  title: 'Editor de benefício | Casa Cheia',
}

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function Conteudo({ params, searchParams }: Props) {
  const { id } = await params
  const { acao } = await searchParams
  const dados = await beneficioDaCasa(id)
  if (!dados) notFound()
  return (
    <TelaDoBeneficio
      casa={dados.casa}
      inicio={dados.inicio}
      acao={acaoDoAjuste(dados.casa, acao, 'beneficio')}
    />
  )
}

export default function Pagina({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo o editor…</p>}>
      <Conteudo params={params} searchParams={searchParams} />
    </Suspense>
  )
}
