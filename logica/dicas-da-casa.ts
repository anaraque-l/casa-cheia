// As dicas da casa: sugestões curtas que acompanham a leitura, sem virar ação.
//
// Uma dica não passa pelo agente, não tem aprovação do dono e não carrega
// número: é texto fixo do produto, escolhido por uma condição sobre o que a
// tela já sabe. Por isso mora aqui, como catálogo, e não dentro da tela.
//
// **Como crescer.** Dica nova é uma entrada em `CATALOGO`, com a categoria a
// que pertence (`CATEGORIAS_DE_DICA`) e a condição em que aparece. Categoria
// nova (cartela, retorno, salão) é uma linha em `CATEGORIAS_DE_DICA` e um campo
// a mais em `ContextoDaDica`, se a condição precisar de um dado que ainda não
// está lá. A tela só chama `dicasDaCasa` e desenha o que volta.
//
// **Geral e extra.** Dica geral vale para quem ainda não tem histórico: não
// depende de leitura nenhuma, e por isso a casa na primeira semana já a vê.
// Dica extra só aparece quando a leitura da casa a justifica, e usa a
// linguagem dela (turno com contorno verde, turno com contorno vermelho).

export const CATEGORIAS_DE_DICA = ['horarios'] as const
export type CategoriaDeDica = (typeof CATEGORIAS_DE_DICA)[number]

/** O rótulo da categoria, em palavras do dono. */
export const ROTULO_DA_CATEGORIA: Record<CategoriaDeDica, string> = {
  horarios: 'Horários',
}

export type EscopoDaDica = 'geral' | 'extra'

/** O que a tela já sabe da casa e que decide quais dicas aparecem. */
export type ContextoDaDica = {
  /** O mapa tem semanas de sobra para separar turno fraco de semana atípica. */
  mapaDecide: boolean
  turnosCheios: number
  turnosFracos: number
}

export type Dica = {
  id: string
  categoria: CategoriaDeDica
  escopo: EscopoDaDica
  titulo: string
  texto: string
}

type EntradaDoCatalogo = Dica & { quando: (contexto: ContextoDaDica) => boolean }

const CATALOGO: readonly EntradaDoCatalogo[] = [
  {
    id: 'horarios-promocao-presencial-geral',
    categoria: 'horarios',
    escopo: 'geral',
    titulo: 'Use os dias cheios para encher os dias vazios',
    texto:
      'Nos dias em que a casa enche, ofereça no salão uma promoção presencial para a pessoa voltar num dia mais calmo, como um brinde, um desconto ou um selo em dobro. Quem já está sentado à mesa é quem mais aproveita.',
    quando: (c) => !c.mapaDecide,
  },
  {
    id: 'horarios-promocao-presencial-extra',
    categoria: 'horarios',
    escopo: 'extra',
    titulo: 'Leve o movimento dos turnos cheios para os fracos',
    texto:
      'Os turnos com contorno verde já puxam a casa e não precisam de incentivo. Quem está no salão neles pode receber uma promoção presencial para voltar num turno de contorno vermelho, como um brinde, um desconto ou um selo em dobro.',
    quando: (c) => c.mapaDecide && c.turnosCheios > 0 && c.turnosFracos > 0,
  },
]

/** As dicas que valem para esta casa agora, na ordem do catálogo. */
export function dicasDaCasa(contexto: ContextoDaDica, categoria?: CategoriaDeDica): Dica[] {
  return CATALOGO.filter(
    (entrada) =>
      (categoria === undefined || entrada.categoria === categoria) && entrada.quando(contexto),
  ).map((entrada) => ({
    id: entrada.id,
    categoria: entrada.categoria,
    escopo: entrada.escopo,
    titulo: entrada.titulo,
    texto: entrada.texto,
  }))
}
