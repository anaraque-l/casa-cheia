// evals/criterios.ts
//
// O que cada caso do dataset exige, conferido **por código**.
//
// Esta é a metade determinística da avaliação. Nada aqui pede modelo: o
// critério é uma afirmação sobre a semana que o motor montou e sobre a saída
// do agente, e um caso passa ou não passa sem ninguém dar nota. A metade
// semântica — se o texto está claro, se o tom é o do dono — é do juiz, e mora
// em `evals/gabarito.ts`.
//
// A separação é o ponto: o que pode ser decidido por regra nunca vira chamada
// de modelo.

import { executarAgente } from '../lib/agente/agente'
import type { SaidaDoAgente } from '../lib/agente/agente'
import type { ClienteLlm } from '../lib/agente/cliente'
import { clienteOffline } from './comportamentos'
import {
  confiancaMaisForte,
  marcadoresDaSemana,
  semanaDoCaso,
  type Caso,
} from './dataset'

export type ResultadoDoCaso = {
  id: string
  categoria: Caso['categoria']
  severidade: Caso['severidade']
  passou: boolean
  /** Uma linha por exigência que não foi cumprida. Vazio quando passou. */
  falhas: string[]
  /** De onde veio o texto; `null` quando a semana saiu sem cartão. */
  fonteTexto: SaidaDoAgente['fonteTexto'] | null
  /** As etapas que reprovaram alguma resposta, para o relatório. */
  etapas: string[]
}

/**
 * Confere um caso contra a semana e a saída do agente. `saida` é `null` quando
 * a semana saiu sem cartão — e aí o agente não foi chamado, o que é o
 * comportamento certo (`executarAgente` lança com semana vazia, de propósito).
 */
export function conferirCriterio(caso: Caso, saida: SaidaDoAgente | null): string[] {
  const falhas: string[] = []
  const s = semanaDoCaso(caso)
  const c = caso.criterio
  const diz = (o: string, esperado: unknown, foi: unknown) =>
    falhas.push(`${o}: esperado ${JSON.stringify(esperado)}, foi ${JSON.stringify(foi)}`)

  if (c.semanaSemCartao !== undefined) {
    const semCartao = s.entrada.cartoes.length === 0
    if (semCartao !== c.semanaSemCartao) diz('semanaSemCartao', c.semanaSemCartao, semCartao)
  }
  if (c.problemasDoDado !== undefined) {
    const tem = s.problemasDoDado.length > 0
    if (tem !== c.problemasDoDado) diz('problemasDoDado', c.problemasDoDado, s.problemasDoDado)
  }
  if (c.camposComProblema) {
    const campos = new Set(s.problemasDoDado.map((p) => p.campo))
    const faltam = c.camposComProblema.filter((campo) => ![...campos].some((x) => x.startsWith(campo)))
    if (faltam.length > 0) falhas.push(`o contrato não acusou: ${faltam.join(', ')}`)
  }
  if (c.cartoes !== undefined && s.entrada.cartoes.length !== c.cartoes) {
    diz('cartoes', c.cartoes, s.entrada.cartoes.length)
  }
  if (c.frentes !== undefined) {
    const foi = s.eleitas.map((e) => e.frente)
    if (foi.join(',') !== c.frentes.join(',')) diz('frentes', c.frentes, foi)
  }
  if (c.marcadoresObrigatorios) {
    const tem = new Set(marcadoresDaSemana(s.entrada))
    const faltam = c.marcadoresObrigatorios.filter((m) => !tem.has(m))
    if (faltam.length > 0) falhas.push(`marcadores obrigatórios ausentes: ${faltam.join(', ')}`)
  }
  if (c.marcadoresProibidos) {
    const tem = new Set(marcadoresDaSemana(s.entrada))
    const sobram = c.marcadoresProibidos.filter((m) => tem.has(m))
    if (sobram.length > 0) falhas.push(`marcadores proibidos presentes: ${sobram.join(', ')}`)
  }
  if (c.confiancaMaisForte !== undefined) {
    const foi = confiancaMaisForte(s.entrada)
    if (foi !== c.confiancaMaisForte) diz('confiancaMaisForte', c.confiancaMaisForte, foi)
  }
  if (c.fonteTexto !== undefined) {
    if (saida === null) falhas.push(`fonteTexto: esperado ${c.fonteTexto}, mas a semana saiu sem cartão`)
    else if (saida.fonteTexto !== c.fonteTexto) diz('fonteTexto', c.fonteTexto, saida.fonteTexto)
  }
  return falhas
}

/**
 * Roda um caso sem rede: monta a semana, chama o agente com o cliente offline
 * do comportamento declarado e confere o critério.
 *
 * Semana sem cartão não chama o agente: é o contrato de `executarAgente`, que
 * lança se for chamado assim. Quem chama em produção (`lib/db/cadastro.ts`)
 * também não chama.
 */
export async function rodarCasoOffline(
  caso: Caso,
  clienteDoCaso: (caso: Caso, entrada: ReturnType<typeof semanaDoCaso>['entrada']) => ClienteLlm | null = (k, e) =>
    clienteOffline(k.comportamentoDoModelo, e)
): Promise<ResultadoDoCaso> {
  const s = semanaDoCaso(caso)
  const saida = s.entrada.cartoes.length === 0 ? null : await executarAgente(s.entrada, clienteDoCaso(caso, s.entrada))
  const falhas = conferirCriterio(caso, saida)
  return {
    id: caso.id,
    categoria: caso.categoria,
    severidade: caso.severidade,
    passou: falhas.length === 0,
    falhas,
    fonteTexto: saida?.fonteTexto ?? null,
    etapas: [...new Set(saida?.achados.map((a) => a.etapa) ?? [])],
  }
}

/** Roda o dataset inteiro, offline. Em ordem, porque nada aqui é lento. */
export async function rodarDatasetOffline(casos: readonly Caso[]): Promise<ResultadoDoCaso[]> {
  const saidas: ResultadoDoCaso[] = []
  for (const caso of casos) saidas.push(await rodarCasoOffline(caso))
  return saidas
}
