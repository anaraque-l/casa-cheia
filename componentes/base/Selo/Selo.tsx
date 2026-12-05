import type { SeloProps } from './tipos'
export function Selo({ variante = 'neutro', className = '', ...atributos }: SeloProps) { return <span {...atributos} className={`selo selo--${variante} ${className}`} /> }
