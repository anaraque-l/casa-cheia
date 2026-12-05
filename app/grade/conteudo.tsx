'use client'

import { useState } from 'react'
import { TelaGrade } from '@/componentes/telas/TelaGrade'
import { diasIniciais, perfilInicial } from '@/mocks/perfil'
import { apresentacoes } from '@/mocks/leituras'

export function Conteudo() {
  const [dias, setDias] = useState(diasIniciais)
  const [confirmado, setConfirmado] = useState(false)
  return (
    <TelaGrade
      dias={dias}
      aoMudar={valor => {
        setDias(valor)
        setConfirmado(false)
      }}
      aoConfirmar={() => setConfirmado(true)}
      unidadePadrao={perfilInicial.unidade}
      lacuna={apresentacoes.parcial.lacuna}
      confirmado={confirmado}
    />
  )
}
