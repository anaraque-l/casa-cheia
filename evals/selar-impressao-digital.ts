// evals/selar-impressao-digital.ts
//
// Preenche o campo `impressaoDigital` de cada caso de `evals/casos.json` com o
// que o motor produz **agora**. Roda à mão, nunca no `npm test`:
//
//   npx tsx evals/selar-impressao-digital.ts
//
// É a única forma certa de atualizar o selo. `tests/evals/dataset.test.ts`
// compara o selo guardado com o medido, e vermelho ali quer dizer "o motor
// mudou, releia os casos antes de selar de novo" — não "rode este script".

import { readFileSync, writeFileSync } from 'node:fs'
import { CAMINHO_DO_DATASET, impressaoDigitalDe, lerDataset } from './dataset'

const dataset = lerDataset()
const bruto = JSON.parse(readFileSync(CAMINHO_DO_DATASET, 'utf-8')) as {
  casos: { id: string; impressaoDigital: unknown }[]
}
for (const caso of dataset.casos) {
  const medida = impressaoDigitalDe(caso)
  const alvo = bruto.casos.find((c) => c.id === caso.id)!
  const mudou = JSON.stringify(alvo.impressaoDigital) !== JSON.stringify(medida)
  alvo.impressaoDigital = medida
  console.log(`${caso.id.padEnd(8)} ${mudou ? 'atualizado' : 'igual     '} ${medida.hashEntrada.slice(0, 12)} cartoes=${medida.cartoes} frentes=${medida.frentes.join('+') || '-'}`)
}
writeFileSync(CAMINHO_DO_DATASET, JSON.stringify(bruto, null, 2) + '\n', 'utf-8')
