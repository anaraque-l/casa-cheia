import { FlaskConical } from 'lucide-react'
import type { RodapeDadosSinteticosProps } from './tipos'
export function RodapeDadosSinteticos({ compacto = false }: RodapeDadosSinteticosProps) { return <p className={`rodape-sinteticos ${compacto ? 'rodape-sinteticos--compacto' : ''}`}><FlaskConical aria-hidden="true" /><span>Dados sintéticos. Este é um case técnico: nenhum restaurante, cliente ou resultado é real.</span></p> }
