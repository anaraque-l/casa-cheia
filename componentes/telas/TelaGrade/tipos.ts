import type { DiaContagem, Unidade } from '@/contratos'
import type { ModoDaLeitura } from '@/estado/casa'

export type TelaGradeProps = {
  dias: DiaContagem[]
  aoMudar: (dias: DiaContagem[]) => void
  aoConfirmar: (dias: DiaContagem[]) => void
  unidadePadrao: Unidade
  lacuna: string
  confirmado: boolean
  /** De quem e a unidade de contagem que a tela usa. */
  modo: ModoDaLeitura
}
