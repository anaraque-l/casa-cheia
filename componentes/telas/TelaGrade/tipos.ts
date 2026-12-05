import type { DiaContagem, Unidade } from '@/contratos'
export type TelaGradeProps = { dias: DiaContagem[]; aoMudar: (dias: DiaContagem[]) => void; aoConfirmar: (dias: DiaContagem[]) => void; unidadePadrao: Unidade; lacuna: string; confirmado: boolean }
