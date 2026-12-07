// scripts/medir-escritor.ts
//
// Mede o escritor dos cartões com o modelo de verdade e a configuração do
// link (tempo limite e novas tentativas do link, sem juiz). Para cada casa,
// roda `executarAgente` como o cadastro roda e anota: se ficou o texto do
// modelo ou o reserva, em que trava reprovou, quanto cada chamada levou e o
// que o modelo escreveu nas tentativas que reprovaram.
//
// Duas listas de casas:
// - `exemplo`: as quatro casas sintéticas das telas.
// - `variadas`: casas que as quatro não cobrem — a casa nova do link (com
//   ticket e margem diferentes), casa sem horário vazio, cartela sem ninguém
//   perto do prêmio, casa sem histórico medido, ticket por comanda.
//
// Não grava nada no banco de verdade: a casa nova é cadastrada num PGlite em
// memória, só para a entrada sair do mesmo caminho do link.
//
//   npx tsx --env-file=.env.local scripts/medir-escritor.ts --casas exemplo --vezes 3 --saida <arquivo.md>
//   npx tsx --env-file=.env.local scripts/medir-escritor.ts --casas variadas --vezes 1 --saida <arquivo.md>
//
// Gasta até 2 chamadas por casa e por vez (mais 1 nova tentativa em 429/503).
// Para de vez se dois 429 seguidos sobreviverem às novas tentativas.

import { writeFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { conferirResposta, executarAgente } from '../lib/agente/agente'
import type { SaidaDoAgente } from '../lib/agente/agente'
import { clienteDoModelo, TEMPO_LIMITE_NO_LINK_MS, TENTATIVAS_NO_LINK } from '../lib/agente/cliente'
import type { ClienteLlm } from '../lib/agente/cliente'
import { modeloDoAgente } from '../lib/agente/config'
import type { EntradaDoAgente } from '../lib/agente/prompt'
import { lerDadosDaCasa, montarSemana } from '../lib/agente/semana-da-casa'
import type { DadosDaCasa } from '../lib/agente/semana-da-casa'
import { cadastrarCasa } from '../lib/db/cadastro'
import { casaPorSlug } from '../lib/db/leitura'
import { aplicarMigrations, semearCasas } from './seed'
import { casasDeExemplo, HOJE } from '../tests/agente/semana-de-exemplo'

const SEMANA = '2026-W49'

function valorDe(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome)
  return i >= 0 ? args[i + 1] : undefined
}

/** As casas que as quatro de exemplo não cobrem, todas sintéticas. */
export async function casasVariadas(): Promise<Record<string, EntradaDoAgente>> {
  const ex = casasDeExemplo()
  const saida: Record<string, EntradaDoAgente> = {}
  const porDados = (nome: string, d: DadosDaCasa) => {
    saida[nome] = montarSemana(d, HOJE).entrada
  }

  // Cantina com o salão cheio em todo horário: não há horário vazio.
  const semVazio = structuredClone(ex.cantina)
  semVazio.horarios.mapa = semVazio.horarios.mapa.map((m) => ({ ...m, checkins: 200 }))
  porDados('cantina-sem-horario-vazio', semVazio)

  // Cantina com a cartela parada no começo: ninguém a um selo do prêmio.
  const semPerto = structuredClone(ex.cantina)
  semPerto.cartela!.distribuicao = [
    { selos: 1, clientes: 80 },
    { selos: 2, clientes: 30 },
    { selos: 3, clientes: 6 },
  ]
  porDados('cantina-sem-perto-do-premio', semPerto)

  // Bistrô sem histórico medido e com ticket por comanda: a conta do
  // benefício não sai.
  const comanda = structuredClone(ex.bistro)
  comanda.historico = []
  comanda.ticket = { valor: comanda.ticket!.valor * 2, unidade: 'comanda' }
  porDados('bistro-comanda-sem-historico', comanda)

  // A casa nova do link, cadastrada como a tela cadastra. Ticket e margem
  // não mudam a entrada da primeira semana (nenhuma frente eleita usa os
  // dois), então um perfil basta.
  const db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
  for (const [nome, ticket, margemPct] of [
    ['casa-nova-do-link', 48, 31],
  ] as const) {
    const slug = await cadastrarCasa(db, { nome: `Casa de teste ${nome}`, ticket, margemPct }, SEMANA, HOJE, null)
    const casa = (await casaPorSlug(db, slug))!
    saida[nome] = montarSemana(await lerDadosDaCasa(db, casa, SEMANA), HOJE).entrada
  }
  await db.close()
  return saida
}

function casasDeExemploMontadas(): Record<string, EntradaDoAgente> {
  return Object.fromEntries(
    Object.entries(casasDeExemplo()).map(([n, d]) => [n, montarSemana(d, HOJE).entrada])
  )
}

/** Envolve o cliente para medir cada chamada e guardar o que veio. */
function cronometrado(c: ClienteLlm) {
  const chamadas: { ms: number; bruto: string | null; erro: string | null }[] = []
  const cliente: ClienteLlm = {
    modelo: c.modelo,
    ultimoUso: c.ultimoUso,
    async responder(pedido) {
      const t0 = performance.now()
      try {
        const bruto = await c.responder(pedido)
        chamadas.push({ ms: performance.now() - t0, bruto, erro: null })
        return bruto
      } catch (e) {
        chamadas.push({ ms: performance.now() - t0, bruto: null, erro: e instanceof Error ? e.message : String(e) })
        throw e
      }
    },
  }
  return { cliente, chamadas }
}

const esperar = (ms: number) => new Promise((ok) => setTimeout(ok, ms))
const seg = (ms: number) => Math.round(ms / 100) / 10

function percentil(v: number[], q: number): number {
  if (v.length === 0) return 0
  const o = [...v].sort((a, b) => a - b)
  return o[Math.min(o.length - 1, Math.ceil(q * o.length) - 1)]
}

/** O texto de uma resposta bruta, legível, mesmo que tenha reprovado. */
function textoBruto(bruto: string): string[] {
  try {
    const r = JSON.parse(bruto) as { diagnostico?: string; cartoes?: { ordem: number; titulo: string; frase_abertura: string; fichas_citadas: string[] }[] }
    return [
      `> ${r.diagnostico ?? '(sem diagnóstico)'}`,
      ...(r.cartoes ?? []).map((c) => `- (${c.ordem}) **${c.titulo}** — ${c.frase_abertura} [${c.fichas_citadas.join(', ')}]`),
    ]
  } catch {
    return ['```', bruto.slice(0, 600), '```']
  }
}

async function principal(args: string[]) {
  const modelo = modeloDoAgente()
  if (!modelo) throw new Error('pede MODELO_AGENTE')
  const vezes = Number(valorDe(args, '--vezes') ?? 1)
  const qual = valorDe(args, '--casas') ?? 'exemplo'
  const pausaMs = Number(valorDe(args, '--pausa') ?? 6000)
  const casas = qual === 'variadas' ? await casasVariadas() : casasDeExemploMontadas()

  const l: string[] = []
  const total = { execucoes: 0, modelo: 0, reserva: 0, chamadas: 0, primeiraPassou: 0, erroDeApi: 0 }
  const porEtapa: Record<string, number> = {}
  const msChamada: number[] = []
  const msExecucao: number[] = []
  let quatrocentosVinteENove = 0

  for (const [nome, entrada] of Object.entries(casas)) {
    const frentes = entrada.cartoes.map((c) => `${c.ordem}:${c.variante}/${c.autonomia}`).join(' ')
    if (entrada.cartoes.length === 0) {
      console.log(`${nome}: sem frente eleita, o escritor não é chamado`)
      l.push(`### ${nome}`, '', 'Sem frente eleita: o escritor não é chamado.', '')
      continue
    }
    for (let i = 1; i <= vezes; i++) {
      const base = clienteDoModelo(modelo, process.env, { tempoLimiteMs: TEMPO_LIMITE_NO_LINK_MS, ...TENTATIVAS_NO_LINK })
      const { cliente, chamadas } = cronometrado(base)
      const t0 = performance.now()
      const s: SaidaDoAgente = await executarAgente(entrada, cliente)
      const ms = performance.now() - t0
      msExecucao.push(ms)
      for (const c of chamadas) msChamada.push(c.ms)
      total.execucoes++
      total[s.fonteTexto]++
      total.chamadas += s.chamadasAoModelo
      if (s.fonteTexto === 'modelo' && s.chamadasAoModelo === 1) total.primeiraPassou++
      const erroApi = s.achados.find((a) => a.etapa === 'modelo')
      if (erroApi) total.erroDeApi++
      for (const etapa of new Set(s.achados.map((a) => a.etapa))) porEtapa[etapa] = (porEtapa[etapa] ?? 0) + 1
      quatrocentosVinteENove = erroApi && /429/.test(erroApi.detalhe) ? quatrocentosVinteENove + 1 : 0

      const linha = `${nome} #${i}: ${s.fonteTexto}, ${s.chamadasAoModelo} chamada(s) [${chamadas.map((c) => `${seg(c.ms)} s`).join(', ')}], total ${seg(ms)} s; achados ${s.achados.map((a) => a.etapa).join(',') || 'nenhum'}`
      console.log(linha)
      l.push(`### ${nome} #${i}`, '', `Frentes: ${frentes}`, '', linha, '')
      if (s.achados.length) {
        l.push('Achados:', ...s.achados.map((a) => `- [${a.etapa}${a.ordem ? ` cartão ${a.ordem}` : ''}] ${a.detalhe.slice(0, 300)}`), '')
      }
      // As tentativas que reprovaram, como o modelo escreveu.
      chamadas.forEach((c, k) => {
        if (!c.bruto) return
        if (conferirResposta(c.bruto, entrada).ok) return
        l.push(`Tentativa ${k + 1} (reprovada):`, '', ...textoBruto(c.bruto), '')
      })
      l.push(`Texto que ficou (${s.fonteTexto}):`, '', `> ${s.diagnostico}`, '')
      for (const c of s.cartoes) l.push(`- (${c.ordem}) **${c.titulo}** — ${c.fraseAbertura}`)
      l.push('')

      if (quatrocentosVinteENove >= 2) {
        console.log('dois 429 seguidos: parando para não gastar a cota')
        l.push('**Parado: dois 429 seguidos sobreviveram às novas tentativas.**', '')
        break
      }
      await esperar(pausaMs)
    }
    if (quatrocentosVinteENove >= 2) break
  }

  const cabeca = [
    `## Escritor — ${modelo}, configuração do link (${qual})`,
    '',
    `Tempo limite por chamada ${TEMPO_LIMITE_NO_LINK_MS / 1000} s; novas tentativas em 429/503: ${TENTATIVAS_NO_LINK.novasTentativas}, espera até ${TENTATIVAS_NO_LINK.esperaMaxMs / 1000} s.`,
    '',
    `Execuções ${total.execucoes}: modelo ${total.modelo}, reserva ${total.reserva}; passou na 1ª tentativa ${total.primeiraPassou}; erro de API ${total.erroDeApi}. Chamadas ao modelo ${total.chamadas}.`,
    `Execuções com achado, por etapa: ${JSON.stringify(porEtapa)}.`,
    `Latência por chamada: p50 ${seg(percentil(msChamada, 0.5))} s, p95 ${seg(percentil(msChamada, 0.95))} s, máx ${seg(Math.max(0, ...msChamada))} s.`,
    `Latência da execução inteira (o que a pessoa espera): p50 ${seg(percentil(msExecucao, 0.5))} s, p95 ${seg(percentil(msExecucao, 0.95))} s, máx ${seg(Math.max(0, ...msExecucao))} s.`,
    '',
  ]
  console.log(cabeca.join('\n'))
  const saida = valorDe(args, '--saida')
  if (saida) writeFileSync(saida, [...cabeca, ...l].join('\n'))
}

principal(process.argv.slice(2)).catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
