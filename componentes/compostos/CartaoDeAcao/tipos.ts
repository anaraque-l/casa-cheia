import type { ReactNode } from 'react'
import type { CartaoAcao, SaidaLeitura } from '@/contratos'
export type CartaoDeAcaoProps = { acao: CartaoAcao; leitura: SaidaLeitura; children: ReactNode }
