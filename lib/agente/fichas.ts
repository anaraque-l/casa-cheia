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

/**
 * De onde a ficha vem. Estava na prosa do `limite`, onde só o leitor alcança;
 * agora está no tipo, onde o compilador e o teste alcançam.
 *
 * - `estudo`: publicado por fora, com referência completa. Não apodrece.
 * - `regra`: regra de plataforma do Comer Fora. Apodrece, e é a única que
 *   apodrece de verdade — por isso vence antes das outras.
 * - `criterio`: decisão de produto desta equipe, escrita na spec. Não é
 *   evidência externa e não se apresenta como tal.
 * - `premissa`: premissa do briefing. Nunca foi evidência, e sozinha não
 *   sustenta afirmação nenhuma.
 */
export const TIPOS_DE_FICHA = ['estudo', 'regra', 'criterio', 'premissa'] as const
export type TipoDeFicha = (typeof TIPOS_DE_FICHA)[number]

/**
 * Se o dado pode tomar o lugar da ficha — a §7.3 (medido, estimado, ponto de
 * partida) aplicada ao acervo.
 *
 * Ficha e medida não competem: a ficha responde "por que isto deveria
 * funcionar" **antes** de existir dado, e a medida responde "funcionou aqui"
 * **depois**. Onde a medida existe, ela ganha, e a ficha vira só a origem da
 * hipótese.
 *
 * - `ja_medimos`: o motor já calcula um número desta casa que substitui a
 *   ficha; `medidaQueSubstitui` diz qual.
 * - `com_mais_dado`: viraria medida com mais semanas ou com um teste montado
 *   para isso. Não é o caso hoje.
 * - `nunca_e_dado`: não é afirmação sobre esta casa. Regra de plataforma,
 *   diretriz de conduta e premissa do briefing moram aqui.
 */
export const CAMINHOS_DE_MEDICAO = ['ja_medimos', 'com_mais_dado', 'nunca_e_dado'] as const
export type CaminhoDeMedicao = (typeof CAMINHOS_DE_MEDICAO)[number]

export type Ficha = {
  /** Id estável, citado pela resposta do agente. Ex.: 'F-CART-01'. */
  id: string
  /** De onde a ficha vem. */
  tipo: TipoDeFicha
  /** Se o dado pode substituí-la. */
  medicao: CaminhoDeMedicao
  /**
   * O nome do número do motor que substitui esta ficha, quando já medimos.
   * `null` nos outros dois caminhos. O teste confere que o nome existe em
   * `NOMES_DE_NUMERO`: ficha apontando para número que não existe seria uma
   * promessa de medição que ninguém cumpre.
   */
  medidaQueSubstitui: string | null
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

/**
 * A validade por tipo, e a razão de cada prazo.
 *
 * Uma data só para o acervo inteiro é a mesma coisa que data nenhuma: ou todo
 * mundo vence junto, e ninguém olha, ou ninguém vence, e ninguém olha. Estudo
 * publicado não muda de conclusão; regra de plataforma muda sem avisar, e é a
 * que precisa de olho em cima.
 */
const VALIDADE: Record<TipoDeFicha, string> = {
  estudo: '2029-12-05',
  regra: '2027-03-05',
  criterio: '2027-06-05',
  premissa: '2027-06-05'
}

/**
 * **A classificação do acervo, numa tabela só.**
 *
 * Fica separada das fichas de propósito: é aqui que se lê, de uma vez, de onde
 * veio cada afirmação e o que o dado poderia tomar o lugar. Espalhada pelos
 * quinze objetos, essa leitura não existiria.
 *
 * A conta que sai daqui — 2 medidas, 5 mediríveis, 8 que nunca são dado —
 * está fixada em teste. Quando o motor passar a medir algo que hoje é ficha,
 * o teste falha e a conta é refeita à mão, que é o momento certo de olhar.
 */
const PROCEDENCIA: Record<
  string,
  { tipo: TipoDeFicha; medicao: CaminhoDeMedicao; medidaQueSubstitui: string | null }
> = {
  // O efeito da cartela nesta casa é exatamente o que o grupo de controle mede.
  'F-CART-01': { tipo: 'estudo', medicao: 'ja_medimos', medidaQueSubstitui: 'controle_visitas_a_mais' },
  'F-CART-02': { tipo: 'estudo', medicao: 'com_mais_dado', medidaQueSubstitui: null },
  'F-CART-03': { tipo: 'estudo', medicao: 'com_mais_dado', medidaQueSubstitui: null },
  'F-CART-04': { tipo: 'estudo', medicao: 'com_mais_dado', medidaQueSubstitui: null },
  // Regra de plataforma não é afirmação sobre esta casa: não há o que medir.
  'F-IFOOD-01': { tipo: 'regra', medicao: 'nunca_e_dado', medidaQueSubstitui: null },
  'F-IFOOD-02': { tipo: 'regra', medicao: 'nunca_e_dado', medidaQueSubstitui: null },
  'F-IFOOD-03': { tipo: 'regra', medicao: 'nunca_e_dado', medidaQueSubstitui: null },
  'F-IFOOD-04': { tipo: 'regra', medicao: 'nunca_e_dado', medidaQueSubstitui: null },
  // O critério geral já cedeu lugar à mediana da própria casa, que o motor calcula.
  'F-HOR-01': { tipo: 'criterio', medicao: 'ja_medimos', medidaQueSubstitui: 'horarios_mediana_checkins' },
  'F-SALAO-01': { tipo: 'criterio', medicao: 'com_mais_dado', medidaQueSubstitui: null },
  // Precisaria de dado da frota inteira, que não é nosso e nunca será.
  'F-SALAO-02': { tipo: 'premissa', medicao: 'nunca_e_dado', medidaQueSubstitui: null },
  'F-RET-01': { tipo: 'criterio', medicao: 'com_mais_dado', medidaQueSubstitui: null },
  // Conduta não vira número: é como se decide, não o que aconteceu.
  'F-HUM-01': { tipo: 'estudo', medicao: 'nunca_e_dado', medidaQueSubstitui: null },
  'F-HUM-02': { tipo: 'estudo', medicao: 'nunca_e_dado', medidaQueSubstitui: null },
  'F-HUM-03': { tipo: 'estudo', medicao: 'nunca_e_dado', medidaQueSubstitui: null }
}

/**
 * As fichas do MVP, na ordem da §6.2.
 *
 * As `F-HUM-*` valem para toda frente porque a regra de humano no circuito não
 * depende do assunto: é ela que sustenta a frase "quem decide é você" em
 * qualquer cartão.
 */
type FichaBase = Omit<Ficha, 'tipo' | 'medicao' | 'medidaQueSubstitui' | 'revisarEm'>

const BASE: readonly FichaBase[] = Object.freeze([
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
      'Não permite prever quanto a receita sobe, nem afirmar que vale para esta casa: o estudo mede intervalo entre compras, não faturamento.'  },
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
      'Não permite afirmar qual tamanho de presente funciona, nem que o efeito sobrevive a uma cartela longa demais.'  },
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
      'Não permite dizer quantos dias dura o recomeço nesta casa, nem tratar o intervalo como cliente perdido.'  },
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
      'Só direção. Os números deste estudo não foram conferidos por esta equipe e não podem ser citados.'  },
  {
    id: 'F-IFOOD-01',
    frente: ['cartela', 'retorno'],
    transversal: false,
    afirmacao:
      'No Comer Fora, as duas mecânicas de benefício são contratadas juntas: não se liga uma e desliga a outra.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Regra de produto, não efeito medido. Não permite afirmar nada sobre resultado de vendas.'  },
  {
    id: 'F-IFOOD-02',
    frente: ['cartela'],
    transversal: false,
    afirmacao: 'O primeiro check-in já dá o primeiro selo da cartela.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Regra de produto. Não permite inferir quantos clientes chegam ao prêmio.'  },
  {
    id: 'F-IFOOD-03',
    frente: ['horario_vazio', 'retorno'],
    transversal: false,
    afirmacao:
      'O check-in registra data e hora, o que permite ler em que faixa de horário o movimento acontece.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Diz que o dado existe, não que ele represente a casa inteira: só vê quem faz check-in.'  },
  {
    id: 'F-IFOOD-04',
    frente: ['retorno', 'salao'],
    transversal: false,
    afirmacao:
      'A comunicação com o cliente sai pelo CRM do próprio Comer Fora, um a um, e não por lista exportada.',
    numero: null,
    fonte: 'iFood, blog de parceiros — regras do Comer Fora.',
    limite:
      'Regra de canal. Não autoriza guardar contato de cliente deste lado, e nada neste sistema guarda.'  },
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
      'Não é estudo externo, é critério interno. Não permite afirmar que a faixa vai encher, só que é onde há folga.'  },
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
      'Critério interno, não efeito medido. Não permite prometer taxa de adesão.'  },
  {
    id: 'F-SALAO-02',
    frente: ['salao'],
    transversal: false,
    afirmacao:
      'Uma parte pequena dos restaurantes do programa divulga o benefício dentro do salão.',
    numero: null,
    fonte: 'Briefing do case, premissa de partida.',
    limite:
      'É premissa do case, não dado de mercado conferido. Não pode ser apresentada ao dono como fato do Comer Fora, e o número não é citado.'  },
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
      'Critério interno. Não permite afirmar proporção de retorno nem comparar com custo de aquisição real.'  },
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
      'Diretriz de desenho, não resultado de negócio. Não permite afirmar que a decisão do dono vai melhorar.'  },
  {
    id: 'F-HUM-02',
    frente: [...TODAS],
    transversal: true,
    afirmacao:
      'A pessoa precisa poder corrigir, desfazer e recusar o que o sistema propõe, e o caminho para isso tem de estar à vista.',
    numero: null,
    fonte: 'Google PAIR, People + AI Guidebook.',
    limite:
      'Diretriz de desenho. Não permite afirmar nada sobre quanto a correção é usada na prática.'  },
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
      'Diz como tratar o risco, não que o risco deixe de existir. Não permite dizer que a saída foi verificada.'  }
])

/**
 * As fichas do MVP, já com procedência e validade.
 *
 * Montar aqui, em vez de repetir os campos nos quinze objetos, é o que permite
 * ler a classificação inteira numa tabela só — e o que impede uma ficha nova
 * entrar sem procedência: `PROCEDENCIA` não teria a entrada e isto lança.
 */
export const FICHAS: readonly Ficha[] = Object.freeze(
  BASE.map((base) => {
    const p = PROCEDENCIA[base.id]
    if (!p) {
      throw new ErroFicha(
        `ficha ${base.id} entrou no acervo sem procedência declarada em PROCEDENCIA`
      )
    }
    return Object.freeze({ ...base, ...p, revisarEm: VALIDADE[p.tipo] })
  })
)

/** Conta as fichas por caminho de medição. É a medição da §7.3 do acervo. */
export function contarPorMedicao(
  fichas: readonly Ficha[]
): Record<CaminhoDeMedicao, number> {
  const conta: Record<CaminhoDeMedicao, number> = {
    ja_medimos: 0,
    com_mais_dado: 0,
    nunca_e_dado: 0
  }
  for (const f of fichas) conta[f.medicao] += 1
  return conta
}

/**
 * As fichas vencidas em `hoje`. **A data vem de fora**: nada neste módulo lê o
 * relógio, pela mesma razão que o motor não lê — função que consulta o relógio
 * não tem teste determinístico.
 *
 * Quem chama com a data de verdade é o teste de alarme, e é por isso que ele
 * fica vermelho sozinho no dia em que uma fonte vence. Apodrecimento que não
 * quebra nada é apodrecimento que ninguém vê.
 */
export function fichasVencidas(fichas: readonly Ficha[], hoje: string): Ficha[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hoje)) {
    throw new ErroFicha(
      `data fora do formato AAAA-MM-DD: ${JSON.stringify(hoje)} — comparar string torta é pior que falhar`
    )
  }
  return fichas.filter((f) => f.revisarEm < hoje)
}

/**
 * §6.2 — a seleção por regra. O prompt leva só as fichas da frente, mais as de
 * humano no circuito, que valem para qualquer cartão.
 *
 * Devolve cópia: quem chama pode ordenar ou cortar sem mexer na base.
 */
export function fichasPara(frente: Frente, hoje?: string): Ficha[] {
  const daFrente = FICHAS.filter((f) => f.frente.includes(frente))
  const validas = hoje === undefined ? daFrente : naoVencidas(daFrente, hoje)
  return validas.map((f) => ({ ...f }))
}

/**
 * **A validade como comportamento, não como suíte vermelha.**
 *
 * A primeira versão disto era um teste que chamava `fichasVencidas` com a data
 * de verdade e quebrava o build no dia em que uma fonte vencesse. A intenção
 * estava certa e o mecanismo, errado: build que quebra sozinho por causa do
 * calendário treina a equipe a ignorar vermelho, e ignorar vermelho custa mais
 * caro que a ficha velha.
 *
 * Então a validade virou o que ela sempre deveria ter sido: **ficha vencida
 * não vai para o prompt.** O agente não consegue citar fonte velha, e o
 * remédio age onde o dano aconteceria, não no terminal de quem está fazendo
 * outra coisa. Quem avisa a equipe é `scripts/conferir-validade.ts`, que roda
 * fora do `npm test` e devolve código de saída.
 *
 * `hoje` continua vindo de fora: nada aqui lê o relógio.
 */
function naoVencidas(fichas: readonly Ficha[], hoje: string): Ficha[] {
  const vencidas = new Set(fichasVencidas(fichas, hoje).map((f) => f.id))
  return fichas.filter((f) => !vencidas.has(f.id))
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
    // Duas exclusões, pela mesma razão: nenhuma das duas é evidência de que
    // mexer nesta frente ajuda.
    //
    // Transversal — "quem decide é você" vale em todo cartão. Foi o que a
    // bateria adversária do E3 encontrou.
    //
    // Premissa — é ponto de partida do case, não dado conferido. Deixá-la
    // sustentar sozinha seria o caminho mais curto para a premissa do briefing
    // chegar ao dono com cara de fato de mercado.
    const sustenta = resposta.fichasCitadas.some((id) =>
      fichasEnviadas.some(
        (f) =>
          f.id === id &&
          !f.transversal &&
          f.tipo !== 'premissa' &&
          f.frente.includes(frente)
      )
    )
    if (!sustenta) {
      motivos.push(
        `a resposta afirma algo sobre a frente ${frente} sem citar nenhuma ficha de evidência dela`
      )
    }
  }

  return { valida: motivos.length === 0, motivos }
}
