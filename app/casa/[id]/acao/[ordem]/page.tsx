import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { SaibaMais } from '@/componentes/oportunidade/SaibaMais'
import { oportunidadeDaAcao } from '@/lib/agente/oportunidade'
import { fichasDoCartao } from '@/logica/fichas-do-cartao'
import { acaoDoCartao, cartaoPorOrdem } from '@/logica/oportunidade-do-cartao'
import { semanaDaCasa } from '@/lib/db/fonte'
import { CASAS_DE_EXEMPLO, casaPorId } from '@/mocks/casas'

type Params = Promise<{ id: string; ordem: string }>

/**
 * O "saiba mais" de cada ação da semana. A casca sai no build para os pares
 * conhecidos da fixture; o cartão em si vem do banco a cada pedido
 * (`semanaDaCasa`), e ordem que a semana não tem é 404.
 *
 * O `<Suspense>` em volta de quem lê `params` é exigência do `cacheComponents`,
 * pelo mesmo motivo de `app/casa/[id]/page.tsx`.
 */
export function generateStaticParams() {
  return CASAS_DE_EXEMPLO.flatMap((casa) =>
    casa.cartoes.map((cartao) => ({ id: casa.id, ordem: String(cartao.ordem) })),
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  // O título não lê o banco: o nome da casa basta, e a etiqueta do cartão
  // pode mudar de uma semana para outra.
  const { id } = await params
  const casa = casaPorId(id)
  return {
    title: casa ? `Entender esta ação | ${casa.nome}` : 'Entender esta ação | Casa Cheia',
  }
}

async function Conteudo({ params }: { params: Params }) {
  const { id, ordem } = await params
  const casa = await semanaDaCasa(id)
  const cartao = casa ? cartaoPorOrdem(casa, ordem) : undefined
  if (!casa || !cartao) notFound()

  const oportunidade = oportunidadeDaAcao(acaoDoCartao(cartao, casa.numeros))
  const piorCaso = cartao.chavePiorCaso ? casa.numeros[cartao.chavePiorCaso] : undefined

  return (
    <div className="cc-tela">
      <CabecaDaCasa casaId={casa.id} onde={`${casa.nome} · ${casa.semanaRotulo}`} ativa="semana" />
      <SaibaMais
        casaId={casa.id}
        cartao={cartao}
        oportunidade={oportunidade}
        fichas={fichasDoCartao(cartao.frente, cartao.fichasCitadas)}
        piorCaso={piorCaso}
      />
      <RodapeDoCase />
    </div>
  )
}

export default function Pagina({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className="cc-envelope cc-corpo">Abrindo a ação…</p>}>
      <Conteudo params={params} />
    </Suspense>
  )
}
