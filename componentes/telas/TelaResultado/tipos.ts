import type { DadosResultado } from '@/contratos'
import type { ModoDaLeitura } from '@/estado/casa'
import type { ItemDeclarado } from '@/logica/leitura-da-casa'

export type TelaResultadoProps = DadosResultado & {
  /** De quem e a leitura na tela. Decide o titulo e o aviso de demonstracao. */
  modo: ModoDaLeitura
  /** O eco do que a pessoa declarou. So no modo da pessoa. */
  declaracao?: ItemDeclarado[]
}
