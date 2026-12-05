import type { Metadata } from 'next'
import { TelaBoasVindas } from '@/componentes/telas/TelaBoasVindas'

export const metadata: Metadata = {
  title: 'Casa Cheia | Quanta gente nova o Comer Fora trouxe pro seu salão',
  description:
    'Não quantos apareceram: quantos não viriam sem o benefício, com o nível de evidência ao lado de cada número. Case com dados sintéticos.',
}

export default function Pagina() {
  return <TelaBoasVindas />
}
