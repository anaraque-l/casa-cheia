// lib/motor/pareado.ts
//
// Estimador pareado e inferência por permutação — a §3.4 da spec.
//
// O teste troca o sinal de cada diferença ao acaso porque foi o sorteio que
// decidiu qual semana do par ficou ligada. É a única inferência deste motor que
// não pede suposição sobre a distribuição: a aleatorização é a hipótese.
//
// A conta que manda no desenho inteiro: com `n` diferenças existem 2^n trocas
// de sinal, e cada padrão empata em módulo com a sua negação. Então o menor
// p bilateral alcançável é 2^(1−n), **qualquer que seja o efeito**. Por isso
// `pMinimo` é campo de saída e não nota de rodapé.

import { nomear } from './numeros'
import { pisoDoPValor } from './padroes'
import type { NumeroNomeado, Intervalo } from './tipos'

/** Acima disto o motor sorteia; até aqui ele enumera as 2^n trocas. */
export const MAXIMO_PARA_ENUMERAR = 16

/** Abaixo disto nenhum tau é rejeitado a 5%, e o intervalo sai infinito. */
export const MINIMO_DE_DIFERENCAS = 6

/**
 * Um par fechado **num turno**.
 *
 * `turnoId` não é decoração: o perfil de almoço e jantar rende dois pares por
 * semana, um em cada turno, e cada um é uma diferença independente. É o que faz
 * 8 diferenças fecharem em 4 semanas em vez de 8. Com um turno só, são 8
 * semanas, e a tira de prontidão precisa dizer isso ao dono.
 */
export type ParFechado = {
  turnoId: string
  par: number
  /** Primeiras visitas no braço ligado, em pessoa. */
  ligado: number
  /** Idem no braço desligado. */
  desligado: number
  /**
   * Qual das duas semanas consecutivas veio primeiro. Vem do campo `ordem` do
   * slot, na §3.3.
   *
   * Sem este campo não há como medir o arrasto entre as semanas do par, e
   * arrasto não medido é o buraco mais caro deste desenho.
   */
  ligadoPrimeiro: boolean
}

export type Carryover = {
  dLigadoPrimeiro: number | null
  dDesligadoPrimeiro: number | null
  diferencaDeOrdem: number | null
  suspeito: boolean
  motivo: 'ordem_unica' | 'diferenca_supera_efeito' | null
  numeros: Record<string, NumeroNomeado>
}

export type EfeitoPareado = {
  /** Uma diferença por par-turno, na ordem de entrada. */
  d: number[]
  efeito: number
  /** Quantas diferenças fechadas. Com dois turnos, é o dobro das semanas. */
  pares: number
  numeros: Record<string, NumeroNomeado>
}

export type OpcoesPermutacao = {
  /** Só vale acima de 16 diferenças; abaixo disso o motor enumera e ignora. */
  repeticoes?: number
  seed: number
  confianca: number
  /** Precisão da bisseção. Default 1e-3. */
  passoBusca?: number
}

export type SaidaPermutacao = {
  intervalo: Intervalo
  /** p bilateral para efeito zero. */
  p: number
  /** 2^(1−n): o menor p que este desenho pode devolver, com ou sem efeito. */
  pMinimo: number
  /** true quando as 2^n trocas foram enumeradas, sem sorteio no meio. */
  exato: boolean
  repeticoes: number | null
  seed: number
  numeros: Record<string, NumeroNomeado>
}

export class ErroPareado extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroPareado'
  }
}

/** Diferenças por par-turno, e a média delas. */
export function estimarPareado(pares: ParFechado[]): EfeitoPareado {
  if (!Array.isArray(pares) || pares.length === 0) {
    throw new ErroPareado('estimarPareado precisa de ao menos um par fechado')
  }

  const d = pares.map((p, i) => {
    if (
      typeof p?.ligado !== 'number' ||
      typeof p?.desligado !== 'number' ||
      !Number.isFinite(p.ligado) ||
      !Number.isFinite(p.desligado)
    ) {
      throw new ErroPareado(`par ${i} sem os dois braços em pessoa`)
    }
    return p.ligado - p.desligado
  })

  const efeito = d.reduce((s, x) => s + x, 0) / d.length

  return {
    d,
    efeito,
    pares: d.length,
    numeros: {
      clientes_a_mais: nomear(
        'clientes_a_mais',
        efeito,
        'pessoa',
        0,
        'clientes a mais por turno sorteado'
      )
    }
  }
}

// ---------------------------------------------------------------------------
// O teste em si
// ---------------------------------------------------------------------------

/**
 * p exato, enumerando as 2^n trocas de sinal.
 *
 * A estatística é a **soma** com sinal, não a média: mesmo denominador em todos
 * os padrões, uma divisão a menos por padrão, e o mesmo ordenamento.
 *
 * A enumeração anda em código de Gray: cada passo troca o sinal de uma única
 * diferença, e a soma se atualiza em uma operação em vez de n. Com n = 16 são
 * 65.536 passos por avaliação, e a bisseção do intervalo faz dezenas delas.
 */
function pExato(e: number[]): number {
  const n = e.length
  const total = 2 ** n

  let soma = 0
  for (const v of e) soma += v

  const observada = Math.abs(soma)
  // tolerância relativa: empate em ponto flutuante tem que contar como empate,
  // senão o padrão observado deixa de contar a si mesmo e o p desce do piso
  const limiar = observada - 1e-9 * Math.max(1, observada)

  let conta = Math.abs(soma) >= limiar ? 1 : 0
  let grayAnterior = 0
  let atual = soma

  for (let i = 1; i < total; i++) {
    const gray = i ^ (i >> 1)
    const mudou = gray ^ grayAnterior // exatamente um bit
    const j = Math.log2(mudou) // exato: `mudou` é potência de dois
    atual += (gray & mudou) !== 0 ? -2 * e[j] : 2 * e[j]
    grayAnterior = gray
    if (Math.abs(atual) >= limiar) conta++
  }

  return conta / total
}

/** Gerador determinístico, para o caso acima de 16 diferenças. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * p por sorteio, com `(b + 1) / (m + 1)`.
 *
 * O +1 nos dois lados não é suavização de gosto: o padrão observado é ele mesmo
 * uma das trocas possíveis, e dividir só por `m` devolve `p = 0`, que não
 * existe neste teste.
 */
function pSorteado(e: number[], repeticoes: number, seed: number): number {
  const n = e.length
  let soma = 0
  for (const v of e) soma += v
  const observada = Math.abs(soma)
  const limiar = observada - 1e-9 * Math.max(1, observada)

  const aleatorio = mulberry32(seed)
  let b = 0
  for (let r = 0; r < repeticoes; r++) {
    let s = 0
    for (let i = 0; i < n; i++) s += aleatorio() < 0.5 ? -e[i] : e[i]
    if (Math.abs(s) >= limiar) b++
  }
  return (b + 1) / (repeticoes + 1)
}

/**
 * Intervalo de confiança e p bilateral.
 *
 * O intervalo é o conjunto dos `tau` que o teste **não** rejeita ao nível
 * `1 − confianca`, achado por bisseção a partir da média observada para cada
 * lado. Com menos de 6 diferenças nenhum `tau` é rejeitado a 5% — o piso do p
 * é maior que 0,05 —, e o intervalo sai `(-Infinity, +Infinity)` por conta da
 * própria aritmética, sem guarda nenhuma no código.
 *
 * O `p` devolvido é o verdadeiro, mesmo quando o intervalo é infinito. Ver a
 * nota de divergência no topo dos testes: `p = 1` ali diria ao dono "não houve
 * efeito", que é a mensagem errada. O que houve é que o desenho não tinha como
 * responder, e quem diz isso é o `pMinimo`.
 */
export function intervaloPorPermutacao(
  d: number[],
  o: OpcoesPermutacao
): SaidaPermutacao {
  if (!Array.isArray(d) || d.length === 0) {
    throw new ErroPareado('intervaloPorPermutacao precisa de ao menos uma diferença')
  }
  for (const v of d) {
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      throw new ErroPareado(`diferença não finita: ${JSON.stringify(v)}`)
    }
  }
  if (typeof o?.confianca !== 'number' || o.confianca <= 0 || o.confianca >= 1) {
    throw new ErroPareado(`confiança fora de (0,1): ${JSON.stringify(o?.confianca)}`)
  }

  const n = d.length
  const exato = n <= MAXIMO_PARA_ENUMERAR
  const repeticoes = exato ? null : (o.repeticoes ?? 2000)
  const seed = o.seed
  const passo = o.passoBusca ?? 1e-3
  const alfa = 1 - o.confianca

  const pDe = (tau: number): number => {
    const e = d.map((x) => x - tau)
    return exato ? pExato(e) : pSorteado(e, repeticoes as number, seed)
  }

  const p = pDe(0)
  const pMinimo = pisoDoPValor(n)
  const media = d.reduce((s, x) => s + x, 0) / n

  const intervalo = acharIntervalo(pDe, media, alfa, passo, d, o.confianca)

  return {
    intervalo,
    p,
    pMinimo,
    exato,
    repeticoes,
    seed,
    numeros: nomearPermutacao(p, pMinimo, intervalo)
  }
}

/**
 * Os quatro números da permutação, da Invariante 11 da §3.4.
 *
 * **`p_do_efeito` nunca sai sem `piso_do_p`**, e por isso os dois são emitidos
 * juntos aqui e não em pontos separados: um p de 0,0625 parece quase
 * significante para quem não sabe que o piso daquele desenho era exatamente
 * 0,0625. Quem apaga um apaga o outro.
 *
 * **Extremo infinito não ganha nome**, de propósito. Abaixo de 6 diferenças a
 * bisseção devolve ±Infinity, e um nome é a licença que o template precisa para
 * imprimir o valor: nomear um infinito seria autorizar a tela a escrever "de
 * -∞ a +∞". A §3.10 já põe essa leitura em `inconclusivo`, que é a frase certa.
 * Ausente, não zero — a mesma regra da Invariante 3 da §3.10.
 */
function nomearPermutacao(
  p: number,
  pMinimo: number,
  intervalo: Intervalo
): Record<string, NumeroNomeado> {
  const numeros: Record<string, NumeroNomeado> = {
    p_do_efeito: nomear(
      'p_do_efeito',
      p,
      'probabilidade',
      3,
      'chance de ver uma diferença destas sem efeito nenhum'
    ),
    piso_do_p: nomear(
      'piso_do_p',
      pMinimo,
      'probabilidade',
      3,
      'menor p que este número de pares consegue produzir'
    )
  }

  if (Number.isFinite(intervalo.baixo) && Number.isFinite(intervalo.alto)) {
    numeros.efeito_intervalo_baixo = nomear(
      'efeito_intervalo_baixo',
      intervalo.baixo,
      'pessoa',
      1,
      'piso do efeito por turno'
    )
    numeros.efeito_intervalo_alto = nomear(
      'efeito_intervalo_alto',
      intervalo.alto,
      'pessoa',
      1,
      'teto do efeito por turno'
    )
  }

  return numeros
}

/**
 * Bisseção dos dois lados, a partir da média.
 *
 * Em `tau = media` a soma das diferenças centradas é zero, todo padrão empata e
 * `p = 1`: é o ponto mais fundo do intervalo, e o lugar certo para começar.
 */
function acharIntervalo(
  pDe: (tau: number) => number,
  media: number,
  alfa: number,
  passo: number,
  d: number[],
  confianca: number
): Intervalo {
  const escala = Math.max(
    1,
    Math.abs(media),
    Math.max(...d.map(Math.abs))
  )
  const limite = escala * 1e4

  const rejeita = (tau: number) => pDe(tau) < alfa

  const buscar = (direcao: 1 | -1): number => {
    let distancia = escala
    let fora: number | null = null
    while (distancia <= limite) {
      if (rejeita(media + direcao * distancia)) {
        fora = media + direcao * distancia
        break
      }
      distancia *= 2
    }
    if (fora === null) return direcao === 1 ? Infinity : -Infinity

    let rejeitado: number = fora
    let dentro = media
    for (let i = 0; i < 200 && Math.abs(rejeitado - dentro) > passo; i++) {
      const meio: number = (dentro + rejeitado) / 2
      if (rejeita(meio)) rejeitado = meio
      else dentro = meio
    }
    return dentro
  }

  return { baixo: buscar(-1), alto: buscar(1), confianca }
}

/**
 * Guarda-corpo de arrasto entre as semanas do par — a §3.3, medida na §3.4.
 *
 * As duas semanas de um par são consecutivas, então o que acontece na primeira
 * pode vazar para a segunda. O canal mais forte em promoção de restaurante é o
 * cliente que volta, e a escolha de medir **primeira visita** o elimina por
 * construção. Sobram boca a boca e esgotamento, que são de população.
 *
 * Como o sorteio decide ao acaso qual semana é a ligada, os pares se separam
 * sozinhos em dois grupos de ordem oposta, e o arrasto empurra os dois em
 * sentidos contrários. A conta é a diferença das duas médias, e **não custa um
 * dia a mais de coleta**.
 *
 * `diferencaDeOrdem = dLigadoPrimeiro − dDesligadoPrimeiro`. O sinal diz qual
 * canal mandou: **negativo aponta boca a boca** (a semana desligada que veio
 * depois herdou estreias que a ligada gerou); **positivo aponta esgotamento**
 * (a ligada antecipou estreias que faltaram depois).
 *
 * **Isto não é teste e não devolve `p`.** Com 8 pares cada grupo tem cerca de
 * 4, e o guarda-corpo deixa passar arrasto moderado sem piscar. Os dois lados
 * estão declarados: um guarda-corpo que derruba o nível em alguns casos limpos
 * é barato; um que prometesse detectar vazamento pequeno seria mentira.
 */
export function estimarCarryover(pares: ParFechado[], efeito: number): Carryover {
  if (!Array.isArray(pares) || pares.length === 0) {
    throw new ErroPareado('estimarCarryover precisa de ao menos um par fechado')
  }
  if (typeof efeito !== 'number' || !Number.isFinite(efeito)) {
    throw new ErroPareado(`efeito não finito: ${JSON.stringify(efeito)}`)
  }

  const media = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length
  const d = (p: ParFechado) => p.ligado - p.desligado

  const ligadoPrimeiro = pares.filter((p) => p.ligadoPrimeiro === true).map(d)
  const desligadoPrimeiro = pares.filter((p) => p.ligadoPrimeiro === false).map(d)

  // Sorteio de ordem única: com 8 pares livres isso sai 1 vez em 128. Não é
  // falha, é confissão — o estudo inteiro está confundido com a ordem no
  // tempo, e a escada da §3.7 o trata como tal.
  if (ligadoPrimeiro.length === 0 || desligadoPrimeiro.length === 0) {
    return {
      dLigadoPrimeiro: null,
      dDesligadoPrimeiro: null,
      diferencaDeOrdem: null,
      suspeito: true,
      motivo: 'ordem_unica',
      numeros: {}
    }
  }

  const a = media(ligadoPrimeiro)
  const b = media(desligadoPrimeiro)
  const diferencaDeOrdem = a - b

  // O limiar é relativo ao efeito de propósito. A pergunta não é "houve
  // arrasto", é "o arrasto explica sozinho o que estou vendo".
  const suspeito = Math.abs(diferencaDeOrdem) >= Math.abs(efeito)

  return {
    dLigadoPrimeiro: a,
    dDesligadoPrimeiro: b,
    diferencaDeOrdem,
    suspeito,
    motivo: suspeito ? 'diferenca_supera_efeito' : null,
    // `diferenca_de_ordem` tem nome, mas **só sai quando `suspeito`**. Em
    // leitura limpa o valor seria convite a interpretar ruído de um
    // guarda-corpo que a própria §3.4 declara fraco; quando a bandeira sobe,
    // ele deixa de ser ruído e passa a ser a justificativa da queda de nível.
    //
    // A regra de companhia vem junto, e é a mesma do `p`: este número nunca
    // aparece sem `efeito_pareado` no mesmo texto. A afirmação é relativa —
    // o que importa não é o vazamento ter dado 4,2 pessoas, é ele ser do
    // tamanho do resultado que está explicando. Sozinho, não quer dizer nada.
    numeros: suspeito
      ? {
          diferenca_de_ordem: nomear(
            'diferenca_de_ordem',
            diferencaDeOrdem,
            'pessoa',
            1,
            'quanto a ordem dos turnos explica, do tamanho do efeito'
          )
        }
      : {}
  }
}
