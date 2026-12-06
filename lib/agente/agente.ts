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
import { MARCADOR, RespostaAgente, filtrarPelaOrdem, travarNumeros } from './schema'
import { travasDoCartao, vereditoSemDado } from './travas'

export type EtapaDoAchado = 'modelo' | 'esquema' | 'ordem' | 'trava' | 'fichas' | 'revisor'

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
}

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

/**
 * Roda o agente. `cliente` nulo é o caminho do reserva, sem rede.
 *
 * @throws {ErroReserva} quando o texto reserva reprova — defeito de código,
 * nunca algo para mostrar ao dono.
 */
export async function executarAgente(
  entrada: EntradaDoAgente,
  cliente: ClienteLlm | null
): Promise<SaidaDoAgente> {
  if (entrada.cartoes.length === 0) {
    // Semana sem frente eleita (§4.7, "não mexer esta semana"): não há o que
    // escrever, e o esquema exige ao menos um cartão. Quem chama não grava nada.
    throw new Error('executarAgente chamado com semana sem frente eleita')
  }
  const hash = hashDaEntrada(entrada)
  const achados: Achado[] = []
  let chamadas = 0
  let descartados: number[] = []

  if (cliente) {
    let anterior: { resposta: string; achados: string[] } | undefined
    for (let tentativa = 1; tentativa <= 2; tentativa++) {
      let bruto: string
      try {
        chamadas++
        bruto = await cliente.responder(montarPedido(entrada, anterior))
      } catch (e) {
        const detalhe = e instanceof ErroDoModelo ? `${e.tipo}${e.status ? ` ${e.status}` : ''}: ${e.message}` : String(e)
        achados.push({ etapa: 'modelo', ordem: null, detalhe })
        break
      }
      const r = conferirResposta(bruto, entrada)
      descartados = [...descartados, ...r.descartados]
      if (r.ok) {
        return {
          diagnostico: r.diagnostico,
          cartoes: r.cartoes,
          fonteTexto: 'modelo',
          modelo: cliente.modelo,
          versaoPrompt: VERSAO_PROMPT,
          versaoMotor: VERSAO_MOTOR,
          hashEntrada: hash,
          chamadasAoModelo: chamadas,
          achados,
          descartados,
        }
      }
      achados.push(...r.achados)
      anterior = { resposta: bruto, achados: r.achados.map(linhaDoAchado) }
    }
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
  }
}
