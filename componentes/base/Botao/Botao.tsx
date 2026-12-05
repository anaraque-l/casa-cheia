import type { BotaoProps } from './tipos'
// `type` tem padrao 'button'. Sem isso, um <button> dentro de <form> e submit por
// padrao do HTML, e cada clique no seletor de turnos do perfil enviava o
// formulario. O botao que de fato envia declara type="submit".
export function Botao({ variante = 'primario', carregando = false, type = 'button', children, disabled, className = '', ...atributos }: BotaoProps) { return <button {...atributos} type={type} disabled={disabled || carregando} aria-busy={carregando} className={`botao botao--${variante} ${className}`}>{children}</button> }
