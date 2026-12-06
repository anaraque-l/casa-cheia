// As ações já terminadas de cada casa, em fixture.
//
// [INFERÊNCIA] Enquanto o banco (bloco N4) não é a fonte da tela, os agregados
// dos dois grupos vêm daqui. A fixture guarda **só o que entra no motor** —
// elegíveis e visitas de cada grupo, resgates, margem por visita e custo por
// resgate. Nenhum resultado está escrito aqui: quem estima é `estimarF`, quem
// julga é `veredito` e quem converte em reais é `valorFinal`.
//
// O sorteio de quem fica de fora roda dentro do Comer Fora, e o dono nunca vê
// quem ficou. Aqui só chegam contagens somadas, nunca cliente.

import type { EntradaBeneficio } from '@/lib/motor/beneficio'
import type { EntradaControle } from '@/lib/motor/controle'

/** A escada de evidência da §7.3, da mais forte para a mais fraca. */
export type ForcaDaProva = 'forte' | 'media' | 'fraca'

export const COMO_FOI_MEDIDO: Readonly<Record<ForcaDaProva, string>> = {
  forte: 'Sorteio de clientes ou de turnos: quem recebeu e quem não recebeu saíram do mesmo bolo.',
  media: 'Antes e depois, com uma casa parecida de comparação. Pega tendência, não prova causa.',
  fraca: 'Só antes e depois nesta casa. Qualquer coisa da semana pode explicar a diferença.',
}

export type AcaoMedida = {
  id: string
  titulo: string
  /** "cupom de terça e quarta", "cashback de 10%". Texto, nunca número solto. */
  oQueEra: string
  forca: ForcaDaProva
  /** Como o sorteio foi feito, em uma linha de dono. */
  comoSorteou: string
  controle: EntradaControle
  /**
   * O benefício como ele foi configurado. É daqui que saem o custo por resgate
   * e o ganho por visita — pela mesma `contaDoBeneficio` do editor, para a
   * tela de resultados e a de benefício não discordarem uma da outra.
   */
  beneficio: EntradaBeneficio
}

export const ACOES_POR_CASA: Readonly<Record<string, AcaoMedida[]>> = {
  'bistro-da-vila': [
    {
      id: 'cashback-10',
      titulo: 'Cashback de 10% na volta',
      oQueEra: 'cashback de 10% para quem voltasse em até 30 dias',
      forca: 'forte',
      comoSorteou:
        'O Comer Fora sorteou quem recebia o aviso do cashback. Os dois grupos saíram da mesma lista de elegíveis, na mesma semana.',
      controle: {
        elegiveisTratados: 1100,
        visitasTratados: 495,
        elegiveisControle: 380,
        visitasControle: 125,
        resgates: 240,
        semanasAcumuladas: 9,
      },
      beneficio: {
        tipo: 'cashback',
        valor: 10,
        minimoPedido: null,
        ticket: { valor: 70, unidade: 'pessoa' },
        margem: 0.3,
        tetoSemana: 40,
        cenarioF: 0.5,
      },
    },
    {
      id: 'display-terca',
      titulo: 'Display de mesa na terça',
      oQueEra: 'peça de mesa com o benefício da semana',
      forca: 'forte',
      comoSorteou:
        'O sorteio foi de turnos, não de clientes: metade das terças com display, metade sem. São poucas terças até agora.',
      controle: {
        elegiveisTratados: 96,
        visitasTratados: 41,
        elegiveisControle: 22,
        visitasControle: 8,
        resgates: 19,
        semanasAcumuladas: 4,
      },
      beneficio: {
        tipo: 'cortesia',
        valor: 2,
        custoItem: 2,
        minimoPedido: null,
        ticket: { valor: 70, unidade: 'pessoa' },
        margem: 0.3,
        tetoSemana: 20,
        cenarioF: 0.5,
      },
    },
  ],
  'cantina-do-bairro': [
    {
      id: 'cupom-ter-qua',
      titulo: 'Cupom de terça e quarta no jantar',
      oQueEra: 'cupom com pedido mínimo, só terça e quarta no jantar',
      forca: 'forte',
      comoSorteou:
        'O Comer Fora sorteou quem recebia o cupom entre os elegíveis. O grupo de fora ainda é pequeno: a casa tem poucas semanas.',
      controle: {
        elegiveisTratados: 140,
        visitasTratados: 44,
        elegiveisControle: 26,
        visitasControle: 7,
        resgates: 23,
        semanasAcumuladas: 3,
      },
      beneficio: {
        tipo: 'cupom',
        valor: 15,
        minimoPedido: 60,
        ticket: { valor: 70, unidade: 'pessoa' },
        margem: 0.3,
        tetoSemana: 30,
        cenarioF: 0.5,
      },
    },
  ],
  // Primeira semana: nenhuma ação terminou, então não há o que medir.
  'cafe-da-praca': [],
}
