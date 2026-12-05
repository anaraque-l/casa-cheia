import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Perfil do restaurante | Casa Cheia',
  description:
    'Turnos, ocupação e unidade de contagem da sua casa, em um cadastro feito uma vez.',
}

import { Conteudo } from './conteudo'

export default function Pagina() {
  return <Conteudo />
}
