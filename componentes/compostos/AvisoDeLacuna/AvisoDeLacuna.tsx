import { CalendarDays } from 'lucide-react'
import type { AvisoDeLacunaProps } from './tipos'
export function AvisoDeLacuna({ texto }: AvisoDeLacunaProps) { return <p className="aviso-lacuna" aria-live="polite"><CalendarDays aria-hidden="true" />{texto}</p> }
