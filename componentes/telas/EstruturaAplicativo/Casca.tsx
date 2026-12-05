'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { EstruturaAplicativo } from './EstruturaAplicativo'
import { useCasa } from '@/estado/casa'

/**
 * Ponte entre o App Router e a EstruturaAplicativo.
 *
 * A estrutura continua recebendo o caminho por propriedade, de proposito: assim
 * ela se testa com um caminho explicito, sem precisar de roteador. Quem le o
 * caminho do roteador e so esta casca, que e o unico pedaco cliente do layout.
 */
export function Casca({ children }: { children: ReactNode }) {
  const caminho = usePathname()
  const { modo } = useCasa()
  // A tela de boas-vindas e a unica sem menu lateral e cabecalho: o menu
  // ofereceria os mesmos destinos que as portas, e a escolha perderia o sentido.
  if (caminho === '/') return <>{children}</>
  return <EstruturaAplicativo caminho={caminho} modo={modo}>{children}</EstruturaAplicativo>
}
