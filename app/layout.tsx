import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

/**
 * Inter e substituicao declarada: a familia do iFood e proprietaria e nao esta
 * disponivel. Mesma classificacao, mesma altura-x alta e com algarismo tabular,
 * que a grade de turnos exige. Uma familia so, hierarquia por tamanho e peso.
 * Ver docs/produto/design-system-casa-cheia.md secao 5.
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

/**
 * O layout nao tem mais casca nem provedor de estado global.
 *
 * Ate o bloco N6 existiam duas navegacoes no mesmo aplicativo: o menu lateral
 * das telas antigas e o cabecalho com abas das telas da semana. Com as telas
 * antigas fora, sobra uma so — cada tela da semana traz o proprio cabecalho —,
 * e o estado da casa vive na rota que precisa dele, nao no documento inteiro.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
