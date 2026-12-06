import type { Metadata } from 'next'
import { TelaEntrada } from '@/componentes/telas/TelaEntrada'

export const metadata: Metadata = {
  title: 'Casa Cheia | Toda segunda, três ações pra encher o salão',
  description:
    'A IA lê o seu Comer Fora, acha onde a casa perde gente e prepara a ação. Você aprova, ajusta ou recusa. Case com dados sintéticos.',
}

export default function Pagina() {
  return <TelaEntrada />
}
