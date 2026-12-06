import type { ReactNode } from 'react'

export type MolduraProps = {
  children: ReactNode
  /** Id do título do cartão, para `aria-labelledby`. */
  rotuladoPor?: string
  className?: string
}

/**
 * A moldura tracejada deslocada da proposta, com o cartão branco por cima.
 *
 * A moldura é decoração pura: ela não é anunciada, e o cartão de dentro é que
 * carrega a semântica (`section` com `aria-labelledby`).
 */
export function Moldura({ children, rotuladoPor, className = '' }: MolduraProps) {
  return (
    <div className={`cc-moldura ${className}`.trim()}>
      <section className="cc-cartao" aria-labelledby={rotuladoPor}>
        {children}
      </section>
    </div>
  )
}
