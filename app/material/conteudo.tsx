'use client'

import { TelaMaterial } from '@/componentes/telas/TelaMaterial'
import { materialInicial } from '@/mocks/perfil'

export function Conteudo() {
  return <TelaMaterial material={materialInicial} />
}
