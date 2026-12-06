import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { TelaConectar } from '@/componentes/telas/TelaConectar'
import { clienteNeon } from '@/lib/db/cliente'
import { lerCasaConectada, type CasaConectada } from '@/lib/db/casa-conectada'
import { COOKIE_DA_CASA_CONECTADA } from '@/lib/db/cookie-da-casa'

export const metadata: Metadata = {
  title: 'Casa Cheia | Conectar minha casa',
}

async function minhaCasa(): Promise<CasaConectada | null> {
  const id = (await cookies()).get(COOKIE_DA_CASA_CONECTADA)?.value
  if (!id || !process.env.DATABASE_URL) return null
  return lerCasaConectada(clienteNeon(), id)
}

export default function Pagina() {
  // A promessa desce sem await: a moldura sai no prerender e só o cartão da
  // casa espera o cookie e o banco, dentro do Suspense da tela.
  return <TelaConectar casa={minhaCasa()} />
}
