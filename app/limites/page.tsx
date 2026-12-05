import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'O que este produto não sabe | Casa Cheia',
  description:
    'As oito limitações da leitura do Casa Cheia, da evidência ao uso de dados sintéticos.',
}

import { Conteudo } from './conteudo'

export default function Pagina() {
  return <Conteudo />
}
