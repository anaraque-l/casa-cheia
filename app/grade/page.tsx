import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Grade do dia | Casa Cheia',
  description:
    'Informe o movimento do salão ou cole suas contagens e confira cada linha antes de confirmar.',
}

import { Conteudo } from './conteudo'

export default function Pagina() {
  return <Conteudo />
}
