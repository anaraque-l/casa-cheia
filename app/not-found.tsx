import type { Metadata } from 'next'
import { TelaNaoEncontrada } from '@/componentes/telas/TelaNaoEncontrada'

export const metadata: Metadata = { title: 'Página não encontrada | Casa Cheia' }

export default function NaoEncontrada() {
  return <TelaNaoEncontrada />
}
