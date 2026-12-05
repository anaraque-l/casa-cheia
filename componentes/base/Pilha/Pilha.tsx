import type { PilhaProps } from './tipos'
export function Pilha({ direcao = 'vertical', className = '', ...atributos }: PilhaProps) { return <div {...atributos} className={`pilha pilha--${direcao} ${className}`} /> }
