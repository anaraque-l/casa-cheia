'use client'

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { DiaContagem, PerfilRestaurante } from '@/contratos'
import { diasIniciais, perfilInicial } from '@/mocks/perfil'

/**
 * A memoria da casa de quem esta usando o produto.
 *
 * Por que contexto e nao banco: nao ha cadastro, conta nem login neste case. A
 * decisao e da dona do produto. O que a pessoa declara vale enquanto a aba
 * estiver aberta, e as telas ja prometem isso em texto ("Nesta demonstracao, os
 * dados ficam apenas enquanto esta pagina esta aberta", na grade). Guardar em
 * sessionStorage sobreviveria ao F5, mas quebraria essa promessa e abriria um
 * quadro de hidratacao em que a tela mostra o modo errado no primeiro quadro.
 *
 * O que este estado decide, alem de carregar o perfil de uma rota para a outra:
 * o MODO da leitura. Sem perfil confirmado, o que o produto mostra e a casa de
 * demonstracao, e a tela tem que dizer isso. Ver TelaResultado.
 */
export type ModoDaLeitura = 'pessoa' | 'demonstracao'

type Casa = {
  perfil: PerfilRestaurante
  dias: DiaContagem[]
  /** Uma vez confirmado, segue confirmado: editar um campo nao devolve a pessoa
   *  para a casa de demonstracao, so atualiza a leitura dela. */
  perfilConfirmado: boolean
  modo: ModoDaLeitura
  definirPerfil: (perfil: PerfilRestaurante) => void
  confirmarPerfil: () => void
  definirDias: (dias: DiaContagem[]) => void
}

const ContextoDaCasa = createContext<Casa | null>(null)

export function ProvedorDaCasa({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState<PerfilRestaurante>(perfilInicial)
  const [dias, setDias] = useState<DiaContagem[]>(diasIniciais)
  const [perfilConfirmado, setPerfilConfirmado] = useState(false)

  const valor = useMemo<Casa>(
    () => ({
      perfil,
      dias,
      perfilConfirmado,
      modo: perfilConfirmado ? 'pessoa' : 'demonstracao',
      definirPerfil: setPerfil,
      confirmarPerfil: () => setPerfilConfirmado(true),
      definirDias: setDias,
    }),
    [perfil, dias, perfilConfirmado],
  )

  return <ContextoDaCasa.Provider value={valor}>{children}</ContextoDaCasa.Provider>
}

export function useCasa(): Casa {
  const casa = useContext(ContextoDaCasa)
  if (!casa) throw new Error('useCasa precisa estar dentro de ProvedorDaCasa.')
  return casa
}
