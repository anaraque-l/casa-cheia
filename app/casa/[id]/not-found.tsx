import type { Metadata } from 'next'
import { TelaNaoEncontrada } from '@/componentes/telas/TelaNaoEncontrada'

export const metadata: Metadata = { title: 'Casa não encontrada | Casa Cheia' }

/** A casa apagada ou vencida: `notFound()` da rota da casa cai aqui. */
export default function CasaNaoEncontrada() {
  return <TelaNaoEncontrada daCasa />
}
