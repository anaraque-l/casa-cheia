import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Casca } from '@/componentes/telas/EstruturaAplicativo/Casca'
import { ProvedorDaCasa } from '@/estado/casa'
import './globals.css'

/**
 * Inter e substituicao declarada: a familia do iFood e proprietaria e nao esta
 * disponivel. Mesma classificacao, mesma altura-x alta e com algarismo tabular,
 * que a grade de turnos exige. Uma familia so, hierarquia por tamanho e peso.
 * Ver design-system-casa-cheia.md secao 5.
 */
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--cc-fonte-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Casa Cheia',
  description:
    'Quanta gente nova o Comer Fora trouxe para o seu salao, em reais, com o nivel de evidencia ao lado de cada numero. Case com dados sinteticos.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>
        <ProvedorDaCasa>
          <Casca>{children}</Casca>
        </ProvedorDaCasa>
      </body>
    </html>
  )
}
