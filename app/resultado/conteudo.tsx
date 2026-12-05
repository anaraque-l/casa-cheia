'use client'

import { useState } from 'react'
import { TelaResultado } from '@/componentes/telas/TelaResultado'
import { Botao } from '@/componentes/base'
import { useCasa } from '@/estado/casa'
import { declaracaoDaCasa, montarLeituraDaCasa } from '@/logica/leitura-da-casa'
import { acoes, resultadoInicial, resultadoBasico } from '@/mocks/leituras'

export function Conteudo() {
  const casa = useCasa()
  const [basico, setBasico] = useState(false)

  // Perfil confirmado: a leitura e dela, montada do que ela declarou.
  if (casa.modo === 'pessoa') {
    return (
      <TelaResultado
        {...montarLeituraDaCasa(casa.perfil, casa.dias, acoes)}
        modo="pessoa"
        declaracao={declaracaoDaCasa(casa.perfil, casa.dias)}
      />
    )
  }

  // Sem perfil: a casa de demonstracao. O alternador existe so aqui, porque e o
  // que troca entre as duas leituras prontas do exemplo.
  return (
    <>
      <div className="linha-entre nao-imprimir">
        <span className="sobretitulo">Benefício no salão</span>
        <div className="alternador" aria-label="Nível da leitura">
          <Botao variante="texto" aria-pressed={!basico} onClick={() => setBasico(false)}>
            Completo
          </Botao>
          <Botao variante="texto" aria-pressed={basico} onClick={() => setBasico(true)}>
            Básico
          </Botao>
        </div>
      </div>
      <TelaResultado {...(basico ? resultadoBasico : resultadoInicial)} modo="demonstracao" />
    </>
  )
}
