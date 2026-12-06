import type { Metadata } from 'next'
import { TelaEntrada } from '@/componentes/telas/TelaEntrada'
import { casasDaEntrada, minhaCasaNaEntrada } from '@/lib/db/fonte'

export const metadata: Metadata = {
  title: 'Casa Cheia | Toda segunda, três ações pra encher o salão',
  description:
    'A IA lê o seu Comer Fora, acha onde a casa perde gente e prepara a ação. Você aprova, ajusta ou recusa. Case com dados sintéticos.',
}

export default function Pagina() {
  // As promessas descem sem await: o resto da entrada sai no prerender, e só
  // os cartões das casas esperam o banco e o cookie, dentro do Suspense da
  // própria tela.
  return <TelaEntrada casas={casasDaEntrada()} minhaCasa={minhaCasaNaEntrada()} />
}
