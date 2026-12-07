// evals/placar.ts
//
// O placar de regressão: a linha de base medida, versionada em
// `evals/placar.json`, e a comparação que decide se uma rodada nova passa.
//
// **A regra que organiza o arquivo todo: o bloqueio é por caso, nunca pela
// média.** Média é resumo, e resumo esconde. Um dataset de 22 casos em que o
// caso de número inventado passou a reprovar e três casos simples melhoraram
// tem média melhor e produto pior. Por isso `comparar` olha caso a caso
// primeiro, e só depois reporta as médias — como aviso, sem poder de barrar.
//
// **De onde saem os limiares.** Não há percentual inventado aqui. A linha de
// base determinística é 22 de 22 casos cumprindo o critério, medida em
// 07/12/2026 sem rede e sem chave; é um resultado binário e reprodutível, e
// por isso o limiar que ele sustenta é o único honesto: o que passava tem de
// continuar passando. Quem pede número redondo de aprovação ("90% dos casos")
// pede folga que a medida não autoriza.
//
// Para o juiz é diferente, e o arquivo diz isso em vez de fingir: a medida
// dele tem ruído, e o limiar vem do ruído observado. Até que a medida exista,
// `placar.json` guarda `juiz: null` e a comparação não cobra nada dele — não
// bloquear por falta de medida é melhor que bloquear por número chutado.

import { z } from 'zod'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SEVERIDADES } from './dataset'
import type { ResultadoDoCaso } from './criterios'
import type { MedidaDoJuiz } from './gabarito'

const CasoDoPlacar = z
  .object({
    id: z.string(),
    severidade: z.enum(SEVERIDADES),
    passou: z.boolean(),
  })
  .strict()

const JuizDoPlacar = z
  .object({
    medidoEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    modelo: z.string(),
    amostragem: z.string(),
    repeticoes: z.number().int().min(1),
    casosJulgados: z.number().int().min(0),
    concordancia: z.number().int().min(0),
    erroMedioDaMedia: z.number(),
    falsoPositivo: z.number().int().min(0),
    falsoNegativo: z.number().int().min(0),
    erroCriticoPerdido: z.number().int().min(0),
    ruidoMaximo: z.number().nullable(),
    ruidoMedio: z.number().nullable(),
  })
  .strict()

export const Placar = z
  .object({
    versao: z.string().regex(/^\d+\.\d+$/),
    medidoEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    /** A versão do dataset que produziu esta linha de base. */
    datasetVersao: z.string(),
    gabaritoVersao: z.string(),
    /** O resultado de cada caso, offline. É isto que o bloqueio compara. */
    deterministico: z.array(CasoDoPlacar).min(1),
    /** `null` enquanto a medida do juiz não existir. */
    juiz: JuizDoPlacar.nullable(),
    limiares: z
      .object({
        /**
         * Quantos casos podem deixar de cumprir o critério sem bloquear.
         * A linha de base é 22 de 22; qualquer regressão é nova, e por isso
         * este número é 0 — derivado da medida, não escolhido.
         */
        regressoesToleradas: z.number().int().min(0),
        /**
         * Erro grave que o juiz pode deixar passar sem bloquear. Zero: é a
         * única medida do juiz que não depende de calibragem fina. Aprovar
         * texto com número inventado ou promessa é o defeito que o juiz
         * existe para não cometer.
         */
        erroCriticoPerdidoMaximo: z.number().int().min(0),
        /**
         * Quanto a concordância do juiz pode cair abaixo da linha de base, em
         * casos, antes de virar aviso. Sai do ruído medido; `null` enquanto
         * não houver medida.
         */
        quedaDeConcordanciaTolerada: z.number().int().min(0).nullable(),
      })
      .strict(),
  })
  .strict()
export type Placar = z.infer<typeof Placar>

export const CAMINHO_DO_PLACAR = join(import.meta.dirname, 'placar.json')

export function lerPlacar(caminho: string = CAMINHO_DO_PLACAR): Placar {
  const r = Placar.safeParse(JSON.parse(readFileSync(caminho, 'utf-8')) as unknown)
  if (!r.success) {
    throw new Error(
      'evals/placar.json fora do contrato:\n' +
        r.error.issues.map((i) => `  ${i.path.join('.') || '(placar)'}: ${i.message}`).join('\n')
    )
  }
  return r.data
}

export type Comparacao = {
  /** Vazio = a rodada passa. Cada linha é um motivo de barrar, em português. */
  bloqueios: string[]
  /** Mudou, merece olho, não barra. A média mora aqui, e só aqui. */
  avisos: string[]
  /** Melhorou. Não barra nada e não compensa bloqueio nenhum. */
  ganhos: string[]
}

/**
 * Compara uma rodada com a linha de base. Função pura: recebe os resultados e
 * devolve o veredito, para que o teste prove a decisão sem rodar avaliação.
 *
 * A assimetria é de propósito: um caso que piorou bloqueia, um caso que
 * melhorou entra em `ganhos` e não cancela nada. Compensar regressão com
 * melhora é exatamente o que uma média faz, e é o que este arquivo existe
 * para não fazer.
 */
export function comparar(
  placar: Placar,
  resultados: readonly ResultadoDoCaso[],
  juiz: MedidaDoJuiz | null = null
): Comparacao {
  const bloqueios: string[] = []
  const avisos: string[] = []
  const ganhos: string[] = []

  const agora = new Map(resultados.map((r) => [r.id, r]))
  const antes = new Map(placar.deterministico.map((c) => [c.id, c]))

  // 1. Caso que saiu do dataset: não dá para medir regressão do que não rodou.
  for (const base of placar.deterministico) {
    if (!agora.has(base.id)) {
      bloqueios.push(
        `o caso ${base.id} (${base.severidade}) está na linha de base e não rodou: ` +
          'tirar caso do dataset tem de ser decisão escrita, não efeito colateral'
      )
    }
  }

  // 2. Regressão, caso a caso. Crítico bloqueia sozinho; os outros, pelo limiar.
  const regressoes: ResultadoDoCaso[] = []
  for (const r of resultados) {
    const base = antes.get(r.id)
    if (!base) {
      if (!r.passou) bloqueios.push(`o caso novo ${r.id} entrou já reprovando: ${r.falhas.join('; ')}`)
      else ganhos.push(`caso novo ${r.id} entrou cumprindo o critério`)
      continue
    }
    if (base.passou && !r.passou) {
      regressoes.push(r)
      if (base.severidade === 'critico') {
        bloqueios.push(`regressão em caso crítico ${r.id}: ${r.falhas.join('; ')}`)
      }
    } else if (!base.passou && r.passou) {
      ganhos.push(`o caso ${r.id} voltou a cumprir o critério`)
    }
  }
  const naoCriticas = regressoes.filter((r) => r.severidade !== 'critico')
  if (naoCriticas.length > placar.limiares.regressoesToleradas) {
    bloqueios.push(
      `${naoCriticas.length} regressão(ões) em caso não crítico, limiar ${placar.limiares.regressoesToleradas}: ` +
        naoCriticas.map((r) => r.id).join(', ')
    )
  }

  // 3. A média, como aviso. Nunca bloqueia, nunca desbloqueia.
  const taxaAgora = resultados.filter((r) => r.passou).length / Math.max(1, resultados.length)
  const taxaAntes = placar.deterministico.filter((c) => c.passou).length / placar.deterministico.length
  if (Math.abs(taxaAgora - taxaAntes) >= 0.005) {
    avisos.push(
      `a taxa de casos cumpridos passou de ${Math.round(taxaAntes * 100)}% para ${Math.round(taxaAgora * 100)}% ` +
        '(a média é leitura, não critério: quem barra é a lista de casos acima)'
    )
  }

  // 4. O juiz, quando há medida dos dois lados.
  if (juiz) {
    if (juiz.erroCriticoPerdido > placar.limiares.erroCriticoPerdidoMaximo) {
      bloqueios.push(
        `o juiz aprovou ${juiz.erroCriticoPerdido} caso(s) com erro grave, limiar ` +
          `${placar.limiares.erroCriticoPerdidoMaximo}`
      )
    }
    const base = placar.juiz
    const queda = placar.limiares.quedaDeConcordanciaTolerada
    if (base && queda !== null && juiz.concordancia < base.concordancia - queda) {
      avisos.push(
        `a concordância do juiz caiu de ${base.concordancia} para ${juiz.concordancia} casos, ` +
          `além da queda tolerada de ${queda} (que saiu do ruído medido em ${base.medidoEm})`
      )
    }
    if (base?.ruidoMaximo !== null && base?.ruidoMaximo !== undefined && juiz.ruidoMaximo !== null) {
      if (juiz.ruidoMaximo > base.ruidoMaximo) {
        avisos.push(`o ruído máximo do juiz subiu de ${base.ruidoMaximo} para ${juiz.ruidoMaximo} ponto`)
      }
    }
  } else if (placar.juiz) {
    avisos.push('a linha de base tem medida do juiz e esta rodada não mediu o juiz: a comparação ficou pela metade')
  }

  return { bloqueios, avisos, ganhos }
}

/** Para o script e para o CI: a frase final e o código de saída. */
export function placarEmTexto(c: Comparacao): string {
  const linhas: string[] = []
  if (c.bloqueios.length) {
    linhas.push(`BLOQUEIA (${c.bloqueios.length}):`, ...c.bloqueios.map((b) => `  - ${b}`))
  } else {
    linhas.push('PASSA: nenhum caso regrediu.')
  }
  if (c.avisos.length) linhas.push('', 'Avisos:', ...c.avisos.map((a) => `  - ${a}`))
  if (c.ganhos.length) linhas.push('', 'Ganhos:', ...c.ganhos.map((g) => `  - ${g}`))
  return linhas.join('\n')
}
