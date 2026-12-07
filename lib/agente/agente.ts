// lib/agente/agente.ts
//
// O laço de duas tentativas (§6.3, §6.4).
//
// Cada resposta passa por quatro portas, nesta ordem: esquema → trava de
// números → fichas → revisor. Os achados das quatro são juntados, não param
// na primeira, porque a segunda tentativa recebe **todos**. Reprovou duas
// vezes, entra o texto reserva, que passa pelas mesmas quatro portas.
//
// O cliente do modelo entra por parâmetro. Sem cliente, o agente vai direto ao
// reserva — é o padrão de `scripts/pre-calcular.ts`. Falha do modelo (chave
// vazia, 400, 429, rede, recusa) também vai direto ao reserva, sem gastar a
// segunda tentativa: a segunda é para corrigir conteúdo, não para insistir
// num serviço fora do ar.

import type { NumeroNomeado } from '../motor/tipos'
import type { Autonomia, Frente } from '../motor/semana'
import type { ClienteLlm } from './cliente'
import { ErroDoModelo } from './cliente'
import { createHash } from 'node:crypto'
import { VERSAO_MOTOR, VERSAO_PROMPT } from './config'
import type { Ficha } from './fichas'
import { validarCitacoes } from './fichas'
import type { CartaoDaEntrada, EntradaDoAgente, Variante } from './prompt'
import { dicionarioDoDiagnostico, montarPedido } from './prompt'
import { REGRA_DO_MOTOR } from './regras'
import { textoReserva } from './reserva'
import { revisarFrase } from './revisor'
import { aplicarPedidoDoModelo } from './humano'
import { julgar } from './juiz'
import type { Veredito } from './juiz'
import { MARCADOR, RespostaAgente, filtrarPelaOrdem, travarNumeros } from './schema'
import { travasDoCartao, vereditoSemDado } from './travas'

export type EtapaDoAchado = 'modelo' | 'esquema' | 'ordem' | 'trava' | 'fichas' | 'revisor' | 'juiz'

export type Achado = {
  etapa: EtapaDoAchado
  /** O cartão do achado; `null` para o diagnóstico ou a resposta inteira. */
  ordem: number | null
  detalhe: string
}

export type CartaoPronto = {
  ordem: number
  frente: Frente
  autonomia: Autonomia
  titulo: string
  /** Já com os números do motor no lugar dos marcadores. */
  fraseAbertura: string
  fichasCitadas: string[]
  /** Os nomes dos marcadores usados no título e na frase. */
  numerosCitados: string[]
  /** O dicionário inteiro do cartão, para a tela e para o banco. */
  numeros: Record<string, NumeroNomeado>
  regraDoMotor: string
  /** A situação da frente que o motor viu, para os textos fixos do "saiba mais". */
  variante: Variante
}

export type SaidaDoAgente = {
  diagnostico: string
  cartoes: CartaoPronto[]
  fonteTexto: 'modelo' | 'reserva'
  /** O modelo que escreveu; `null` no reserva. */
  modelo: string | null
  versaoPrompt: string
  /** A versão do motor e o hash da entrada: refazem o cartão do mesmo dado. */
  versaoMotor: string
  hashEntrada: string
  /** Quantas vezes o modelo foi chamado: 0, 1 ou 2. */
  chamadasAoModelo: number
  /** Tudo o que reprovou, das duas tentativas, para o log. */
  achados: Achado[]
  /** Cartões com ordem que o motor não elegeu, descartados e registrados. */
  descartados: number[]
  /** A nota do juiz ao texto que ficou; `null` sem juiz ou no reserva. */
  notaDoJuiz: NotaDoJuiz | null
  /** Uma por execução de IA, para a tabela `ai_runs`: o escritor e cada chamada ao juiz. */
  execucoes: ExecucaoDeIa[]
}

/**
 * O que a observabilidade guarda de cada execução. Sem texto: o `detalhe` é o
 * resumo dos achados, e quem grava corta em 500 caracteres.
 * - sucesso: ficou o texto do modelo (escritor) ou o juiz respondeu.
 * - fallback: o escritor caiu no reserva porque o texto não passou, ou não havia modelo.
 * - erro: a chamada falhou do lado da API (o escritor também cai no reserva).
 */
export type ExecucaoDeIa = {
  agente: 'escritor' | 'juiz'
  modelo: string | null
  versaoPrompt: string
  latenciaMs: number
  status: 'sucesso' | 'fallback' | 'erro'
  chamadas: number
  notaMedia: number | null
  detalhe: string | null
  /** O hash da entrada do motor: liga a execução à semana que ela escreveu. */
  hashEntrada: string
  /** Tokens somados das chamadas que responderam. `null` quando o cliente não conta. */
  tokensEntrada: number | null
  tokensSaida: number | null
}

export type NotaDoJuiz = { modelo: string; media: number; piso: number; aprovado: boolean }

/** Defeito de código: o texto reserva não passou nas travas. */
export class ErroReserva extends Error {
  constructor(achados: Achado[]) {
    super(
      'o texto reserva reprovou nas travas: ' +
        achados.map((a) => `[${a.etapa}${a.ordem ? ` ${a.ordem}` : ''}] ${a.detalhe}`).join('; ')
    )
    this.name = 'ErroReserva'
  }
}

function marcadoresDe(texto: string): string[] {
  return [...texto.matchAll(MARCADOR)].map((m) => m[1])
}

/** Trava um texto contra um dicionário, sem lançar com dicionário vazio. */
function travar(
  texto: string,
  dicionario: Record<string, NumeroNomeado>
): { ok: true; texto: string } | { ok: false; detalhe: string } {
  if (Object.keys(dicionario).length === 0 && marcadoresDe(texto).length > 0) {
    return { ok: false, detalhe: `marcador num texto sem números do motor: ${marcadoresDe(texto).join(', ')}` }
  }
  const r = travarNumeros(texto, dicionario)
  return r.ok ? { ok: true, texto: r.texto } : { ok: false, detalhe: `${r.motivo}: ${r.detalhe}` }
}

type Conferida =
  | { ok: true; diagnostico: string; cartoes: CartaoPronto[]; descartados: number[] }
  | { ok: false; achados: Achado[]; descartados: number[] }

/** As quatro portas. Devolve a semana pronta, ou todos os achados. */
export function conferirResposta(bruto: unknown, entrada: EntradaDoAgente): Conferida {
  const achados: Achado[] = []

  // 1. Esquema
  let json: unknown = bruto
  if (typeof bruto === 'string') {
    try {
      json = JSON.parse(bruto)
    } catch {
      return { ok: false, achados: [{ etapa: 'esquema', ordem: null, detalhe: 'a resposta não é JSON' }], descartados: [] }
    }
  }
  const esquema = RespostaAgente.safeParse(json)
  if (!esquema.success) {
    return {
      ok: false,
      achados: esquema.error.issues.map((i) => ({
        etapa: 'esquema' as const,
        ordem: null,
        detalhe: `${i.path.join('.') || 'resposta'}: ${i.message}`,
      })),
      descartados: [],
    }
  }
  const resposta = esquema.data

  const { cartoes, descartados } = filtrarPelaOrdem(resposta, entrada.cartoes.map((c) => c.ordem))
  for (const ordem of descartados) {
    achados.push({ etapa: 'ordem', ordem, detalhe: `cartão de ordem ${ordem} não foi eleito pelo motor, ou veio repetido` })
  }

  const prontos: CartaoPronto[] = []
  const citadasNaSemana = new Map<string, Ficha>()

  for (const pedido of entrada.cartoes) {
    const c = cartoes.find((x) => x.ordem === pedido.ordem)
    if (!c) {
      achados.push({ etapa: 'ordem', ordem: pedido.ordem, detalhe: `falta o cartão de ordem ${pedido.ordem}` })
      continue
    }
    const antes = achados.length
    const pronto = conferirCartao(c, pedido, achados)
    if (pronto && achados.length === antes) {
      prontos.push(pronto)
      for (const id of c.fichas_citadas) {
        const f = pedido.fichas.find((x) => x.id === id)
        if (f) citadasNaSemana.set(id, f)
      }
    }
  }

  // O diagnóstico passa pelas mesmas portas, contra o dicionário da semana e
  // as fichas que os cartões aprovados citaram.
  let diagnostico = ''
  const dDiag = dicionarioDoDiagnostico(entrada)
  const t = travar(resposta.diagnostico, dDiag)
  if (!t.ok) achados.push({ etapa: 'trava', ordem: null, detalhe: `diagnóstico: ${t.detalhe}` })
  else diagnostico = t.texto
  const zeradosNoDiag = zerados(marcadoresDe(resposta.diagnostico), dDiag)
  if (zeradosNoDiag.length > 0) {
    achados.push({ etapa: 'trava', ordem: null, detalhe: `diagnóstico: ${MOTIVO_ZERO(zeradosNoDiag)}` })
  }
  for (const v of vereditoSemDado(resposta.diagnostico, dDiag)) {
    achados.push({ etapa: 'trava', ordem: null, detalhe: `diagnóstico: veredito "${v}" sem o motor ter dado veredito` })
  }
  if (citadasNaSemana.size > 0) {
    const rev = revisarFrase(resposta.diagnostico, [...citadasNaSemana.values()])
    for (const a of rev.achados.filter((x) => x.motivo !== 'sem_lastro')) {
      achados.push({ etapa: 'revisor', ordem: null, detalhe: `diagnóstico: ${a.motivo} ("${a.trecho}")` })
    }
  }

  if (achados.length > 0) return { ok: false, achados, descartados }
  return { ok: true, diagnostico, cartoes: prontos, descartados }
}

/**
 * "Há 0 clientes com cartela começada" passa por todas as travas: o número é
 * do motor e está certo. Mas para o dono é frase vazia. Marcador que vale zero
 * não entra no texto; o que não há se diz em palavras.
 */
function zerados(marcadores: readonly string[], dicionario: Record<string, NumeroNomeado>): string[] {
  return marcadores.filter((n) => dicionario[n]?.valor === 0)
}

const MOTIVO_ZERO = (nomes: readonly string[]) =>
  `marcador que vale zero citado como número: ${nomes.join(', ')}. Diga em palavras o que ainda não há, sem o número.`

function conferirCartao(
  c: RespostaAgente['cartoes'][number],
  pedido: CartaoDaEntrada,
  achados: Achado[]
): CartaoPronto | null {
  const ordem = pedido.ordem
  const achar = (etapa: EtapaDoAchado, detalhe: string) => achados.push({ etapa, ordem, detalhe })
  // O modelo pode pedir o dono; a autonomia só sobe (lib/agente/humano.ts).
  const { autonomia } = aplicarPedidoDoModelo({ autonomia: pedido.autonomia, motivos: [] }, c.pedir_dono)

  // 2. Trava de números, no título e na frase
  const titulo = travar(c.titulo, pedido.numeros)
  if (!titulo.ok) achar('trava', `título: ${titulo.detalhe}`)
  const frase = travar(c.frase_abertura, pedido.numeros)
  if (!frase.ok) achar('trava', `frase: ${frase.detalhe}`)

  const usados = [...new Set([...marcadoresDe(c.titulo), ...marcadoresDe(c.frase_abertura)])]
  const declarados = new Set(c.numeros_citados)
  const naoDeclarados = usados.filter((n) => !declarados.has(n))
  if (naoDeclarados.length > 0) achar('trava', `marcador usado e não declarado em numeros_citados: ${naoDeclarados.join(', ')}`)
  const fantasmas = c.numeros_citados.filter((n) => !(n in pedido.numeros))
  if (fantasmas.length > 0) achar('trava', `numeros_citados fora do dicionário do motor: ${fantasmas.join(', ')}`)
  const zeradosNoCartao = zerados(usados, pedido.numeros)
  if (zeradosNoCartao.length > 0) achar('trava', MOTIVO_ZERO(zeradosNoCartao))

  // As travas da §7.1 e da §7.2 que cabem no cartão (lib/agente/travas.ts).
  for (const m of travasDoCartao({
    frente: pedido.frente,
    autonomia,
    titulo: c.titulo,
    fraseComMarcador: c.frase_abertura,
    numeros: pedido.numeros,
  })) {
    achar('trava', m)
  }

  // 3. Fichas
  const veredito = validarCitacoes({ frentes: [pedido.frente], fichasCitadas: c.fichas_citadas }, pedido.fichas)
  for (const m of veredito.motivos) achar('fichas', m)

  // 4. Revisor, na frase com marcador: o marcador é o que diz que o tamanho
  // veio do motor. Sem ficha válida citada não há contra o que revisar, e o
  // validador acima já reprovou.
  const citadas = pedido.fichas.filter((f) => c.fichas_citadas.includes(f.id))
  if (citadas.length > 0) {
    for (const texto of [c.titulo, c.frase_abertura]) {
      for (const a of revisarFrase(texto, citadas, pedido.numeros).achados) {
        achar('revisor', `${a.motivo} ("${a.trecho}")`)
      }
    }
  }

  if (!titulo.ok || !frase.ok) return null
  return {
    ordem,
    frente: pedido.frente,
    autonomia,
    titulo: titulo.texto,
    fraseAbertura: frase.texto,
    fichasCitadas: [...c.fichas_citadas],
    numerosCitados: usados,
    numeros: pedido.numeros,
    regraDoMotor: REGRA_DO_MOTOR[pedido.frente],
    variante: pedido.variante,
  }
}

/**
 * O hash do que o motor entregou ao agente: frentes, variantes, números e
 * fichas. Mesmo dado e mesma versão do motor dão o mesmo hash; é a prova de
 * que um cartão gravado se refaz.
 */
export function hashDaEntrada(entrada: EntradaDoAgente): string {
  return createHash('sha256').update(JSON.stringify(entrada)).digest('hex')
}

function linhaDoAchado(a: Achado): string {
  return `${a.ordem === null ? 'diagnóstico ou resposta' : `cartão ${a.ordem}`} (${a.etapa}): ${a.detalhe}`
}

/** O máximo de chamadas ao escritor. Com juiz, uma a mais, para a correção dele. */
const TENTATIVAS = { semJuiz: 2, comJuiz: 3 } as const

type Candidata = { diagnostico: string; cartoes: CartaoPronto[]; nota: NotaDoJuiz }

function melhor(a: Candidata | null, b: Candidata): Candidata {
  if (!a) return b
  if (b.nota.media !== a.nota.media) return b.nota.media > a.nota.media ? b : a
  return b.nota.piso > a.nota.piso ? b : a
}

/**
 * Roda o agente. `cliente` nulo é o caminho do reserva, sem rede.
 *
 * Com `juiz`, o texto que passa nas travas ainda vai ao juiz. Se ele não
 * aprova, o escritor recebe as correções e tenta de novo; fica o texto de
 * maior nota entre os que passaram nas travas. O juiz nunca libera texto que
 * as travas reprovaram, e falha do juiz não derruba o texto: fica registrada.
 *
 * @throws {ErroReserva} quando o texto reserva reprova — defeito de código,
 * nunca algo para mostrar ao dono.
 */
export async function executarAgente(
  entrada: EntradaDoAgente,
  cliente: ClienteLlm | null,
  opcoes: { juiz?: ClienteLlm | null } = {}
): Promise<SaidaDoAgente> {
  if (entrada.cartoes.length === 0) {
    // Semana sem frente eleita (§4.7, "não mexer esta semana"): não há o que
    // escrever, e o esquema exige ao menos um cartão. Quem chama não grava nada.
    throw new Error('executarAgente chamado com semana sem frente eleita')
  }
  const hash = hashDaEntrada(entrada)
  const achados: Achado[] = []
  const juiz = opcoes.juiz ?? null
  let chamadas = 0
  let descartados: number[] = []
  let escolhida: Candidata | null = null
  const juizes: ExecucaoDeIa[] = []
  let msEscritor = 0
  let tokens: { entrada: number; saida: number } | null = null
  const somarUso = (c: ClienteLlm) => {
    const u = c.ultimoUso?.()
    if (u) tokens = { entrada: (tokens?.entrada ?? 0) + u.entrada, saida: (tokens?.saida ?? 0) + u.saida }
  }
  const usoDoJuiz = (j: ClienteLlm) => {
    const u = j.ultimoUso?.()
    return { tokensEntrada: u?.entrada ?? null, tokensSaida: u?.saida ?? null }
  }
  const agora = () => performance.now()
  const execucaoDoEscritor = (status: ExecucaoDeIa['status']): ExecucaoDeIa => ({
    agente: 'escritor',
    modelo: cliente?.modelo ?? null,
    versaoPrompt: VERSAO_PROMPT,
    latenciaMs: Math.round(msEscritor),
    status,
    chamadas,
    notaMedia: null,
    detalhe: achados.length ? achados.map(linhaDoAchado).join(' · ') : null,
    hashEntrada: hash,
    tokensEntrada: tokens?.entrada ?? null,
    tokensSaida: tokens?.saida ?? null,
  })

  const saidaDoModelo = (c: { diagnostico: string; cartoes: CartaoPronto[] }, nota: NotaDoJuiz | null): SaidaDoAgente => ({
    diagnostico: c.diagnostico,
    cartoes: c.cartoes,
    fonteTexto: 'modelo',
    modelo: cliente!.modelo,
    versaoPrompt: VERSAO_PROMPT,
    versaoMotor: VERSAO_MOTOR,
    hashEntrada: hash,
    chamadasAoModelo: chamadas,
    achados,
    descartados,
    notaDoJuiz: nota,
    execucoes: [execucaoDoEscritor('sucesso'), ...juizes],
  })

  if (cliente) {
    let anterior: { resposta: string; achados: string[] } | undefined
    const maximo = juiz ? TENTATIVAS.comJuiz : TENTATIVAS.semJuiz
    for (let tentativa = 1; tentativa <= maximo; tentativa++) {
      let bruto: string
      const inicio = agora()
      try {
        chamadas++
        bruto = await cliente.responder(montarPedido(entrada, anterior))
        msEscritor += agora() - inicio
        somarUso(cliente)
      } catch (e) {
        msEscritor += agora() - inicio
        const detalhe = e instanceof ErroDoModelo ? `${e.tipo}${e.status ? ` ${e.status}` : ''}: ${e.message}` : String(e)
        achados.push({ etapa: 'modelo', ordem: null, detalhe })
        break
      }
      const r = conferirResposta(bruto, entrada)
      descartados = [...descartados, ...r.descartados]
      if (!r.ok) {
        achados.push(...r.achados)
        anterior = { resposta: bruto, achados: r.achados.map(linhaDoAchado) }
        continue
      }
      if (!juiz) return saidaDoModelo(r, null)

      let v: Veredito
      const inicioJuiz = agora()
      try {
        v = await julgar(juiz, entrada, r)
      } catch (e) {
        const detalhe = `o juiz falhou: ${e instanceof Error ? e.message : String(e)}`
        juizes.push({ agente: 'juiz', modelo: juiz.modelo, versaoPrompt: VERSAO_PROMPT, latenciaMs: Math.round(agora() - inicioJuiz), status: 'erro', chamadas: 1, notaMedia: null, detalhe, hashEntrada: hash, tokensEntrada: null, tokensSaida: null })
        achados.push({ etapa: 'juiz', ordem: null, detalhe })
        return saidaDoModelo(escolhida ?? r, escolhida?.nota ?? null)
      }
      juizes.push({
        agente: 'juiz',
        modelo: juiz.modelo,
        versaoPrompt: VERSAO_PROMPT,
        latenciaMs: Math.round(agora() - inicioJuiz),
        status: 'sucesso',
        chamadas: 1,
        notaMedia: v.media,
        detalhe: v.aprovado ? null : v.correcoes.join(' | ') || null,
        hashEntrada: hash,
        ...usoDoJuiz(juiz),
      })
      const nota: NotaDoJuiz = { modelo: juiz.modelo, media: v.media, piso: v.piso, aprovado: v.aprovado }
      escolhida = melhor(escolhida, { diagnostico: r.diagnostico, cartoes: r.cartoes, nota })
      if (v.aprovado) return saidaDoModelo(escolhida, escolhida.nota)
      achados.push({ etapa: 'juiz', ordem: null, detalhe: `média ${v.media}, piso ${v.piso}: ${v.correcoes.join(' | ')}` })
      anterior = {
        resposta: bruto,
        achados: v.correcoes.map((c) => `qualidade: ${c}`),
      }
    }
    if (escolhida) return saidaDoModelo(escolhida, escolhida.nota)
  }

  const reserva = conferirResposta(textoReserva(entrada), entrada)
  if (!reserva.ok) throw new ErroReserva(reserva.achados)
  return {
    diagnostico: reserva.diagnostico,
    cartoes: reserva.cartoes,
    fonteTexto: 'reserva',
    modelo: null,
    versaoPrompt: VERSAO_PROMPT,
    versaoMotor: VERSAO_MOTOR,
    hashEntrada: hash,
    chamadasAoModelo: chamadas,
    achados,
    descartados,
    notaDoJuiz: null,
    execucoes: [
      execucaoDoEscritor(achados.some((a) => a.etapa === 'modelo') ? 'erro' : 'fallback'),
      ...juizes,
    ],
  }
}
