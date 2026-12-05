'use client'

import { useState } from 'react'
import { TelaResultado } from '@/componentes/telas/TelaResultado'
import { Botao } from '@/componentes/base'
import { resultadoInicial, resultadoBasico } from '@/mocks/leituras'

export function Conteudo() {
  const [basico, setBasico] = useState(false)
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
      <TelaResultado {...(basico ? resultadoBasico : resultadoInicial)} />
    </>
  )
}
