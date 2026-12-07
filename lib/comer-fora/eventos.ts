// lib/comer-fora/eventos.ts
//
// O caminho de volta: o que o Comer Fora devolve ao Casa Cheia. Fonte da
// verdade: docs/spec-api-conexao-comer-fora.md §7.
//
// Duas decisões que este arquivo guarda:
//
// 1. **A assinatura é conferida antes de olhar o corpo.** Corpo malformado com
//    assinatura inválida é 401, não 422: quem não tem o segredo não descobre,
//    pela resposta, se o `acaoId` existe.
// 2. **A saída é a entrada de `historico` que `lib/dados/contrato.ts` aceita**,
//    e não um formato novo. O medidor do produto lê sem tradução.

import { PacoteDeEventos, problemasDoZod, type ProblemaDoPedido } from './contrato'
import { conferirAssinatura, FRASE_DA_ASSINATURA } from './assinatura'
import type { Repositorio } from './repositorio'
import { FRENTE_DA_ACAO, type AcaoPublicada, type EntradaDeHistorico, type LinhaDeEvento, type SemanaAgregada } from './tipos'

/** O benefício que cada ação representa, no vocabulário de `TipoBeneficio` do motor. */
const BENEFICIO_DA_ACAO = {
  cupom_em_horario: { tipo: 'cupom' },
  mensagem_perto_do_premio: { tipo: 'cartela' },
  troca_de_cartela: { tipo: 'cartela' },
  display_no_salao: { tipo: 'cortesia' },
} as const

export function somarSemana(dias: LinhaDeEvento[]): SemanaAgregada {
  return dias.reduce<SemanaAgregada>(
    (soma, d) => ({
      elegiveisTratados: soma.elegiveisTratados + d.elegiveisTratados,
      visitasTratados: soma.visitasTratados + d.visitasTratados,
      elegiveisControle: soma.elegiveisControle + d.elegiveisControle,
      visitasControle: soma.visitasControle + d.visitasControle,
      resgates: soma.resgates + d.resgates,
    }),
    { elegiveisTratados: 0, visitasTratados: 0, elegiveisControle: 0, visitasControle: 0, resgates: 0 }
  )
}

/**
 * As mesmas três regras que `SemanaDoControle` cobra em `lib/dados/contrato.ts`,
 * conferidas aqui na soma. Repetidas de propósito: o contrato de lá roda sobre
 * a semana inteira da casa, e este pacote precisa ser recusado na porta, com o
 * campo que está errado.
 */
function problemasDaSoma(semana: SemanaAgregada): ProblemaDoPedido[] {
  const problemas: ProblemaDoPedido[] = []
  if (semana.elegiveisTratados === 0 && semana.visitasTratados > 0)
    problemas.push({ campo: 'dias', problema: 'visita de tratado sem tratado elegível' })
  if (semana.elegiveisControle === 0 && semana.visitasControle > 0)
    problemas.push({ campo: 'dias', problema: 'visita de controle sem controle elegível' })
  if (semana.resgates > semana.visitasTratados)
    problemas.push({ campo: 'dias', problema: 'mais resgates do que visitas de quem recebeu' })
  return problemas
}

export function entradaDeHistorico(acao: AcaoPublicada, dias: LinhaDeEvento[]): EntradaDeHistorico {
  return {
    frente: FRENTE_DA_ACAO[acao.tipo],
    beneficio: BENEFICIO_DA_ACAO[acao.tipo],
    semanas: [somarSemana(dias)],
  }
}

export type ResultadoDosEventos =
  | { ok: true; acaoId: string; semanaIso: string; entradaDeHistorico: EntradaDeHistorico }
  | { ok: false; erro: 'assinatura_invalida'; motivo: string }
  | { ok: false; erro: 'acao_desconhecida' }
  | { ok: false; erro: 'pacote_invalido'; problemas: ProblemaDoPedido[] }

export type ContextoDosEventos = {
  repositorio: Repositorio
  segredo: string
  /** O corpo **cru**, como chegou: a assinatura é sobre estes bytes, não sobre o objeto. */
  corpoCru: string
  assinatura: string | null | undefined
}

export async function receberEventos(ctx: ContextoDosEventos): Promise<ResultadoDosEventos> {
  const veredito = conferirAssinatura(ctx.segredo, ctx.corpoCru, ctx.assinatura)
  if (!veredito.valida) {
    return { ok: false, erro: 'assinatura_invalida', motivo: FRASE_DA_ASSINATURA[veredito.motivo] }
  }

  let bruto: unknown
  try {
    bruto = JSON.parse(ctx.corpoCru)
  } catch {
    return {
      ok: false,
      erro: 'pacote_invalido',
      problemas: [{ campo: '(corpo)', problema: 'o corpo não é JSON' }],
    }
  }

  const lido = PacoteDeEventos.safeParse(bruto)
  if (!lido.success) return { ok: false, erro: 'pacote_invalido', problemas: problemasDoZod(lido.error) }

  const acao = await ctx.repositorio.porId(lido.data.acaoId)
  if (!acao) return { ok: false, erro: 'acao_desconhecida' }

  const problemas = problemasDaSoma(somarSemana(lido.data.dias))
  if (problemas.length > 0) return { ok: false, erro: 'pacote_invalido', problemas }

  await ctx.repositorio.guardarEventos(acao.id, lido.data.dias)

  return {
    ok: true,
    acaoId: acao.id,
    semanaIso: lido.data.semanaIso,
    entradaDeHistorico: entradaDeHistorico(acao, lido.data.dias),
  }
}
