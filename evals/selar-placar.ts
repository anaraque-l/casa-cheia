// evals/selar-placar.ts
//
// Reescreve a parte determinística de `evals/placar.json` com o que o dataset
// produz agora. Roda à mão, nunca no teste:
//
//   npx tsx evals/selar-placar.ts
//
// Vermelho em `tests/evals/placar.test.ts` não é convite para rodar isto. O
// teste fica vermelho quando um caso regrediu, e selar a regressão é apagar o
// aviso. Primeiro se decide se a mudança era desejada; só então se sela.
//
// A medida do juiz **não** é tocada aqui: ela custa chamadas de API e sai de
// `scripts/avaliar-juiz.ts`, com a data da medição.

import { readFileSync, writeFileSync } from 'node:fs'
import { lerDataset } from './dataset'
import { rodarDatasetOffline } from './criterios'
import { lerGabarito } from './gabarito'
import { CAMINHO_DO_PLACAR, lerPlacar } from './placar'

async function main() {
  const dataset = lerDataset()
  const resultados = await rodarDatasetOffline(dataset.casos)
  const anterior = (() => {
    try {
      return lerPlacar()
    } catch {
      return null
    }
  })()

  const placar = {
    versao: anterior?.versao ?? '1.0',
    medidoEm: new Date().toISOString().slice(0, 10),
    datasetVersao: dataset.versao,
    gabaritoVersao: lerGabarito().versao,
    deterministico: resultados.map((r) => ({ id: r.id, severidade: r.severidade, passou: r.passou })),
    juiz: anterior?.juiz ?? null,
    limiares: anterior?.limiares ?? {
      regressoesToleradas: 0,
      erroCriticoPerdidoMaximo: 0,
      quedaDeConcordanciaTolerada: null,
    },
  }
  const antes = (() => {
    try {
      return readFileSync(CAMINHO_DO_PLACAR, 'utf-8')
    } catch {
      return ''
    }
  })()
  const depois = JSON.stringify(placar, null, 2) + '\n'
  writeFileSync(CAMINHO_DO_PLACAR, depois, 'utf-8')
  console.log(antes === depois ? 'igual: o placar já descrevia esta rodada' : 'placar atualizado')
  console.log(`${resultados.filter((r) => r.passou).length} de ${resultados.length} casos cumprindo o critério`)
}

main()
