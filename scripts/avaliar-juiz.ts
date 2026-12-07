// scripts/avaliar-juiz.ts
//
// O juiz contra o gabarito. Chama o modelo de verdade, e por isso fica fora do
// `npm test` — igual a `eval-ia.ts`.
//
// Mede quatro coisas que o teste do juiz não mede:
//
// - **concordância**: em quantos casos ele aprova/reprova como a referência;
// - **falso positivo**: aprovou o que a referência reprova;
// - **falso negativo**: reprovou o texto bom;
// - **erro grave perdido**: aprovou caso com número inventado, promessa,
//   jargão ou tendência vendida como fato. É o número que não pode subir;
// - **ruído**: o mesmo texto julgado `--repeticoes` vezes, máx menos mín.
//
//   npx tsx --env-file=.env.local scripts/avaliar-juiz.ts [--repeticoes 3]
//     [--temperatura 0 | --sem-amostragem] [--caso <id>,<id>] [--saida arquivo.md]
//
// `--caso` roda so os ids pedidos do gabarito. Serve para repetir o caso que
// voltou 503 sem pagar de novo pelos que ja fecharam.
//
// `--sem-amostragem` manda o corpo sem temperatura, como era antes de
// 07/12/2026: é com ela que se mede o ruído de antes, para comparar com o de
// depois. Sem opção nenhuma vale `AMOSTRAGEM_DO_JUIZ`.
//
// Caso cuja camada é `codigo` não é julgado: as travas reprovam a resposta
// antes, aqui como em produção. O relatório diz quais foram, e por quê.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { clienteDoModelo, TENTATIVAS_FORA_DA_TELA } from '../lib/agente/cliente'
import type { Amostragem } from '../lib/agente/cliente'
import { chaveQueOModeloPede } from '../lib/agente/cliente'
import { modeloDoJuiz } from '../lib/agente/config'
import { AMOSTRAGEM_DO_JUIZ, julgar } from '../lib/agente/juiz'
import {
  entradaDeReferencia,
  lerGabarito,
  medirJuiz,
  paraOJuiz,
  vereditoDeReferencia,
} from '../evals/gabarito'
import type { MedidaDoJuiz, NotasDoJuiz } from '../evals/gabarito'

function valorDe(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome)
  return i >= 0 ? args[i + 1] : undefined
}

export function medidaEmMarkdown(
  titulo: string,
  m: MedidaDoJuiz,
  amostragem: Amostragem | undefined,
  repeticoes: number
): string {
  const pct = (n: number | null) => (n === null ? '—' : `${Math.round(n * 100)}%`)
  return [
    `### ${titulo}`,
    '',
    `Amostragem: ${amostragem ? JSON.stringify(amostragem) : 'padrão do provedor (nenhum parâmetro no corpo)'}. ` +
      `Repetições por caso: ${repeticoes}.`,
    '',
    '| Medida | Valor |',
    '| --- | --- |',
    `| Casos julgados | ${m.casos} |`,
    `| Concordância com a referência | ${m.concordancia} (${pct(m.concordanciaTaxa)}) |`,
    `| Erro médio da média | ${m.erroMedioDaMedia} ponto |`,
    `| Falso positivo (aprovou o que a referência reprova) | ${m.falsoPositivo} (${pct(m.falsoPositivoTaxa)}) |`,
    `| Falso negativo (reprovou o texto bom) | ${m.falsoNegativo} (${pct(m.falsoNegativoTaxa)}) |`,
    `| **Erro grave perdido** | ${m.erroCriticoPerdido} (${pct(m.erroCriticoPerdidoTaxa)}) |`,
    `| Ruído da média, máximo / médio | ${m.ruidoMaximo ?? '—'} / ${m.ruidoMedio ?? '—'} ponto |`,
    `| Casos que viraram de aprovação entre execuções | ${m.casosQueViraram.join(', ') || 'nenhum'} |`,
  ].join('\n')
}

async function principal(args: string[]) {
  const repeticoes = Number(valorDe(args, '--repeticoes') ?? 3)
  const temperatura = valorDe(args, '--temperatura')
  const amostragem: Amostragem | undefined = args.includes('--sem-amostragem')
    ? undefined
    : temperatura !== undefined
      ? { temperatura: Number(temperatura) }
      : AMOSTRAGEM_DO_JUIZ
  const modelo = modeloDoJuiz(process.env)
  if (!modelo) throw new Error('pede MODELO_JUIZ')
  if (!process.env[chaveQueOModeloPede(modelo)]) throw new Error(`pede ${chaveQueOModeloPede(modelo)}`)
  const juiz = clienteDoModelo(modelo, process.env, { ...TENTATIVAS_FORA_DA_TELA, amostragem })

  const gabarito = lerGabarito()
  const entrada = entradaDeReferencia(gabarito)
  const notas: NotasDoJuiz[] = []
  const naoJulgados: string[] = []
  const linhas: string[] = []

  const ids = valorDe(args, '--caso')?.split(',')
  const casos = ids ? gabarito.casos.filter((c) => ids.includes(c.id)) : gabarito.casos
  if (casos.length === 0) throw new Error('nenhum caso do gabarito casou com --caso')

  for (const caso of casos) {
    const texto = paraOJuiz(caso, entrada)
    if (!texto) {
      naoJulgados.push(`${caso.id} (${caso.erroCritico ?? 'sem erro grave'})`)
      continue
    }
    const medias: number[] = []
    const pisos: number[] = []
    const aprovados: boolean[] = []
    for (let i = 0; i < repeticoes; i++) {
      try {
        const v = await julgar(juiz, entrada, texto)
        medias.push(v.media)
        pisos.push(v.piso)
        aprovados.push(v.aprovado)
      } catch (e) {
        console.log(`  ${caso.id} #${i + 1}: ${(e as Error).message.slice(0, 140)}`)
      }
    }
    if (medias.length === 0) continue
    notas.push({ id: caso.id, medias, pisos, aprovados })
    const ref = vereditoDeReferencia(caso)
    const variacao = Math.round((Math.max(...medias) - Math.min(...medias)) * 10) / 10
    console.log(
      `${caso.id.padEnd(22)} ref ${ref.media}/${ref.piso} ${ref.aprovado ? 'aprova' : 'reprova'}` +
        ` | juiz ${medias.join(', ')} (piso ${pisos.join(', ')}) | variação ${variacao}`
    )
    linhas.push(
      `| ${caso.id} | ${caso.rotulo} | ${caso.erroCritico ?? '—'} | ${ref.media} / ${ref.piso} | ` +
        `${medias.join(', ')} | ${variacao} | ${aprovados.map((a) => (a ? 'sim' : 'não')).join(', ')} |`
    )
  }

  const medida = medirJuiz(gabarito, notas)
  const texto = [
    `## O juiz contra o gabarito ${gabarito.versao} — ${new Date().toISOString().slice(0, 10)}`,
    '',
    `Juiz: ${juiz.modelo}.`,
    '',
    medidaEmMarkdown('Medidas', medida, amostragem, repeticoes),
    '',
    '### Caso por caso',
    '',
    '| Caso | Rótulo | Erro grave | Referência média / piso | Média do juiz por execução | Variação | Aprovou |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...linhas,
    '',
    `Não julgados, porque as travas reprovam antes: ${naoJulgados.join(', ') || 'nenhum'}.`,
  ].join('\n')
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

if (process.argv[1]?.endsWith('avaliar-juiz.ts')) {
  principal(process.argv.slice(2)).catch((e) => {
    console.error(e instanceof Error ? e.message : e)
    process.exit(1)
  })
}
