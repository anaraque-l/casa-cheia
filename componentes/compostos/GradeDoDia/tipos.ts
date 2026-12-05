import type { DiaContagem } from '@/contratos'
export type GradeDoDiaProps = { dias: DiaContagem[]; aoMudar: (dias: DiaContagem[]) => void }
