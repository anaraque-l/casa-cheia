import type { ReactNode } from 'react'

export type Passo = { destaque: string; resto: string }

/**
 * Os passos numerados da tela 1.
 *
 * A numeração é do `<ol>`, e o número grande em `aria-hidden`: senão o leitor
 * de tela anuncia "1, 1 permita a leitura".
 */
export function Passos({ passos }: { passos: readonly Passo[] }): ReactNode {
  return (
    <ol className="cc-passos">
      {passos.map((passo, i) => (
        <li key={passo.destaque}>
          <span className="cc-n" aria-hidden="true">
            {i + 1}
          </span>
          <p>
            <b>{passo.destaque}</b> {passo.resto}
          </p>
        </li>
      ))}
    </ol>
  )
}
