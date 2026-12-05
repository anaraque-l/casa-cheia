import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Material de salão | Casa Cheia',
  description:
    'Display de mesa, frase do garçom e prévia da cartela para o salão. Material demonstrativo.',
}

import { Conteudo } from './conteudo'

export default function Pagina() {
  return <Conteudo />
}
