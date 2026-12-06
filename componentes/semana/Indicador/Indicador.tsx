import type { NumeroNomeado } from '../../../lib/motor/tipos'

/** Só o que a tela mostra de um número nomeado. */
type NumeroNaTela = Pick<NumeroNomeado, 'formatado' | 'rotulo'>

export type IndicadorProps = {
  numero: NumeroNaTela
  /** Outro número para comparar, mostrado menor ao lado: "6 contra 44". */
  contra?: NumeroNaTela
  /** O que o número quer dizer, em uma frase. */
  leitura?: string
  alerta?: boolean
}

/**
 * Um número grande com a leitura dele em uma frase: o formato das peças do
 * iFood, "39% dos pedidos" e uma linha embaixo. Poucos por tela.
 *
 * O alerta não depende só de cor: a etiqueta "Ponto de atenção" diz o mesmo
 * em texto. O número é sempre o `formatado` do motor.
 */
export function Indicador({ numero, contra, leitura, alerta = false }: IndicadorProps) {
  return (
    <div className={alerta ? 'cc-indicador cc-indicador--alerta' : 'cc-indicador'}>
      {alerta ? <span className="cc-indicador-aviso">Ponto de atenção</span> : null}
      <p className="cc-indicador-numero">
        {numero.formatado}
        {contra ? <span className="cc-indicador-contra"> contra {contra.formatado}</span> : null}
      </p>
      <p className="cc-indicador-rotulo">
        {numero.rotulo}
        {contra ? ` · contra ${contra.rotulo}` : null}
      </p>
      {leitura ? <p className="cc-indicador-leitura">{leitura}</p> : null}
    </div>
  )
}
