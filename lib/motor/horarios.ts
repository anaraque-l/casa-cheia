// lib/motor/horarios.ts
//
// O mapa de check-ins por dia e refeição — a §4.3 da spec.
//
// **Check-in não é ocupação** (Inv. 3). Todo rótulo daqui diz "check-ins", e
// nunca "mesas" ou "lotação": o produto só vê quem marcou presença pelo Comer
// Fora, que é uma fração do salão. Chamar isso de lotação seria afirmar o que
// o dado não diz, e o teste varre os rótulos atrás dessas palavras.

import { nomear } from './numeros'
import { LIMITE_VAZIO, SEMANAS_MINIMAS_DE_MAPA } from './padroes'
import type { NumeroNomeado, Periodo } from './tipos'

export class ErroHorarios extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroHorarios'
  }
}

/** Check-ins **acumulados nas `semanas` do mapa**, por dia e período. */
export type Mapa = { diaSemana: number; periodo: Periodo; checkins: number }[]

export type Horario = { diaSemana: number; periodo: Periodo }

/** Ordem canônica de saída: período maior, dia menor. */
const ORDEM: readonly Periodo[] = ['almoco', 'jantar']

function mediana(valores: number[]): number {
  const v = [...valores].sort((a, b) => a - b)
  const meio = Math.floor(v.length / 2)
  return v.length % 2 === 1 ? v[meio] : (v[meio - 1] + v[meio]) / 2
}

/**
 * Lê o mapa e diz quais horários estão vazios e quais estão cheios.
 *
 * - **Regra do vazio:** a média semanal de check-ins do horário fica
 *   **abaixo** de `LIMITE_VAZIO` (0,5) vezes a mediana das médias da casa. O
 *   corte é estrito: média igual ao limite não é vazio.
 * - **Cheio** é a média na mediana ou acima.
 * - **Poucas semanas não decidem** (Inv. 2): com menos de
 *   `SEMANAS_MINIMAS_DE_MAPA`, as duas listas voltam vazias e
 *   `horarios_semanas_faltantes` diz quantas faltam. A tela diz "ainda não sei".
 *   A mediana e o limite continuam saindo, porque são descrição do que já se
 *   viu, não veredito sobre o que fazer.
 */
export function lerHorarios(
  m: Mapa,
  semanas: number
): {
  vazios: Horario[]
  cheios: Horario[]
  numeros: Record<string, NumeroNomeado>
} {
  if (!Array.isArray(m) || m.length === 0) {
    throw new ErroHorarios('mapa de horários vazio')
  }
  if (!Number.isInteger(semanas) || semanas < 1) {
    throw new ErroHorarios(`semanas precisa ser inteiro ≥ 1: ${String(semanas)}`)
  }

  const visto = new Set<string>()
  for (const h of m) {
    if (!Number.isInteger(h?.diaSemana) || h.diaSemana < 0 || h.diaSemana > 6) {
      throw new ErroHorarios(`dia da semana fora de 0..6: ${String(h?.diaSemana)}`)
    }
    if (h?.periodo !== 'almoco' && h?.periodo !== 'jantar') {
      throw new ErroHorarios(`período precisa ser almoco ou jantar: ${String(h?.periodo)}`)
    }
    if (typeof h?.checkins !== 'number' || !Number.isFinite(h.checkins) || h.checkins < 0) {
      throw new ErroHorarios(`check-ins precisa ser número ≥ 0: ${String(h?.checkins)}`)
    }
    const chave = `${h.diaSemana}-${h.periodo}`
    if (visto.has(chave)) throw new ErroHorarios(`horário repetido no mapa: ${chave}`)
    visto.add(chave)
  }

  const medias = m.map((h) => ({
    diaSemana: h.diaSemana,
    periodo: h.periodo,
    media: h.checkins / semanas
  }))

  const med = mediana(medias.map((x) => x.media))
  const limite = med * LIMITE_VAZIO
  const faltantes = Math.max(0, SEMANAS_MINIMAS_DE_MAPA - semanas)
  const decide = faltantes === 0

  const ordenar = (lista: typeof medias): Horario[] =>
    [...lista]
      .sort(
        (a, b) =>
          ORDEM.indexOf(a.periodo) - ORDEM.indexOf(b.periodo) || a.diaSemana - b.diaSemana
      )
      .map(({ diaSemana, periodo }) => ({ diaSemana, periodo }))

  const vazios = decide ? ordenar(medias.filter((x) => x.media < limite)) : []
  const cheios = decide ? ordenar(medias.filter((x) => x.media >= med)) : []

  return {
    vazios,
    cheios,
    numeros: {
      horarios_mediana_checkins: nomear(
        'horarios_mediana_checkins',
        med,
        'contagem',
        2,
        'mediana de check-ins por horário na semana'
      ),
      horarios_limite_vazio_checkins: nomear(
        'horarios_limite_vazio_checkins',
        limite,
        'contagem',
        2,
        'abaixo disso o horário conta como vazio, em check-ins por semana'
      ),
      horarios_vazios_contagem: nomear(
        'horarios_vazios_contagem',
        vazios.length,
        'contagem',
        0,
        'horários com poucos check-ins'
      ),
      horarios_semanas_faltantes: nomear(
        'horarios_semanas_faltantes',
        faltantes,
        'semana',
        0,
        'semanas de check-ins que ainda faltam para ler o mapa'
      )
    }
  }
}
