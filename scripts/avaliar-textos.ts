// scripts/avaliar-textos.ts
//
// Avalia o texto da semana com o juiz (`lib/agente/juiz.ts`). Lê o banco e não
// grava texto: só registra cada execução de IA em `ai_runs`, com origem
// "avaliacao", para a observabilidade. Para cada casa, escreve a semana com cada escritor pedido e dá o
// texto ao juiz, um por chamada, sem dizer de qual escritor ele veio.
//
// Escritores: "reserva" (texto fixo, sem modelo) e cada modelo passado em
// --escritores; "modelo+juiz" roda o escritor com o juiz no laço. O juiz vem de --juiz. Os modelos entram por argumento: nada é
// escrito no código.
//
//   npx tsx --env-file=.env.local scripts/avaliar-textos.ts \
//     --escritores <modelo>,<outro-modelo> --juiz <modelo-do-juiz>
//
// Gasta chamadas de API: cada casa custa até 2 chamadas por escritor e 1 do
// juiz por escritor.

import { listarCasas } from '../lib/db/leitura'
import { executarAgente } from '../lib/agente/agente'
import type { ExecucaoDeIa } from '../lib/agente/agente'
import { gravarExecucoes, resumirExecucoes } from '../lib/db/ai-runs'
import { chaveQueOModeloPede, clienteDoModelo, TENTATIVAS_FORA_DA_TELA } from '../lib/agente/cliente'
import { CRITERIOS, julgar } from '../lib/agente/juiz'
import type { Veredito } from '../lib/agente/juiz'
import { lerDadosDaCasa, montarSemana } from '../lib/agente/semana-da-casa'
import { SEMANA_DO_SEED } from './seed'

function valorDe(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome)
  return i >= 0 ? args[i + 1] : undefined
}

async function principal(args: string[]) {
  const { clienteNeon } = await import('../lib/db/cliente')
  const modeloJuiz = valorDe(args, '--juiz')
  if (!modeloJuiz) throw new Error('pede --juiz')
  if (!process.env[chaveQueOModeloPede(modeloJuiz)]) throw new Error(`pede ${chaveQueOModeloPede(modeloJuiz)}`)
  const escritores = ['reserva', ...(valorDe(args, '--escritores')?.split(',') ?? [])]
  const slugs = valorDe(args, '--casa')?.split(',')
  const juiz = clienteDoModelo(modeloJuiz, process.env, TENTATIVAS_FORA_DA_TELA)
  const db = clienteNeon()
  const hoje = new Date().toISOString().slice(0, 10)

  const linhas: { casa: string; escritor: string; v: Veredito; fonte: string }[] = []
  for (const casa of await listarCasas(db)) {
    if (!casa.permissaoAtiva) continue
    if (slugs && !slugs.includes(casa.slug)) continue
    const { entrada } = montarSemana(await lerDadosDaCasa(db, casa, SEMANA_DO_SEED), hoje)
    if (entrada.cartoes.length === 0) continue
    for (const escritor of escritores) {
      // "modelo+juiz": o escritor roda com o juiz no laço, como no pré-cálculo com --juiz.
      const [modelo, comJuiz] = escritor.split('+')
      const cliente = modelo === 'reserva' ? null : clienteDoModelo(modelo, process.env, TENTATIVAS_FORA_DA_TELA)
      const saida = await executarAgente(entrada, cliente, { juiz: comJuiz ? juiz : null })
      const inicio = performance.now()
      const v = await julgar(juiz, entrada, saida)
      const juizFinal: ExecucaoDeIa = {
        agente: 'juiz',
        modelo: juiz.modelo,
        versaoPrompt: saida.versaoPrompt,
        latenciaMs: performance.now() - inicio,
        status: 'sucesso',
        chamadas: 1,
        notaMedia: v.media,
        detalhe: `avaliação final de ${escritor}`,
        hashEntrada: saida.hashEntrada,
        tokensEntrada: juiz.ultimoUso?.()?.entrada ?? null,
        tokensSaida: juiz.ultimoUso?.()?.saida ?? null,
      }
      await gravarExecucoes(db, [...saida.execucoes, juizFinal], { origem: 'avaliacao', restauranteId: casa.id, semanaIso: SEMANA_DO_SEED })
      linhas.push({ casa: casa.slug, escritor, v, fonte: saida.fonteTexto })
      console.log(`\n## ${casa.slug} — ${escritor} (texto: ${saida.fonteTexto}) — média ${v.media}, piso ${v.piso}${v.aprovado ? ' ✓' : ''}`)
      console.log(`  ${saida.diagnostico}`)
      for (const c of saida.cartoes) console.log(`  ${c.ordem}. ${c.titulo} — ${c.fraseAbertura}`)
      for (const k of CRITERIOS) if (v.notas[k] < 10) console.log(`  [${k} ${v.notas[k]}] ${v.motivos[k]}`)
    }
  }

  console.log('\nai_runs (tudo o que já foi registrado):')
  for (const l of await resumirExecucoes(db)) {
    console.log(`  ${l.versaoPrompt} ${l.agente} ${l.modelo ?? '(reserva)'} ${l.status}: ${l.execucoes}x, ${l.latenciaMediaMs} ms${l.notaMedia !== null ? `, nota ${l.notaMedia}` : ''}`)
  }

  console.log(`\n| escritor | ${CRITERIOS.join(' | ')} | média | piso | aprovadas |`)
  console.log(`|---|${CRITERIOS.map(() => '---').join('|')}|---|---|---|`)
  for (const escritor of escritores) {
    const ls = linhas.filter((l) => l.escritor === escritor)
    if (ls.length === 0) continue
    const media = (f: (v: Veredito) => number) =>
      (Math.round((ls.reduce((a, l) => a + f(l.v), 0) / ls.length) * 10) / 10).toFixed(1)
    console.log(
      `| ${escritor} | ${CRITERIOS.map((k) => media((v) => v.notas[k])).join(' | ')} | ${media((v) => v.media)} | ${Math.min(...ls.map((l) => l.v.piso))} | ${ls.filter((l) => l.v.aprovado).length}/${ls.length} |`
    )
  }
}

principal(process.argv.slice(2)).catch((e) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
