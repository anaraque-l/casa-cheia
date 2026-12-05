import type { CampoProps } from './tipos'
export function Campo({ className = '', ...atributos }: CampoProps) { return <input {...atributos} className={`campo ${className}`} /> }
