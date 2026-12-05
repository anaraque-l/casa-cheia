import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Estados de exemplo | Casa Cheia',
  description:
    'Carregamento, vazio, leitura parcial e evidência fraca, com dados sintéticos.',
}

import { Conteudo } from './conteudo'

export default function Pagina() {
  return <Conteudo />
}
