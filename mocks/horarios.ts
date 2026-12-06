// O mapa de check-ins de cada casa, em fixture.
//
// [INFERÊNCIA] Enquanto o banco (bloco N4) não é a fonte da tela, o mapa vem
// daqui. Os números da cantina são os da `public/proposta-final.html` — almoço
// 18/15/17/19/26/38/41 e jantar 9/6/8/14/33/44/21, de segunda a domingo.
//
// A fixture declara a **média por semana** de cada turno, que é a premissa, e
// já a entrega como número nomeado: a tela nunca divide nem soma nada. O mapa
// que vai para `lerHorarios` é o acumulado nas semanas, que é o que o motor
// espera.
//
// `diaSemana` segue a convenção do JavaScript: 0 é domingo.

import { nomear } from '@/lib/motor/numeros'
import type { Mapa, Horario } from '@/lib/motor/horarios'
import type { NumeroNomeado, Periodo } from '@/lib/motor/tipos'

export type HorariosDaCasa = {
  /** Check-ins somados nas `semanas` do mapa, como o motor pede. */
  mapa: Mapa
  semanas: number
  /** Média por semana de cada turno, já nomeada. Chave: `chaveDoTurno`. */
  numeros: Record<string, NumeroNomeado>
}

/** Rótulos dos dias na ordem do `diaSemana`. */
export const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const

/**
 * A ordem das colunas na tela: de segunda a domingo, como o dono lê a semana
 * e como a grade da proposta mostra. O valor é o `diaSemana` (0 é domingo).
 */
export const ORDEM_DA_SEMANA = [1, 2, 3, 4, 5, 6, 0] as const

export const PERIODOS: readonly { chave: Periodo; rotulo: string }[] = [
  { chave: 'almoco', rotulo: 'Almoço' },
  { chave: 'jantar', rotulo: 'Jantar' },
]

/** A chave do número nomeado de um turno. Serve de ponte tela↔fixture. */
export function chaveDoTurno(h: Horario): string {
  return `horarios_checkins_${h.diaSemana}_${h.periodo}`
}

function montar(
  almocoPorSemana: readonly number[],
  jantarPorSemana: readonly number[],
  semanas: number
): Pick<HorariosDaCasa, 'mapa' | 'numeros'> {
  const mapa: Mapa = []
  const numeros: Record<string, NumeroNomeado> = {}
  for (let dia = 0; dia <= 6; dia += 1) {
    for (const { chave } of PERIODOS) {
      const media = chave === 'almoco' ? almocoPorSemana[dia] : jantarPorSemana[dia]
      mapa.push({ diaSemana: dia, periodo: chave, checkins: media * semanas })
      numeros[chaveDoTurno({ diaSemana: dia, periodo: chave })] = nomear(
        chaveDoTurno({ diaSemana: dia, periodo: chave }),
        media,
        'contagem',
        0,
        'check-ins por semana neste turno'
      )
    }
  }
  numeros['horarios_semanas_no_mapa'] = nomear(
    'horarios_semanas_no_mapa',
    semanas,
    'semana',
    0,
    'semanas de check-ins que o mapa já acumulou'
  )
  return { mapa, numeros }
}

export const HORARIOS_POR_CASA: Readonly<Record<string, HorariosDaCasa>> = {
  // Dom, Seg, Ter, Qua, Qui, Sex, Sáb
  'cantina-do-bairro': {
    semanas: 4,
    ...montar([41, 18, 15, 17, 19, 26, 38], [21, 9, 6, 8, 14, 33, 44], 4),
  },
  'cafe-da-praca': {
    // Semana 1: o mapa existe, mas três semanas é o mínimo para ele decidir.
    // A tela mostra o que já se viu e diz quantas semanas faltam.
    semanas: 1,
    ...montar([12, 9, 8, 9, 11, 14, 16], [4, 3, 2, 3, 5, 9, 11], 1),
  },
  'bistro-da-vila': {
    semanas: 12,
    ...montar([33, 24, 22, 26, 29, 40, 46], [28, 19, 17, 21, 27, 52, 58], 12),
  },
}
