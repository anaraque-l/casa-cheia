// lib/dados/contrato.ts
//
// Etapa "validar" do tratamento da semana: o contrato do dado que entra no
// motor.
//
// O motor confia no que recebe. Antes desta etapa, uma contagem negativa ou
// uma semana sem formato viravam número na tela sem ninguém ver. Agora o dado
// da casa passa por este contrato antes de qualquer conta: o que não cumpre
// não vira cartão, vira "ainda não sei", com o problema escrito.
//
// O contrato fala de **agregado**. Nenhum campo aqui identifica cliente: é
// contagem por dia, por turno, por faixa de selos e por grupo do sorteio.

import { z } from 'zod'

const contagem = z.number().int().nonnegative()
const dinheiro = z.number().finite().positive()

/** Semana ISO, a chave de tempo de todo agregado do produto: `2026-W49`. */
export const SemanaIso = z.string().regex(/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/, 'semana fora do formato AAAA-Wnn')

const Periodo = z.enum(['almoco', 'jantar'])

const SemanaDoControle = z
  .object({
    elegiveisTratados: contagem,
    visitasTratados: contagem,
    elegiveisControle: contagem,
    visitasControle: contagem,
    resgates: contagem,
  })
  .refine((s) => s.elegiveisTratados > 0 || s.visitasTratados === 0, 'visita de tratado sem tratado elegível')
  .refine((s) => s.elegiveisControle > 0 || s.visitasControle === 0, 'visita de controle sem controle elegível')
  .refine((s) => s.resgates <= s.visitasTratados, 'mais resgates do que visitas de quem recebeu')

/**
 * O contrato de `DadosDaCasa` (lib/agente/semana-da-casa.ts). Mesmos campos,
 * com as regras que o tipo do TypeScript não consegue dizer: inteiro, não
 * negativo, faixa de selos dentro da cartela, margem entre 0 e 1.
 */
export const ContratoDaSemana = z
  .object({
    margem: z.number().gt(0).lt(1).nullable(),
    ticket: z.object({ valor: dinheiro, unidade: z.enum(['pessoa', 'comanda']) }).nullable(),
    cartela: z
      .object({
        totalSelos: z.number().int().min(2),
        selosBoasVindas: contagem,
        distribuicao: z.array(z.object({ selos: contagem, clientes: contagem })),
        vencendoEm7Dias: contagem,
      })
      .refine((c) => c.selosBoasVindas < c.totalSelos, 'selo de boas-vindas não pode fechar a cartela')
      .refine((c) => c.distribuicao.every((l) => l.selos < c.totalSelos), 'faixa de selos fora da cartela')
      .refine(
        (c) => new Set(c.distribuicao.map((l) => l.selos)).size === c.distribuicao.length,
        'faixa de selos repetida'
      )
      .refine(
        (c) => c.vencendoEm7Dias <= c.distribuicao.reduce((s, l) => s + l.clientes, 0),
        'mais selos vencendo do que cartelas ativas'
      )
      .nullable(),
    decidiuSobreTroca: z.boolean(),
    horarios: z.object({
      semanas: contagem,
      mapa: z.array(
        z.object({
          diaSemana: z.number().int().min(0).max(6),
          periodo: Periodo,
          checkins: z.number().finite().nonnegative(),
        })
      ),
    }),
    usaDisplay: z.boolean().nullable(),
    historico: z.array(
      z.object({
        frente: z.enum(['cartela', 'horario_vazio', 'salao', 'retorno']),
        beneficio: z.unknown(),
        semanas: z.array(SemanaDoControle),
      })
    ),
  })
  .refine((d) => d.horarios.semanas > 0 || d.horarios.mapa.length === 0, 'mapa de horários sem semana contada')

export type ProblemaDoDado = { campo: string; problema: string }

export type ResultadoDoContrato = { valido: true } | { valido: false; problemas: ProblemaDoDado[] }

/** Confere o dado da casa contra o contrato. Reúne todos os problemas, não para no primeiro. */
export function conferirContrato(dados: unknown): ResultadoDoContrato {
  const r = ContratoDaSemana.safeParse(dados)
  if (r.success) return { valido: true }
  return {
    valido: false,
    problemas: r.error.issues.map((i) => ({
      campo: i.path.length > 0 ? i.path.join('.') : '(semana)',
      problema: i.message,
    })),
  }
}
