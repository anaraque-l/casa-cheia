'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { EstruturaAplicativo } from './EstruturaAplicativo'

/**
 * Ponte entre o App Router e a EstruturaAplicativo.
 *
 * A estrutura continua recebendo o caminho por propriedade, de proposito: assim
 * ela se testa com um caminho explicito, sem precisar de roteador. Quem le o
 * caminho do roteador e so esta casca, que e o unico pedaco cliente do layout.
 */
export function Casca({ children }: { children: ReactNode }) {
  return <EstruturaAplicativo caminho={usePathname()}>{children}</EstruturaAplicativo>
}
