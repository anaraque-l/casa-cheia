// A ponte entre o cartão da semana e a base de fichas do agente (§6.2).
//
// O cartão guarda só os **ids citados**, que é o mesmo contrato que o agente
// usa quando responde e que `validarCitacoes` confere. A tela resolve os ids
// contra `fichasPara(frente)`, e não contra a base inteira: uma ficha de
// cartela não pode sustentar um cartão de horário vazio, e deixar passar seria
// evidência citada fora do assunto — que é exatamente o que a §6.2 proíbe.
//
// **Dois públicos, dois textos.** A ficha do back foi escrita para quem audita:
// cita a spec, diz "critério desta equipe", traz a referência completa. O dono
// do restaurante lê outra coisa: a mesma afirmação e o mesmo limite, na língua
// dele, sem código de ficha nem documento interno. O texto do back continua a
// fonte da verdade para a banca e para o agente; este é só o que a tela mostra.

import { FICHAS, fichasPara } from '../lib/agente/fichas'
import type { Ficha, TipoDeFicha } from '../lib/agente/fichas'
import type { FichaNaTela, Frente } from '../contratos/semana'

/**
 * O peso da ficha, dito ao dono. O mapa é exaustivo: ficha de tipo novo
 * quebra o build em vez de chegar à tela sem peso.
 */
const DEGRAU_DA_FICHA: Readonly<Record<TipoDeFicha, string>> = {
  estudo: 'Estudo publicado',
  regra: 'Regra do Comer Fora',
  criterio: 'Critério do Casa Cheia',
  premissa: 'Hipótese a confirmar',
}

type TextoDoDono = {
  afirmacao: string
  limite: string
  /** Só para evidência externa. Critério e hipótese não têm fonte a mostrar. */
  fonte: string | null
}

const KIVETZ = 'Kivetz, Urminsky e Zheng (2006), Journal of Marketing Research'
const COMER_FORA = 'Regras do Comer Fora, no blog de parceiros do iFood'
const DIRETRIZ = 'É uma diretriz de uso responsável de IA, não promessa de resultado.'

/**
 * O texto de cada ficha para o dono. Uma entrada por ficha do acervo: o teste
 * confere que nenhuma ficha do back fica sem texto aqui.
 */
export const TEXTO_DO_DONO: Readonly<Record<string, TextoDoDono>> = {
  'F-CART-01': {
    afirmacao: 'Quem está perto de completar a cartela volta mais rápido.',
    limite: 'Não diz quanto o faturamento vai subir, nem que vale igual para a sua casa.',
    fonte: KIVETZ,
  },
  'F-CART-02': {
    afirmacao: 'Ganhar selos de presente no começo aumenta a chance de o cliente ir até o fim da cartela.',
    limite: 'Não diz quantos selos de presente funcionam melhor.',
    fonte: KIVETZ,
  },
  'F-CART-03': {
    afirmacao: 'Depois de ganhar o prêmio, o cliente costuma demorar um pouco mais para voltar.',
    limite: 'Não diz quantos dias, nem que esse cliente foi perdido.',
    fonte: KIVETZ,
  },
  'F-CART-04': {
    afirmacao: 'Mostrar a mesma meta como algo já começado tende a trazer mais gente para o programa.',
    limite: 'Mostra a direção, não o tamanho do efeito.',
    fonte: 'Nunes e Drèze (2006), Journal of Consumer Research',
  },
  'F-IFOOD-01': {
    afirmacao: 'No Comer Fora, as duas formas de benefício andam juntas: não dá para ligar uma e desligar a outra.',
    limite: 'É regra do programa, não resultado de vendas.',
    fonte: COMER_FORA,
  },
  'F-IFOOD-02': {
    afirmacao: 'O primeiro check-in já dá o primeiro selo da cartela.',
    limite: 'Não diz quantos clientes chegam ao prêmio.',
    fonte: COMER_FORA,
  },
  'F-IFOOD-03': {
    afirmacao: 'O check-in registra dia e hora, por isso dá para ver o movimento de cada turno.',
    limite: 'Só conta quem faz check-in, não todo cliente da casa.',
    fonte: COMER_FORA,
  },
  'F-IFOOD-04': {
    afirmacao: 'A mensagem para o cliente sai pelo próprio Comer Fora, uma a uma, sem lista de contatos.',
    limite: 'O Casa Cheia não guarda contato de cliente.',
    fonte: COMER_FORA,
  },
  'F-HOR-01': {
    afirmacao: 'Horário com mesa sobrando é onde um benefício custa menos para trazer gente.',
    limite: 'Não garante que o horário vai encher, só mostra onde há espaço.',
    fonte: null,
  },
  'F-SALAO-01': {
    afirmacao: 'Quem já está na mesa é o público mais fácil de avisar: não precisa de anúncio nem de contato.',
    limite: 'Não diz quantos clientes vão aderir.',
    fonte: null,
  },
  'F-SALAO-02': {
    afirmacao: 'Poucos restaurantes do programa mostram o benefício dentro do salão.',
    limite: 'É uma hipótese, ainda sem dado que a confirme.',
    fonte: null,
  },
  'F-RET-01': {
    afirmacao: 'Trazer de volta quem já veio custa menos do que conquistar quem nunca veio.',
    limite: 'Não diz quantos clientes vão voltar.',
    fonte: null,
  },
  'F-HUM-01': {
    afirmacao: 'Você precisa saber o que a IA faz e onde ela pode errar antes de decidir.',
    limite: DIRETRIZ,
    fonte: 'Amershi e outros (2019), Guidelines for Human-AI Interaction',
  },
  'F-HUM-02': {
    afirmacao: 'Você pode ajustar, recusar ou desfazer qualquer sugestão, e esses botões ficam à vista.',
    limite: DIRETRIZ,
    fonte: 'Google PAIR, People + AI Guidebook',
  },
  'F-HUM-03': {
    afirmacao: 'Quando há dinheiro em jogo, a decisão fica com você, não com a IA.',
    limite: 'Diminui o risco, não elimina.',
    fonte: 'NIST AI 600-1 (2024)',
  },
}

export class ErroDeFicha extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeFicha'
  }
}

/** As fichas do acervo que ainda não têm texto para o dono. Vazio é o certo. */
export function fichasSemTextoDoDono(): string[] {
  return FICHAS.map((f) => f.id).filter((id) => !(id in TEXTO_DO_DONO))
}

/**
 * As fichas de um cartão, na ordem em que ele as cita, já no texto do dono.
 *
 * Id desconhecido, id de outra frente, ou ficha sem texto para o dono,
 * **lança**: a página é estática, então o erro aparece no build e não vira
 * cartão sem evidência na tela do dono.
 */
export function fichasDoCartao(
  frente: Frente,
  citadas: readonly string[]
): FichaNaTela[] {
  const base = fichasPara(frente)
  return citadas.map((id) => {
    const achada: Ficha | undefined = base.find((f) => f.id === id)
    if (!achada) {
      throw new ErroDeFicha(
        `ficha ${id} não sustenta a frente ${frente} — veja lib/agente/fichas.ts`
      )
    }
    const texto = TEXTO_DO_DONO[achada.id]
    if (!texto) {
      throw new ErroDeFicha(`ficha ${id} sem texto para o dono em logica/fichas-do-cartao.ts`)
    }
    return {
      id: achada.id,
      degrau: DEGRAU_DA_FICHA[achada.tipo],
      afirmacao: texto.afirmacao,
      fonte: texto.fonte,
      limite: texto.limite,
    }
  })
}
