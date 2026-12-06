/**
 * §6.2 — fichas de evidência, e não busca vetorial.
 *
 * A base tem cerca de 15 fichas. Uma regra escolhe as fichas da frente melhor
 * que a similaridade de vetores, e deixa prova de que escolheu: `fichasPara`
 * é determinística e o validador confere contra exatamente o que foi enviado.
 *
 * Três regras que este arquivo guarda, e que nenhum outro lugar guarda:
 *
 * 1. **Nenhuma ficha é escrita sem fonte**, e nenhuma sem `limite` — o limite é
 *    o que a ficha NÃO permite afirmar, e é ele que impede extrapolar.
 * 2. **Número só como o estudo diz.** Onde o número não foi conferido,
 *    `numero` é `null` e a ficha serve só para direção.
 * 3. **Premissa do case é marcada como premissa**, nunca como fato de mercado.
 *
 * O agente não busca na web (§6.2, "sem pesquisa ao vivo"): a página muda, não
 * tem limite declarado, e o validador não teria contra o que conferir.
 *
 * A memória da casa — o que ela decidiu nas semanas anteriores — é consulta ao
 * banco, não ficha.
 */

import type { Frente } from '../motor/semana'

export class ErroFicha extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroFicha'
  }
}

export type Ficha = {
  /** Id estável, citado pela resposta do agente. Ex.: 'F-CART-01'. */
  id: string
  /** Frentes que esta ficha pode sustentar. */
  frente: Frente[]
  /**
   * Ficha de conduta, que vale para qualquer cartão (as `F-HUM-*`).
   *
   * Ela **não sustenta afirmação sobre uma frente**. Dizer "quem decide é
   * você" é verdade em todo cartão e não é evidência de que mexer na cartela
   * ajuda. Sem esta marca, uma resposta citaria só a ficha de conduta e
   * passaria pelo validador sem nenhuma evidência do assunto — foi o que a
   * bateria adversária do E3 encontrou.
   */
  transversal: boolean
  /** Uma frase. O que a ficha afirma, e nada além disso. */
  afirmacao: string
  /** O número como o estudo diz, sem extrapolar. `null` quando não há número conferido. */
  numero: string | null
  /** Referência completa ou URL. Nunca vazia. */
  fonte: string
  /** O que esta ficha NÃO permite afirmar. Nunca vazio. */
  limite: string
  /** Data de revisão, AAAA-MM-DD. */
  revisarEm: string
}

const TODAS: Frente[] = ['cartela', 'horario_vazio', 'salao', 'retorno']

const REVISAR = '2027-06-05'

/**
 * As fichas do MVP, na ordem da §6.2.
 *
 * As `F-HUM-*` valem para toda frente porque a regra de humano no circuito não
 * depende do assunto: é ela que sustenta a frase "quem decide é você" em
 * qualquer cartão.
 */
export const FICHAS: readonly Ficha[] = Object.freeze([
  {
    id: 'F-CART-01',
    frente: ['cartela'],
    transversal: false,
    afirmacao:
      'Quem está perto de completar a cartela acelera: o intervalo entre as compras encurta conforme o prêmio se aproxima.',
    numero: null,
    fonte:
      'Kivetz, R.; Urminsky, O.; Zheng, Y. (2006). The Goal-Gradient Hypothesis Resurrected. Journal of Marketing Research, 43(1), 39–58.',
    limite:
      'Não permite prever quanto a receita sobe, nem afirmar que vale para esta casa: o estudo mede intervalo entre compras, não faturamento.',
    revisarEm: REVISAR
  },
  {
    id: 'F-CART-02',
    frente: ['cartela'],
    transversal: false,
    afirmacao:
      'Progresso dado de presente no começo da cartela aumenta a chance de a pessoa seguir até o fim.',
    numero: null,
    fonte:
      'Kivetz, R.; Urminsky, O.; Zheng, Y. (2006). The Goal-Gradient Hypothesis Resurrected. Journal of Marketing Research, 43(1), 39–58.',
    limite:
      'Não permite afirmar qual tamanho de presente funciona, nem que o efeito sobrevive a uma cartela longa demais.',
    revisarEm: REVISAR
  },
  {
    id: 'F-CART-03',
    frente: ['cartela', 'retorno'],
    transversal: false,
    afirmacao:
      'Depois de receber a recompensa há um intervalo de recomeço: a pessoa demora mais para voltar antes de engatar a cartela seguinte.',
    numero: null,
    fonte:
      'Kivetz, R.; Urminsky, O.; Zheng, Y. (2006). The Goal-Gradient Hypothesis Resurrected. Journal of Marketing Research, 43(1), 39–58.',
    limite:
      'Não permite dizer quantos dias dura o recomeço nesta casa, nem tratar o intervalo como cliente perdido.',
    revisarEm: REVISAR
  },
  {
    id: 'F-CART-04',
    frente: ['cartela'],
    transversal: false,
    afirmacao:
      'Reformular a mesma meta como progresso já começado tende a aumentar a adesão ao programa.',
    numero: null,
    fonte:
      'Nunes, J. C.; Drèze, X. (2006). The Endowed Progress Effect. Journal of Consumer Research, 32(4), 504–512.',
    limite:
      'Só direção. Os números deste estudo não foram conferidos por esta equipe e não podem ser citados.',
    revisarEm: REVISAR
  },
  {
    id: 'F-IFOOD-01',
    frente: ['cartela', 'retorno'],
    transversal: false,
    afirmacao:
      'No Comer Fora, as duas mecânicas de benefício são contratadas juntas: não se liga uma e desliga a outra.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Regra de produto, não efeito medido. Não permite afirmar nada sobre resultado de vendas.',
    revisarEm: REVISAR
  },
  {
    id: 'F-IFOOD-02',
    frente: ['cartela'],
    transversal: false,
    afirmacao: 'O primeiro check-in já dá o primeiro selo da cartela.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Regra de produto. Não permite inferir quantos clientes chegam ao prêmio.',
    revisarEm: REVISAR
  },
  {
    id: 'F-IFOOD-03',
    frente: ['horario_vazio', 'retorno'],
    transversal: false,
    afirmacao:
      'O check-in registra data e hora, o que permite ler em que faixa de horário o movimento acontece.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Diz que o dado existe, não que ele represente a casa inteira: só vê quem faz check-in.',
    revisarEm: REVISAR
  },
  {
    id: 'F-IFOOD-04',
    frente: ['retorno', 'salao'],
    transversal: false,
    afirmacao:
      'A comunicação com o cliente sai pelo CRM do próprio Comer Fora, um a um, e não por lista exportada.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Regra de canal. Não autoriza guardar contato de cliente deste lado, e nada neste sistema guarda.',
    revisarEm: REVISAR
  },
  {
    id: 'F-HOR-01',
    frente: ['horario_vazio'],
    transversal: false,
    afirmacao:
      'Faixa de horário com movimento muito abaixo da mediana da própria casa é a candidata natural a benefício, porque o custo de encher ali é menor que o de disputar o horário cheio.',
    numero: null,
    fonte:
      'Decisão de produto desta equipe, escrita na §4.3 da spec de implementação.',
    limite:
      'Não é estudo externo, é critério interno. Não permite afirmar que a faixa vai encher, só que é onde há folga.',
    revisarEm: REVISAR
  },
  {
    id: 'F-SALAO-01',
    frente: ['salao'],
    transversal: false,
    afirmacao:
      'Quem já está na mesa é o público mais barato de alcançar para a divulgação, porque não exige mídia paga nem contato de cliente.',
    numero: null,
    fonte:
      'Decisão de produto desta equipe, escrita na §4.7 da spec de implementação.',
    limite:
      'Critério interno, não efeito medido. Não permite prometer taxa de adesão.',
    revisarEm: REVISAR
  },
  {
    id: 'F-SALAO-02',
    frente: ['salao'],
    transversal: false,
    afirmacao:
      'Uma parte pequena dos restaurantes do programa divulga o benefício dentro do salão.',
    numero: null,
    fonte: 'Briefing do case, premissa de partida.',
    limite:
      'É premissa do case, não dado de mercado conferido. Não pode ser apresentada ao dono como fato do Comer Fora, e o número não é citado.',
    revisarEm: REVISAR
  },
  {
    id: 'F-RET-01',
    frente: ['retorno'],
    transversal: false,
    afirmacao:
      'Cliente que já veio uma vez é mais barato de trazer de volta do que cliente que nunca veio, porque já passou pela barreira de experimentar.',
    numero: null,
    fonte:
      'Decisão de produto desta equipe, escrita na §4.7 da spec de implementação.',
    limite:
      'Critério interno. Não permite afirmar proporção de retorno nem comparar com custo de aquisição real.',
    revisarEm: REVISAR
  },
  {
    id: 'F-HUM-01',
    frente: [...TODAS],
    transversal: true,
    afirmacao:
      'Sistema com IA deve deixar claro o que ele faz e o quanto acerta, antes de a pessoa decidir com base nele.',
    numero: null,
    fonte:
      'Amershi, S. et al. (2019). Guidelines for Human-AI Interaction. CHI 2019.',
    limite:
      'Diretriz de desenho, não resultado de negócio. Não permite afirmar que a decisão do dono vai melhorar.',
    revisarEm: REVISAR
  },
  {
    id: 'F-HUM-02',
    frente: [...TODAS],
    transversal: true,
    afirmacao:
      'A pessoa precisa poder corrigir, desfazer e recusar o que o sistema propõe, e o caminho para isso tem de estar à vista.',
    numero: null,
    fonte: 'Google PAIR, People + AI Guidebook.',
    limite:
      'Diretriz de desenho. Não permite afirmar nada sobre quanto a correção é usada na prática.',
    revisarEm: REVISAR
  },
  {
    id: 'F-HUM-03',
    frente: [...TODAS],
    transversal: true,
    afirmacao:
      'O risco de uma saída de IA generativa é tratado declarando limite de uso e mantendo decisão humana onde há dano possível.',
    numero: null,
    fonte:
      'NIST AI 600-1 (2024). Generative AI Profile, companion to the AI Risk Management Framework.',
    limite:
      'Diz como tratar o risco, não que o risco deixe de existir. Não permite dizer que a saída foi verificada.',
    revisarEm: REVISAR
  }
])

/**
 * §6.2 — a seleção por regra. O prompt leva só as fichas da frente, mais as de
 * humano no circuito, que valem para qualquer cartão.
 *
 * Devolve cópia: quem chama pode ordenar ou cortar sem mexer na base.
 */
export function fichasPara(frente: Frente): Ficha[] {
  return FICHAS.filter((f) => f.frente.includes(frente)).map((f) => ({ ...f }))
}

/** A parte da resposta do agente que o validador precisa ver. */
export type RespostaCitada = {
  /** Frentes sobre as quais a resposta afirma algo. */
  frentes: Frente[]
  /** Ids de ficha citados na resposta. */
  fichasCitadas: string[]
}

export type Veredito = {
  valida: boolean
  /** Um motivo por violação, em português, para ir ao log e à tela. */
  motivos: string[]
}

/**
 * §6.2 — o validador.
 *
 * Recusa id que não foi enviado (inventado ou de outra frente), e recusa
 * resposta que afirma algo de uma frente sem citar nenhuma ficha dela.
 *
 * [INFERÊNCIA] A spec não diz o que fazer com resposta que não afirma nada
 * sobre frente nenhuma. Aqui ela é **recusada**: resposta sem frente é cartão
 * sem assunto, e aceitar em silêncio abriria caminho para texto sem evidência
 * passar pelo validador sem ser visto.
 *
 * Reúne todos os motivos em vez de parar no primeiro, porque quem lê o log
 * precisa ver a resposta inteira, não a primeira falha dela.
 *
 * @throws {ErroFicha} quando a lista de fichas enviadas vem vazia — isso é erro
 * de quem montou o prompt, não resposta ruim do agente, e confundir os dois
 * esconderia uma falha de código atrás de uma recusa de conteúdo.
 */
export function validarCitacoes(
  resposta: RespostaCitada,
  fichasEnviadas: readonly Ficha[]
): Veredito {
  if (fichasEnviadas.length === 0) {
    throw new ErroFicha(
      'validarCitacoes recebeu lista vazia de fichas enviadas: o prompt foi montado sem evidência'
    )
  }

  const motivos: string[] = []
  const idsEnviados = new Set(fichasEnviadas.map((f) => f.id))

  for (const id of resposta.fichasCitadas) {
    if (!idsEnviados.has(id)) {
      motivos.push(`a resposta cita a ficha ${id}, que não foi enviada no prompt`)
    }
  }

  if (resposta.frentes.length === 0) {
    motivos.push('a resposta não afirma nada sobre nenhuma frente')
  }

  for (const frente of resposta.frentes) {
    // Ficha transversal não conta aqui: "quem decide é você" vale em todo
    // cartão e não é evidência de que mexer nesta frente ajuda.
    const sustenta = resposta.fichasCitadas.some((id) =>
      fichasEnviadas.some((f) => f.id === id && !f.transversal && f.frente.includes(frente))
    )
    if (!sustenta) {
      motivos.push(
        `a resposta afirma algo sobre a frente ${frente} sem citar nenhuma ficha de evidência dela`
      )
    }
  }

  return { valida: motivos.length === 0, motivos }
}
