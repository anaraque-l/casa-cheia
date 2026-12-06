// A distribuição de selos de cada casa, em fixture.
//
// [INFERÊNCIA] Enquanto o banco (bloco N4) não entra, a distribuição vem daqui.
// Os números são os mesmos da `public/proposta-final.html`, que a §5 declara
// como alvo do gerador sintético: 61/38/22/15/12, 148 cartelas ativas.
//
// A tela não soma nem conta nada: quem lê esta distribuição é `lerCartela`, e
// quem propõe a troca é `trocarCartela`, as duas do motor.

import type { LinhaProtegida } from '@/lib/dados/protecao'

export type CartelaDaCasa = {
  /** Faixa com `protegido` tem menos de 5 clientes e sai como "menos de 5". */
  distribuicao: LinhaProtegida[]
  totalSelos: number
  recompensa: string
  venceEmDias: number
}

export const CARTELA_POR_CASA: Readonly<Record<string, CartelaDaCasa>> = {
  'cantina-do-bairro': {
    distribuicao: [
      { selos: 1, clientes: 61 },
      { selos: 2, clientes: 38 },
      { selos: 3, clientes: 22 },
      { selos: 4, clientes: 15 },
      { selos: 5, clientes: 12 },
    ],
    totalSelos: 6,
    recompensa: 'sobremesa',
    venceEmDias: 60,
  },
  'cafe-da-praca': {
    // Semana 1: a casa ainda não tem cartela começada. A tela diz "ainda não
    // sei" em vez de desenhar um gráfico vazio como se fosse leitura.
    distribuicao: [],
    totalSelos: 6,
    recompensa: 'sobremesa',
    venceEmDias: 60,
  },
  'bistro-da-vila': {
    // [INFERÊNCIA] A casa roda cashback há meses; a cartela existe em paralelo e
    // está mais cheia na ponta de cima, porque a base já é de quem volta.
    distribuicao: [
      { selos: 1, clientes: 44 },
      { selos: 2, clientes: 39 },
      { selos: 3, clientes: 31 },
      { selos: 4, clientes: 26 },
      { selos: 5, clientes: 19 },
    ],
    totalSelos: 6,
    recompensa: 'entrada da casa',
    venceEmDias: 90,
  },
}
