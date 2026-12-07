// lib/agente/revisor.ts
//
// O revisor de frase — o passo que faltava entre a trava e o dono.
//
// Três peças conferem a saída do agente, e cada uma vê uma coisa:
//
// - `schema.ts` confere **número**: dígito cru não passa.
// - `fichas.ts` confere **citação**: id inventado, frente sem evidência.
// - este arquivo confere **registro**: promessa, certeza, magnitude sem medida
//   e premissa vestida de fato.
//
// O buraco que ele fecha estava declarado em teste verde nos dois outros: uma
// afirmação maior que a evidência passava com número certo e citação certa.
//
// **O que ele não faz, e não finge fazer:** ele não entende a frase. Não lê o
// `limite` da ficha e não compara sentido. Extrapolação dita com educação
// passa, e há teste declarando isso. Quem fecharia esse resto é um revisor por
// modelo; aqui ele não existe, e para quinze fichas e três frentes seria
// modelo onde regra resolve.
//
// A escolha das quatro famílias não é arbitrária: são o que todo campo
// `limite` do acervo proíbe, dito de quinze maneiras diferentes. "Não permite
// prever quanto a receita sobe", "não permite prometer taxa de adesão", "não
// permite afirmar que vale para esta casa" — tudo isso é promessa, magnitude
// ou generalização.

import type { Ficha } from './fichas'
import { ErroFicha } from './fichas'
import { MARCADOR } from './schema'
import type { NumeroNomeado } from '../motor/tipos'
import { confiancaNoCartao } from '../dados/confianca'

export const MOTIVOS_DO_REVISOR = [
  'promessa',
  'magnitude_sem_medida',
  'premissa_como_fato',
  'sem_lastro',
  'ganho_sem_medida',
  'contradicao_na_frase',
  'concordancia'
] as const

export type MotivoDoRevisor = (typeof MOTIVOS_DO_REVISOR)[number]

export type AchadoDoRevisor = {
  motivo: MotivoDoRevisor
  /** O que reprovou, para o log e para a segunda tentativa saber o que evitar. */
  trecho: string
}

export type VereditoDoRevisor = {
  aprovada: boolean
  achados: AchadoDoRevisor[]
}

/**
 * Promessa e certeza. Nenhuma ficha do acervo autoriza qualquer uma destas:
 * as de estudo medem tendência, as de critério são decisão interna e as de
 * regra são regra.
 */
const PROMESSA = [
  'garante',
  'garantem',
  'garantido',
  'garantida',
  'garantia',
  'assegura',
  'prometo',
  'promete',
  'sempre',
  'nunca falha',
  'sem falha',
  'com certeza',
  'certamente',
  'todo mundo',
  'infalível',
  '100%'
]

/**
 * Promessa dita sem as palavras da lista acima: a construção causal. "Isso faz
 * essas pessoas voltarem e enche a sua casa" não tem "garante" nem "sempre",
 * mas promete o mesmo resultado, e chegava à tela do dono.
 *
 * Cada padrão exige o resultado na própria frase (voltar, trazer, encher,
 * lotar), para não pegar "faz parte", "faz sentido" ou "tende a voltar": quem
 * tende não promete. Mesma borda de palavra de `contem`, em minúsculas.
 */
const PALAVRA = '[0-9a-zà-öø-ÿ]+'
const PROMESSA_CAUSAL: readonly RegExp[] = [
  // "faz (essas pessoas / os clientes / eles) voltar(em)", "vai fazer voltar"
  new RegExp(`(faz|fazem|fará|farão|fazer)(\\s+${PALAVRA}){0,3}?\\s+voltar(em)?`),
  // "vai trazer", "vai encher", "vão lotar"
  /(vai|vão|irá|irão)\s+(trazer|encher|lotar)/,
  // "enche a (sua) casa", "lota o salão"
  /(enche|enchem|encher|lota|lotam|lotar)\s+(a|o)\s+((sua|seu)\s+)?(casa|salão|restaurante)/
]

/** Devolve o trecho causal que casou, para a segunda tentativa saber o que evitar. */
function promessasCausais(texto: string): string[] {
  const borda = '[^0-9a-zà-öø-ÿ]'
  const minusculo = texto.toLowerCase()
  const achados: string[] = []
  for (const padrao of PROMESSA_CAUSAL) {
    const re = new RegExp(`(?:^|${borda})(${padrao.source})(?=$|${borda})`, 'g')
    for (const m of minusculo.matchAll(re)) achados.push(m[1])
  }
  return achados
}

/**
 * Magnitude sem medida. Dizer que algo "dobra" é afirmar um tamanho, e tamanho
 * neste produto só vem do motor — por marcador. Com marcador na frase, o
 * tamanho tem origem e estas palavras deixam de ser problema.
 */
const MAGNITUDE = [
  'dobra',
  'dobrar',
  'triplica',
  'dispara',
  'explode',
  'muito mais',
  'bem mais',
  'muito maior',
  'disparado'
]

/**
 * Generalização para o mercado. Só vira achado quando há premissa citada: é
 * aí que a premissa do briefing corre o risco de chegar ao dono com cara de
 * dado de mercado conferido.
 */
const GENERALIZACAO = [
  'a maioria dos restaurantes',
  'a maior parte dos restaurantes',
  'boa parte dos restaurantes',
  'os restaurantes',
  'no mercado',
  'os donos'
]

/**
 * Verbo de ganho: diz que a ação causou resultado. Só número medido contra o
 * grupo que não recebeu sustenta isso (lib/dados/confianca.ts). Com número
 * estimado ou contado na frase, o verbo vira achado; sem número, quem cuida é
 * a regra de magnitude.
 */
const GANHO = [
  'aumenta',
  'aumentou',
  'aumentaram',
  'trouxe',
  'trouxeram',
  'traz',
  'trazem',
  'rendeu',
  'rende',
  'gerou',
  'gera',
  'lucrou',
  'faturou',
  'cresceu',
  'subiu'
]

/**
 * As duas famílias abaixo conferem a frase **como frase**, e não a verdade do
 * número. Nasceram da medição de 07/12/2026: as quatro travas aprovaram, com
 * `achados nenhum`, um texto que se contradizia sozinho e outro com o verbo
 * fora da concordância. Nenhuma das quatro olhava para isso.
 *
 * As duas são deliberadamente estreitas. A alternativa — corretor de português
 * por lista de regras — erra mais do que acerta, e o preço do erro aqui é alto:
 * falso positivo queima a segunda chamada e empurra a casa para o reserva. Por
 * isso cada uma exige evidência dura antes de reprovar, e o que elas não pegam
 * está declarado em teste.
 */

/** Palavra que nega existência. O que vem depois dela é a parte negada. */
const NEGACAO = /\b(nenhum|nenhuma|ninguém|nenhum dos|nenhuma das)\b/gi

/** Corta acento e plural para comparar substantivo com nome de marcador. */
function raiz(palavra: string): string {
  const semAcento = palavra
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
  return semAcento.length > 3 && semAcento.endsWith('s') ? semAcento.slice(0, -1) : semAcento
}

/** Palavra sem conteúdo: não serve para dizer que duas coisas são a mesma. */
const VAZIAS = new Set([
  'a', 'o', 'as', 'os', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas',
  'com', 'sem', 'por', 'para', 'um', 'uma', 'e', 'ou', 'mas', 'que', 'ainda', 'ja',
  'nest', 'nesta', 'neste', 'se', 'ao', 'aos', 'la', 'ha', 'e'
])

function conteudo(texto: string): Set<string> {
  const palavras = texto.toLowerCase().match(/[0-9a-zà-öø-ÿ_]+/g) ?? []
  return new Set(
    palavras
      .flatMap((p) => p.split('_'))
      .map(raiz)
      .filter((p) => p.length > 2 && !VAZIAS.has(p))
  )
}

/**
 * A frase nega o que o número da própria frase afirma.
 *
 * Só vira achado com as três coisas juntas: uma negação de existência, um
 * marcador na mesma frase com valor **maior que zero**, e pelo menos duas
 * palavras de conteúdo em comum entre o trecho negado e o nome do marcador.
 *
 * As três são o que separa o defeito do texto certo. "Nenhum cliente começou a
 * cartela ainda" com o marcador em zero é verdade, e passa. "Nenhum horário com
 * pouco movimento" ao lado de um marcador de clientes fala de outra coisa, e
 * passa. Duas palavras, e não uma, porque "cliente" sozinho aparece em quase
 * todo marcador do produto.
 */
function contradicoes(
  frase: string,
  numeros: Readonly<Record<string, NumeroNomeado>>
): string[] {
  const marcadores = [...frase.matchAll(new RegExp(MARCADOR.source, 'g'))].map((m) => m[1])
  const positivos = marcadores
    .map((m) => numeros[m])
    .filter((n): n is NumeroNomeado => n !== undefined && n.valor > 0)
  if (positivos.length === 0) return []

  const achados: string[] = []
  for (const m of frase.matchAll(NEGACAO)) {
    // O trecho negado vai da negação até o fim da oração: é o que ela nega.
    const depois = frase.slice(m.index ?? 0).split(/[,;.]/)[0] ?? ''
    const palavrasNegadas = conteudo(depois)
    for (const numero of positivos) {
      const doNumero = conteudo(`${numero.nome} ${numero.rotulo}`)
      const comuns = [...palavrasNegadas].filter((p) => doNumero.has(p))
      if (comuns.length >= 2) achados.push(depois.trim())
    }
  }
  return achados
}

/**
 * Sujeito no plural governando verbo no singular.
 *
 * Só casa quando o substantivo plural e o verbo singular estão colados, com no
 * máximo três advérbios entre eles. É essa vizinhança curta que mantém a regra
 * honesta: em "12 clientes a um selo do prêmio tendem a voltar" há palavras no
 * meio que não são advérbio, e a regra não opina.
 *
 * **O acento não é cortado aqui, de propósito.** "tem" e "têm" só se distinguem
 * por ele: normalizar transformaria toda concordância certa em achado.
 *
 * **Só opina quando o plural vem com determinante solto na frente.** É o que
 * separa sujeito de adjunto sem precisar analisar a oração: em "Muitos
 * clientes ainda não conheça" o sujeito é o plural, e em "Um cupom nesses
 * horários pode trazer gente" quem rege o verbo é "um cupom". Determinante
 * contraído com preposição ("nesses", "dos", "pelas") fica de fora da lista
 * justamente por marcar adjunto.
 *
 * As duas frases acima não são exemplo inventado. Ambas vieram de texto real
 * do produto e reprovaram em versões anteriores desta regra: a do cupom está
 * gravada na base, medida por `evals/saidas/falso-positivo.ts` contra as 27
 * frases já produzidas, e "a cartela de N selos começa do zero" é do próprio
 * texto reserva, que precisa passar sempre, e apareceu rodando
 * `scripts/medir-escritor.ts` contra a API.
 *
 * O preço disso é deixar passar plural sem determinante. É o lado certo para
 * errar: quem não é pego sai como hoje, e quem é pego errado custa uma chamada
 * a mais e empurra a casa para o reserva.
 */
const DETERMINANTES = [
  'os', 'as', 'muitos', 'muitas', 'alguns', 'algumas', 'vários', 'várias',
  'poucos', 'poucas', 'todos', 'todas', 'esses', 'essas', 'estes', 'estas',
  'outros', 'outras', 'seus', 'suas', 'meus', 'minhas'
]
const PLURAIS = [
  'clientes', 'pessoas', 'donos', 'garçons', 'visitas', 'resgates',
  'horários', 'selos', 'cartelas', 'mesas', 'cupons'
]
const ADVERBIOS = ['ainda', 'não', 'já', 'também', 'sempre', 'talvez', 'só', 'apenas', 'nunca']
const VERBOS_SINGULARES = [
  'conhece', 'conheça', 'volta', 'tem', 'está', 'vai', 'pode', 'precisa', 'recebe',
  'ganha', 'fecha', 'começa', 'sabe', 'quer', 'deixa', 'faz', 'fica', 'traz', 'usa'
]

function desacordos(frase: string): string[] {
  const borda = '[^0-9a-zà-öø-ÿ]'
  const re = new RegExp(
    `(?:^|${borda})((?:${PLURAIS.join('|')})(?:\\s+(?:${ADVERBIOS.join('|')})){0,3}\\s+(?:${VERBOS_SINGULARES.join('|')}))(?=$|${borda})`,
    'g'
  )
  const minusculo = frase.toLowerCase()
  const achados: string[] = []
  for (const m of minusculo.matchAll(re)) {
    // O determinante é lido do texto, e não de um grupo opcional do próprio
    // padrão: grupo opcional casa vazio quando o motor começa a comparar
    // depois dele, e foi assim que "selos começa" — do texto reserva, que
    // está certo — virou achado numa versão anterior.
    const inicio = minusculo.indexOf(m[1], m.index ?? 0)
    const antes = minusculo.slice(0, inicio).match(new RegExp(`(${PALAVRA})[^0-9a-zà-öø-ÿ]*$`))
    const determinante = antes?.[1]
    const ehNumeral = determinante !== undefined && /^[0-9]+$/.test(determinante)
    if (!(ehNumeral || (determinante !== undefined && DETERMINANTES.includes(determinante)))) continue
    achados.push(m[1])
  }
  return achados
}

/**
 * Casa a expressão como palavra inteira, sem tropeçar em acento.
 *
 * `\b` do JavaScript não conhece letra acentuada: com ele, "sem prejuízo"
 * casaria com fronteiras erradas e "não" viraria duas palavras. A classe de
 * borda abaixo é explícita por isso.
 */
function contem(texto: string, expressao: string): boolean {
  const escapada = expressao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const borda = '[^0-9a-zà-öø-ÿ]'
  const re = new RegExp(`(^|${borda})${escapada}($|${borda})`, 'i')
  return re.test(texto)
}

/**
 * Revisa uma frase do agente contra as fichas que a sustentam.
 *
 * Reúne todos os achados em vez de parar no primeiro, pela mesma razão que o
 * validador de citação: a segunda tentativa precisa saber tudo o que evitar,
 * e quem lê o log precisa ver a frase inteira.
 *
 * @throws {ErroFicha} quando a lista de fichas vem vazia — erro de quem montou
 * o prompt, não frase ruim do agente. Confundir os dois esconderia uma falha
 * de código atrás de uma recusa de conteúdo.
 */
export function revisarFrase(
  frase: string,
  fichasCitadas: readonly Ficha[],
  /** O dicionário do cartão, para saber a confiança de cada marcador da frase. */
  numeros: Readonly<Record<string, NumeroNomeado>> = {}
): VereditoDoRevisor {
  if (fichasCitadas.length === 0) {
    throw new ErroFicha(
      'revisarFrase recebeu lista vazia de fichas: a frase foi montada sem evidência'
    )
  }

  const achados: AchadoDoRevisor[] = []

  for (const expressao of PROMESSA) {
    if (contem(frase, expressao)) achados.push({ motivo: 'promessa', trecho: expressao })
  }
  for (const trecho of promessasCausais(frase)) achados.push({ motivo: 'promessa', trecho })

  // Com marcador na frase, o tamanho veio do motor e tem origem.
  const temMarcador = new RegExp(MARCADOR.source).test(frase)
  if (!temMarcador) {
    for (const expressao of MAGNITUDE) {
      if (contem(frase, expressao)) {
        achados.push({ motivo: 'magnitude_sem_medida', trecho: expressao })
      }
    }
  }

  // Verbo de ganho com número que não foi medido: "trouxe {{beneficio_pior_caso}}"
  // dá a uma estimativa a cara de resultado.
  const marcadores = [...frase.matchAll(new RegExp(MARCADOR.source, 'g'))].map((m) => m[1])
  if (marcadores.length > 0 && !marcadores.some((m) => confiancaNoCartao(m, numeros) === 'medido')) {
    for (const expressao of GANHO) {
      if (contem(frase, expressao)) achados.push({ motivo: 'ganho_sem_medida', trecho: expressao })
    }
  }

  if (fichasCitadas.some((f) => f.tipo === 'premissa')) {
    for (const expressao of GENERALIZACAO) {
      if (contem(frase, expressao)) {
        achados.push({ motivo: 'premissa_como_fato', trecho: expressao })
      }
    }
  }

  // Conduta vale em todo cartão e premissa é ponto de partida: nenhuma das
  // duas sustenta a frase sozinha. Mesma regra do validador de citação, agora
  // no nível da frase, porque aqui ela é barata e pega o caso em que a frente
  // declarada e a frase não combinam.
  const temLastro = fichasCitadas.some((f) => !f.transversal && f.tipo !== 'premissa')
  if (!temLastro) {
    achados.push({
      motivo: 'sem_lastro',
      trecho: fichasCitadas.map((f) => f.id).join(', ')
    })
  }

  // A frase como frase, e não a verdade do número: as duas últimas famílias.
  for (const trecho of contradicoes(frase, numeros)) {
    achados.push({ motivo: 'contradicao_na_frase', trecho })
  }
  for (const trecho of desacordos(frase)) {
    achados.push({ motivo: 'concordancia', trecho })
  }

  return { aprovada: achados.length === 0, achados }
}
