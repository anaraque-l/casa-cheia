// scripts/pre-calcular.ts
//
// Pré-calcula a semana das três casas e grava em `acao` o texto travado.
//
// Para cada casa com permissão ativa: lê o banco, o motor elege as frentes
// (`elegerFrentes`), o agente escreve, as travas conferem, e a semana vai para
// a tabela `acao` com `fichas_citadas`, `numeros_citados`, `numeros`,
// `fonte_texto` e `versao_prompt`. Rodar duas vezes não duplica nada
// (`un_acao_ordem`), e ação já decidida pelo dono não é reescrita.
//
// **Por padrão roda no reserva, sem modelo e sem chave.** O modelo só entra
// com `--modelo`, e aí exige `MODELO_AGENTE` e a chave do provedor dele
// (`GEMINI_API_KEY` para `gemini-…`, `ANTHROPIC_API_KEY` para os outros).
//
// **Por padrão não escreve.** Sem `--escrever`, mostra o que gravaria. O
// banco é o de `DATABASE_URL`, que na máquina vem de `.env.local` e é a Neon da
// demonstração: escrever nela pede o "pode" da Ana antes.
//
//   npx tsx --env-file-if-exists=.env.local scripts/pre-calcular.ts            # mostra, reserva
//   npx tsx --env-file-if-exists=.env.local scripts/pre-calcular.ts --escrever # grava, reserva
//   ... --modelo --escrever                                                     # grava, com modelo
//   ... --modelo --juiz --escrever                                             # com o juiz (MODELO_JUIZ)
//   ... --semana 2026-W49                                                      # outra semana
//
// Importar este arquivo não executa nada: o teste chama `preCalcular` com o
// PGlite e um cliente falso.

import type { ExecutorLeitura } from '../lib/db/leitura'
import { listarCasas } from '../lib/db/leitura'
import { executarAgente } from '../lib/agente/agente'
import type { SaidaDoAgente } from '../lib/agente/agente'
import type { ClienteLlm } from '../lib/agente/cliente'
import { chaveQueOModeloPede, clienteDoModelo, TENTATIVAS_FORA_DA_TELA } from '../lib/agente/cliente'
import { VERSAO_MOTOR, VERSAO_PROMPT, modeloDoAgente, modeloDoJuiz } from '../lib/agente/config'
import { gravarSemana } from '../lib/agente/gravar'
import { gravarExecucoes } from '../lib/db/ai-runs'
import type { ResultadoDaGravacao } from '../lib/agente/gravar'
import { lerDadosDaCasa, montarSemana } from '../lib/agente/semana-da-casa'
import { SEMANA_DO_SEED } from './seed'

export type OpcoesPreCalculo = {
  /** A semana a escrever. Padrão: a do seed. */
  semanaIso?: string
  /** AAAA-MM-DD, para tirar as fichas vencidas. Padrão: a data de hoje. */
  hoje?: string
  /** `null` ou ausente: só o reserva, sem rede. */
  cliente?: ClienteLlm | null
  /** `false` monta tudo e não grava. Padrão: grava. */
  escrever?: boolean
  /** O juiz do texto. Ausente: o texto que passa nas travas fica sem nota. */
  juiz?: ClienteLlm | null
  /** Só estas casas, pelo slug. Ausente: todas. Serve para semear uma casa nova sem reescrever as outras. */
  slugs?: readonly string[]
}

export type RelatorioDaCasa = {
  slug: string
  frentes: string[]
  saida: SaidaDoAgente | null
  gravacao: ResultadoDaGravacao | null
}

/** Uma saída sem cartão, para limpar a semana que ficou sem frente. */
function semanaVazia(): SaidaDoAgente {
  return {
    diagnostico: '',
    cartoes: [],
    fonteTexto: 'reserva',
    modelo: null,
    versaoPrompt: VERSAO_PROMPT,
    versaoMotor: VERSAO_MOTOR,
    hashEntrada: '',
    chamadasAoModelo: 0,
    achados: [],
    descartados: [],
    notaDoJuiz: null,
    execucoes: [],
  }
}

export async function preCalcular(
  db: ExecutorLeitura,
  opcoes: OpcoesPreCalculo = {}
): Promise<RelatorioDaCasa[]> {
  const semanaIso = opcoes.semanaIso ?? SEMANA_DO_SEED
  const hoje = opcoes.hoje ?? new Date().toISOString().slice(0, 10)
  const cliente = opcoes.cliente ?? null
  const escrever = opcoes.escrever ?? true

  const relatorio: RelatorioDaCasa[] = []
  for (const casa of await listarCasas(db)) {
    // Sem permissão, a casa não tem dado para ler (§3.2): nada se escreve.
    if (!casa.permissaoAtiva) continue
    if (opcoes.slugs && !opcoes.slugs.includes(casa.slug)) continue

    const dados = await lerDadosDaCasa(db, casa, semanaIso)
    const { eleitas, entrada } = montarSemana(dados, hoje)
    const saida = entrada.cartoes.length > 0 ? await executarAgente(entrada, cliente, { juiz: opcoes.juiz ?? null }) : null
    const gravacao = escrever
      ? await gravarSemana(db, casa.id, semanaIso, saida ?? semanaVazia())
      : null
    // Observabilidade: toda execução que gravou texto vai para `ai_runs`.
    if (escrever && saida) {
      await gravarExecucoes(db, saida.execucoes, { origem: 'pre_calculo', restauranteId: casa.id, semanaIso })
    }
    relatorio.push({ slug: casa.slug, frentes: eleitas.map((e) => e.frente), saida, gravacao })
  }
  return relatorio
}

// ---------------------------------------------------------------------------
// Linha de comando
// ---------------------------------------------------------------------------

function valorDe(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome)
  return i >= 0 ? args[i + 1] : undefined
}

async function principal(args: string[]): Promise<void> {
  const { clienteNeon } = await import('../lib/db/cliente')

  let cliente: ClienteLlm | null = null
  if (args.includes('--modelo')) {
    const modelo = modeloDoAgente()
    if (!modelo) throw new Error('--modelo pede MODELO_AGENTE no ambiente')
    if (!process.env[chaveQueOModeloPede(modelo)]) {
      throw new Error(`--modelo pede ${chaveQueOModeloPede(modelo)} no ambiente`)
    }
    cliente = clienteDoModelo(modelo, process.env, TENTATIVAS_FORA_DA_TELA)
  }
  // O juiz só entra junto com o modelo: o reserva é texto fixo, sem o que corrigir.
  let juiz: ClienteLlm | null = null
  const modeloJuiz = modeloDoJuiz()
  if (cliente && args.includes('--juiz')) {
    if (!modeloJuiz) throw new Error('--juiz pede MODELO_JUIZ no ambiente')
    juiz = clienteDoModelo(modeloJuiz, process.env, TENTATIVAS_FORA_DA_TELA)
  }
  const escrever = args.includes('--escrever')
  const db = clienteNeon()
  const host = (() => {
    try {
      return new URL(process.env.DATABASE_URL ?? '').host
    } catch {
      return '(endereço ilegível)'
    }
  })()
  console.log(`${escrever ? 'Gravando em' : 'Só mostrando, nada é gravado em'} ${host}`)

  const relatorio = await preCalcular(db, {
    semanaIso: valorDe(args, '--semana'),
    cliente,
    juiz,
    escrever,
    slugs: valorDe(args, '--casa')?.split(','),
  })
  for (const r of relatorio) {
    const s = r.saida
    console.log(
      `\n${r.slug}: ${r.frentes.join(', ') || 'nenhuma frente'}` +
        (s ? ` — ${s.fonteTexto}, ${s.chamadasAoModelo} chamada(s), ${s.achados.length} achado(s)` : '') +
        (s?.notaDoJuiz ? `, juiz: média ${s.notaDoJuiz.media}, piso ${s.notaDoJuiz.piso}${s.notaDoJuiz.aprovado ? ' (aprovado)' : ''}` : '')
    )
    if (s) {
      console.log(`  ${s.diagnostico}`)
      for (const c of s.cartoes) console.log(`  ${c.ordem}. ${c.titulo} — ${c.fraseAbertura}`)
      for (const a of s.achados) console.log(`  achado [${a.etapa}] ${a.detalhe}`)
    }
    if (r.gravacao) {
      const g = r.gravacao
      console.log(`  gravadas ${g.gravadas}, preservadas ${g.preservadas.length}, removidas ${g.removidas}`)
    }
  }
}

const executadoDireto = /pre-calcular\.[cm]?[jt]s$/.test(process.argv[1] ?? '')
if (executadoDireto) {
  principal(process.argv.slice(2)).catch((erro) => {
    console.error(erro instanceof Error ? erro.message : erro)
    process.exit(1)
  })
}
