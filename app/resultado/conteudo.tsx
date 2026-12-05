'use client'

import { useState } from 'react'
import { TelaResultado } from '@/componentes/telas/TelaResultado'
import { Botao } from '@/componentes/base'
import { useCasa } from '@/estado/casa'
import { declaracaoDaCasa, montarLeituraDaCasa } from '@/logica/leitura-da-casa'
import { acoes, resultadoInicial, resultadoBasico } from '@/mocks/leituras'

/**
 * O que cada nivel mostra, e o que ele nao mostra.
 *
 * A Invariante 3 da spec de implementacao manda: com nivel `basico`, as chaves
 * `clientes_a_mais`, `margem_incremental` e `canibalizados` NAO EXISTEM em
 * `numeros`. Ausentes, nao zeradas. Mostrar zero no lugar delas faria o produto
 * afirmar o que nao mediu, que e exatamente o que ele existe para nao fazer.
 * Entao a ausencia vira texto na tela, em vez de ficar so no contrato.
 */
const niveis = {
  completo: {
    rotulo: 'Completo',
    titulo: 'Leitura completa',
    texto:
      'Você comparou turnos sorteados, ligado contra desligado. Aqui estão os clientes a mais, a parte que foi pra quem já viria e a margem que sobrou pra casa.',
  },
  basico: {
    rotulo: 'Básico',
    titulo: 'Leitura básica',
    texto:
      'Só os convites estão registrados. Clientes a mais, canibalização e margem não aparecem aqui, e isso não é zero: é número que o produto ainda não mediu.',
  },
} as const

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

  // Sem perfil: a casa de demonstracao. O seletor de nivel existe so aqui,
  // porque e o que troca entre as duas leituras prontas do exemplo.
  const nivel = basico ? niveis.basico : niveis.completo
  return (
    <TelaResultado
      {...(basico ? resultadoBasico : resultadoInicial)}
      modo="demonstracao"
      seletorDeNivel={
        <div className="niveis nao-imprimir">
          <span className="sobretitulo" id="niveis-rotulo">
            Nível da leitura
          </span>
          <div className="alternador" role="group" aria-labelledby="niveis-rotulo">
            <Botao
              variante="texto"
              aria-pressed={!basico}
              aria-controls="niveis-explicacao"
              onClick={() => setBasico(false)}
            >
              {niveis.completo.rotulo}
            </Botao>
            <Botao
              variante="texto"
              aria-pressed={basico}
              aria-controls="niveis-explicacao"
              onClick={() => setBasico(true)}
            >
              {niveis.basico.rotulo}
            </Botao>
          </div>
          <div className="niveis-explicacao" id="niveis-explicacao" aria-live="polite">
            <strong>{nivel.titulo}</strong>
            <p>{nivel.texto}</p>
          </div>
        </div>
      }
    />
  )
}
