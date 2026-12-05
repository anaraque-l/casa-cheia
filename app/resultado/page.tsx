import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Resultado do salão | Casa Cheia',
  description:
    'Uma leitura honesta de clientes a mais, custos e margem do benefício. Case com dados sintéticos.',
}

import { Conteudo } from './conteudo'

export default function Pagina() {
  return <Conteudo />
}
