// scripts/eval-ia.ts
//
// A avaliação da IA contra o modelo de verdade. Roda o agente várias vezes em
// cada casa de exemplo, sem gravar texto na semana, e mede o que o teste com
// cliente falso não mede:
//
// - quantas vezes o texto do modelo passa nas travas e fica, e quantas cai no reserva;
// - em que etapa ele reprova (formato, trava de números, fichas, revisor, juiz, API);
// - a latência do escritor (p50 e p95) e se cabe na regra de latência;
// - os tokens de entrada e de saída por execução;
// - com --juiz, a nota do juiz e o ruído dela: o mesmo texto julgado duas vezes.
//
// **As entradas vêm do dataset de `evals/`, não da Neon.** Antes este script
// lia as casas com `listarCasas(db)`, e por isso não rodava sem banco: medir o
// modelo exigia a infraestrutura inteira de pé, e o conjunto medido mudava
// junto com o seed. Agora cada caso de `evals/casos.json` descreve a casa do
// gerador de semente fixa e o ajuste a aplicar, e a semana sai do motor —
// mesma entrada hoje e em janeiro, com `DATABASE_URL` vazio.
//
// A gravação em `ai_runs` passou a ser opt-in por `--gravar`, porque é ela, e
// só ela, que precisa de banco. Sem a opção, nada é escrito.
//
// O relatório sai na tela e, com --saida, num arquivo em markdown.
//
//   npx tsx --env-file=.env.local scripts/eval-ia.ts [--vezes 1] [--juiz]
//     [--caso <id>,<id>] [--casa <slug>,<slug>] [--repeticoes 3] [--gravar] [--saida <arquivo.md>]
//
// O escritor vem de MODELO_AGENTE e o juiz de MODELO_JUIZ. Gasta chamadas de
// API: por caso, até 2 chamadas por vez (3 com o juiz), mais `--repeticoes - 1`
// do juiz para o ruído.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { executarAgente } from '../lib/agente/agente'
import type { EtapaDoAchado, SaidaDoAgente } from '../lib/agente/agente'
import { gravarExecucoes } from '../lib/db/ai-runs'
import {
  chaveQueOModeloPede,
  clienteDoModelo,
  TEMPO_LIMITE_DA_CHAMADA_MS,
  TENTATIVAS_FORA_DA_TELA,
} from '../lib/agente/cliente'
import { modeloDoAgente, modeloDoJuiz } from '../lib/agente/config'
import { AMOSTRAGEM_DO_JUIZ, julgar } from '../lib/agente/juiz'
import { SEMANA_DO_SEED } from './seed'
import { lerDataset, semanaDoCaso } from '../evals/dataset'
import type { Caso } from '../evals/dataset'

const ETAPAS: EtapaDoAchado[] = ['modelo', 'esquema', 'ordem', 'trava', 'fichas', 'revisor', 'juiz']

function valorDe(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome)
  return i >= 0 ? args[i + 1] : undefined
}

/** Percentil por posição, sobre a lista ordenada. Com poucas execuções, é uma leitura, não estatística. */
export function percentil(valores: number[], p: number): number {
  if (valores.length === 0) return 0
  const v = [...valores].sort((a, b) => a - b)
  return v[Math.min(v.length - 1, Math.ceil((p / 100) * v.length) - 1)]
}

type Rodada = { casa: string; saida: SaidaDoAgente; latenciaMs: number }

export type Relatorio = {
  execucoes: number
  ficouModelo: number
  reserva: number
  erroDeApi: number
  achadosPorEtapa: Record<EtapaDoAchado, number>
  latenciaP50: number
  latenciaP95: number
  latenciaPorChamadaP95: number
  tokensEntradaMedia: number | null
  tokensSaidaMedia: number | null
  notaMedia: number | null
  aprovadasPeloJuiz: number
  ruidoDoJuiz: number | null
}

/** O relatório sai das saídas do agente: é função pura, e o teste a confere sem API. */
export function montarRelatorio(rodadas: Rodada[], ruidos: number[]): Relatorio {
  const escritores = rodadas.map((r) => ({ r, e: r.saida.execucoes.find((x) => x.agente === 'escritor')! }))
  const latencias = escritores.map(({ e }) => e.latenciaMs)
  const porChamada = escritores.filter(({ e }) => e.chamadas > 0).map(({ e }) => e.latenciaMs / e.chamadas)
  const comTokens = escritores.filter(({ e }) => e.tokensEntrada !== null)
  const notas = rodadas.map((r) => r.saida.notaDoJuiz).filter((n) => n !== null)
  const media = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null)
  const achadosPorEtapa = Object.fromEntries(ETAPAS.map((et) => [et, 0])) as Record<EtapaDoAchado, number>
  for (const r of rodadas) for (const a of r.saida.achados) achadosPorEtapa[a.etapa]++
  return {
    execucoes: rodadas.length,
    ficouModelo: rodadas.filter((r) => r.saida.fonteTexto === 'modelo').length,
    reserva: rodadas.filter((r) => r.saida.fonteTexto === 'reserva').length,
    erroDeApi: escritores.filter(({ e }) => e.status === 'erro').length,
    achadosPorEtapa,
    latenciaP50: percentil(latencias, 50),
    latenciaP95: percentil(latencias, 95),
    latenciaPorChamadaP95: percentil(porChamada, 95),
    tokensEntradaMedia: media(comTokens.map(({ e }) => e.tokensEntrada!)),
    tokensSaidaMedia: media(comTokens.map(({ e }) => e.tokensSaida!)),
    notaMedia: media(notas.map((n) => n.media)),
    aprovadasPeloJuiz: notas.filter((n) => n.aprovado).length,
    ruidoDoJuiz: ruidos.length ? Math.max(...ruidos) : null,
  }
}

const pct = (n: number, de: number) => (de ? `${Math.round((n / de) * 100)}%` : '—')
const s = (ms: number) => `${(ms / 1000).toFixed(1)} s`

export function relatorioEmMarkdown(titulo: string, r: Relatorio): string {
  const linhas = [
    `### ${titulo}`,
    '',
    '| Medida | Valor |',
    '|---|---|',
    `| Execuções | ${r.execucoes} |`,
    `| Texto do modelo ficou | ${r.ficouModelo} (${pct(r.ficouModelo, r.execucoes)}) |`,
    `| Caiu no reserva | ${r.reserva} (${pct(r.reserva, r.execucoes)}), ${r.erroDeApi} por erro da API |`,
    `| Reprovações por etapa | ${ETAPAS.map((e) => `${e} ${r.achadosPorEtapa[e]}`).join(' · ')} |`,
    `| Latência do escritor, p50 / p95 | ${s(r.latenciaP50)} / ${s(r.latenciaP95)} |`,
    `| Latência por chamada, p95 | ${s(r.latenciaPorChamadaP95)} ${r.latenciaPorChamadaP95 <= TEMPO_LIMITE_DA_CHAMADA_MS ? '✓' : '✗'} (limite ${s(TEMPO_LIMITE_DA_CHAMADA_MS)}) |`,
    `| Tokens por execução, entrada / saída | ${r.tokensEntradaMedia ?? '—'} / ${r.tokensSaidaMedia ?? '—'} |`,
  ]
  if (r.notaMedia !== null) {
    linhas.push(`| Nota do juiz, média | ${r.notaMedia} (${r.aprovadasPeloJuiz} de ${r.ficouModelo} aprovadas) |`)
    linhas.push(`| Ruído do juiz, mesma resposta julgada de novo | ${r.ruidoDoJuiz ?? '—'} ponto |`)
  }
  return linhas.join('\n')
}

async function principal(args: string[]) {
  const vezes = Number(valorDe(args, '--vezes') ?? 1)
  const repeticoes = Number(valorDe(args, '--repeticoes') ?? 3)
  const ids = valorDe(args, '--caso')?.split(',')
  const slugs = valorDe(args, '--casa')?.split(',')
  const gravar = args.includes('--gravar')
  const modelo = modeloDoAgente(process.env)
  if (!modelo) throw new Error('pede MODELO_AGENTE')
  for (const m of [modelo, args.includes('--juiz') ? modeloDoJuiz(process.env) : null]) {
    if (m && !process.env[chaveQueOModeloPede(m)]) throw new Error(`pede ${chaveQueOModeloPede(m)}`)
  }
  const modeloJuiz = args.includes('--juiz') ? modeloDoJuiz(process.env) : null
  if (args.includes('--juiz') && !modeloJuiz) throw new Error('--juiz pede MODELO_JUIZ')
  const escritor = clienteDoModelo(modelo, process.env, TENTATIVAS_FORA_DA_TELA)
  // O juiz vai com temperatura fixa; o escritor, com o padrão do provedor.
  // A razão está em `AMOSTRAGEM_DO_JUIZ`: a nota do juiz é régua.
  const juiz = modeloJuiz
    ? clienteDoModelo(modeloJuiz, process.env, { ...TENTATIVAS_FORA_DA_TELA, amostragem: AMOSTRAGEM_DO_JUIZ })
    : null
  const hoje = new Date().toISOString().slice(0, 10)

  // A gravação é a única parte que precisa de banco, e por isso o cliente e o
  // id do restaurante só são buscados quando ela foi pedida.
  const gravacao = gravar ? await abrirGravacao() : null

  const dataset = lerDataset()
  const casos = dataset.casos.filter(
    (c) =>
      semanaDoCaso(c).entrada.cartoes.length > 0 &&
      (!ids || ids.includes(c.id)) &&
      (!slugs || slugs.includes(c.entrada.casa))
  )
  if (casos.length === 0) throw new Error('nenhum caso do dataset casou com --caso/--casa')

  const rodadas: Rodada[] = []
  const ruidos: number[] = []
  const blocos: string[] = []
  for (const caso of casos) {
    const { entrada } = semanaDoCaso(caso)
    const rotulo = `${caso.id} (${caso.entrada.casa}/${caso.entrada.ajuste})`
    const daCasa: Rodada[] = []
    for (let i = 1; i <= vezes; i++) {
      const inicio = performance.now()
      const saida = await executarAgente(entrada, escritor, { juiz })
      daCasa.push({ casa: caso.id, saida, latenciaMs: performance.now() - inicio })
      await gravacao?.(caso, saida)
      const e = saida.execucoes[0]
      console.log(
        `${rotulo} #${i}: ${saida.fonteTexto}, ${e.chamadas} chamada(s), ${s(e.latenciaMs)}, ${e.tokensEntrada ?? '—'}/${e.tokensSaida ?? '—'} tokens${saida.notaDoJuiz ? `, juiz ${saida.notaDoJuiz.media}` : ''}${saida.achados.length ? `, achados: ${saida.achados.map((a) => a.etapa).join(',')}` : ''}`
      )
    }
    // Ruído do juiz: o primeiro texto do modelo, julgado mais `repeticoes - 1` vezes.
    const primeiro = daCasa.find((r) => r.saida.fonteTexto === 'modelo')
    if (juiz && primeiro?.saida.notaDoJuiz && repeticoes > 1) {
      const notas = [primeiro.saida.notaDoJuiz.media]
      for (let k = 1; k < repeticoes; k++) {
        try {
          notas.push((await julgar(juiz, entrada, primeiro.saida)).media)
        } catch (e) {
          console.log(`  ruído do juiz: ${(e as Error).message.slice(0, 120)}`)
        }
      }
      ruidos.push(Math.round((Math.max(...notas) - Math.min(...notas)) * 10) / 10)
      console.log(`  ruído do juiz em ${caso.id}: notas ${notas.join(', ')}`)
    }
    rodadas.push(...daCasa)
    blocos.push(relatorioEmMarkdown(rotulo, montarRelatorio(daCasa, [])))
  }

  // O conjunto tem mais casos do que esta rodada executa: semana sem cartão
  // nunca chega ao escritor, e `--caso`/`--casa` recortam de propósito. Dizer
  // só o número executado faz quem lê o relatório achar que o conjunto é menor
  // do que é — e os que ficam de fora são justamente os críticos, que
  // `tests/evals/dataset.test.ts` prova offline.
  const foraDaRodada = dataset.casos.length - casos.length
  const quantos =
    foraDaRodada > 0
      ? `${casos.length} de ${dataset.casos.length} casos (${foraDaRodada} fora: sem cartão para escrever, ou recortados por --caso/--casa)`
      : `${casos.length} casos`
  const total = relatorioEmMarkdown(
    `Dataset ${dataset.versao}, ${quantos} — escritor ${escritor.modelo}${juiz ? `, juiz ${juiz.modelo}` : ''}`,
    montarRelatorio(rodadas, ruidos)
  )
  const texto = [`## Avaliação da IA — ${hoje}`, '', total, '', ...blocos.flatMap((b) => [b, ''])].join('\n')
  console.log('\n' + texto)
  const saida = valorDe(args, '--saida')
  if (saida) {
    // `evals/saidas/` esta no .gitignore: num checkout novo a pasta nao
    // existe, e sem isso o relatorio morre no ENOENT depois de a rodada
    // inteira ja ter gastado as chamadas.
    mkdirSync(dirname(saida), { recursive: true })
    writeFileSync(saida, texto + '\n', 'utf-8')
  }
}

/**
 * Prepara a gravação em `ai_runs`, que é o único pedaço com banco. Casa o slug
 * do caso com o restaurante de mesmo slug na Neon; caso sem par não é gravado,
 * e isso é dito na tela em vez de interromper a avaliação.
 */
async function abrirGravacao(): Promise<(caso: Caso, saida: SaidaDoAgente) => Promise<void>> {
  const { clienteNeon } = await import('../lib/db/cliente')
  const { listarCasas } = await import('../lib/db/leitura')
  const db = clienteNeon()
  const idPorSlug = new Map((await listarCasas(db)).map((c) => [c.slug, c.id]))
  return async (caso, saida) => {
    const restauranteId = idPorSlug.get(caso.entrada.casa)
    if (!restauranteId) {
      console.log(`  sem gravar ${caso.id}: a Neon não tem restaurante com slug ${caso.entrada.casa}`)
      return
    }
    await gravarExecucoes(db, saida.execucoes, {
      origem: 'avaliacao',
      restauranteId,
      semanaIso: SEMANA_DO_SEED,
    })
  }
}

// Só roda quando chamado como script; o teste importa as funções puras.
if (process.argv[1]?.endsWith('eval-ia.ts')) {
  principal(process.argv.slice(2)).catch((e) => {
    console.error(e instanceof Error ? e.message : e)
    process.exit(1)
  })
}
