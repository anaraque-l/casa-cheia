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
  'ganho_sem_medida'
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

  return { aprovada: achados.length === 0, achados }
}
