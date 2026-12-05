import type { ReactNode } from 'react'
import type { ModoDaLeitura } from '@/estado/casa'
export type EstruturaAplicativoProps = {
  children: ReactNode
  caminho: string
  /** De quem sao os dados em tela. O rotulo do cabecalho mente se ficar fixo em
   *  "dados de exemplo" depois que a pessoa declara a casa dela. */
  modo: ModoDaLeitura
}
