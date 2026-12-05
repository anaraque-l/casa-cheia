import type { BotaoProps } from './tipos'
export function Botao({ variante = 'primario', carregando = false, children, disabled, className = '', ...atributos }: BotaoProps) { return <button {...atributos} disabled={disabled || carregando} aria-busy={carregando} className={`botao botao--${variante} ${className}`}>{children}</button> }
