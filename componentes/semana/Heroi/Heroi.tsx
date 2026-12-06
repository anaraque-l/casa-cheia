import type { ReactNode } from 'react'

export type HeroiProps = {
  titulo: string
  /** Uma frase. O herói não carrega número: número vem do motor, e aqui não há motor. */
  chamada: string
  acoes?: ReactNode
}

/**
 * O herói em gradiente da `proposta-final.html` (tela 1).
 *
 * Os três bilhetes são decoração e saem do fluxo de leitura com
 * `aria-hidden`: quem usa leitor de tela não ganha nada ouvindo "bilhete".
 * No celular eles somem por CSS, porque roubariam a largura do título.
 */
export function Heroi({ titulo, chamada, acoes }: HeroiProps) {
  return (
    <div className="cc-heroi">
      <span className="cc-bilhete" aria-hidden="true" />
      <span className="cc-bilhete cc-bilhete--b2" aria-hidden="true" />
      <span className="cc-bilhete cc-bilhete--b3" aria-hidden="true" />
      <h1>{titulo}</h1>
      <p>{chamada}</p>
      {acoes ? <div className="cc-heroi-acoes">{acoes}</div> : null}
    </div>
  )
}
