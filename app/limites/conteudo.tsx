'use client'

import { TelaLimites } from '@/componentes/telas/TelaLimites'
import { limites } from '@/mocks/limites'

export function Conteudo() {
  return <TelaLimites limites={limites} />
}
