'use client'

import { useState } from 'react'
import { TelaPerfil } from '@/componentes/telas/TelaPerfil'
import { perfilInicial } from '@/mocks/perfil'

export function Conteudo() {
  const [perfil, setPerfil] = useState(perfilInicial)
  const [confirmado, setConfirmado] = useState(false)
  return (
    <TelaPerfil
      perfil={perfil}
      aoMudar={valor => {
        setPerfil(valor)
        setConfirmado(false)
      }}
      aoConfirmar={() => setConfirmado(true)}
      confirmado={confirmado}
    />
  )
}
