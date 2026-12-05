import type { RotuloProps } from './tipos'
export function Rotulo({ className = '', ...atributos }: RotuloProps) { return <label {...atributos} className={`rotulo ${className}`} /> }
