import type { CartaoProps } from './tipos'
export function Cartao({ variante = 'padrao', className = '', ...atributos }: CartaoProps) { return <section {...atributos} className={`cartao cartao--${variante} ${className}`} /> }
