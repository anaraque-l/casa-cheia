import type { TabelaProps } from './tipos'
export function Tabela({ className = '', ...atributos }: TabelaProps) { return <div className='tabela-rolagem'><table {...atributos} className={`tabela ${className}`} /></div> }
