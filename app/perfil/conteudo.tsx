'use client'

import { useRouter } from 'next/navigation'
import { TelaPerfil } from '@/componentes/telas/TelaPerfil'
import { useCasa } from '@/estado/casa'

export function Conteudo() {
  const casa = useCasa()
  const router = useRouter()
  return (
    <TelaPerfil
      perfil={casa.perfil}
      aoMudar={casa.definirPerfil}
      // Confirmar o perfil troca o modo da leitura e leva a pessoa ate ela. Sem
      // esse passo o caminho principal terminava aqui, sem saida.
      aoConfirmar={() => {
        casa.confirmarPerfil()
        router.push('/resultado')
      }}
      confirmado={casa.perfilConfirmado}
    />
  )
}
