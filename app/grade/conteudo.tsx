'use client'

import { useState } from 'react'
import { TelaGrade } from '@/componentes/telas/TelaGrade'
import { useCasa } from '@/estado/casa'
import { apresentacoes } from '@/mocks/leituras'

export function Conteudo() {
  const casa = useCasa()
  const [confirmado, setConfirmado] = useState(false)
  return (
    <TelaGrade
      dias={casa.dias}
      aoMudar={dias => {
        casa.definirDias(dias)
        setConfirmado(false)
      }}
      aoConfirmar={() => setConfirmado(true)}
      unidadePadrao={casa.perfil.unidade}
      lacuna={
        casa.modo === 'pessoa'
          ? 'Os dias que você colar aqui entram na sua leitura.'
          : apresentacoes.parcial.lacuna
      }
      confirmado={confirmado}
      modo={casa.modo}
    />
  )
}
