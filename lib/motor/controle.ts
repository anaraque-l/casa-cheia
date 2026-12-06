// lib/motor/controle.ts
//
// O grupo de controle por cliente — a §4.5 da spec.
//
// É daqui que sai o único número que a tela de Resultados pode chamar de
// "aconteceu". A conta do benefício (§4.4) dá faixa e equilíbrio; o que de
// fato voltou só se sabe comparando quem recebeu a ação extra com quem não
// recebeu. O sorteio acontece dentro do Comer Fora, e o dono nunca vê quem
// ficou de fora — aqui só chegam agregados dos dois grupos.
//
// Sem I/O, sem relógio, sem `Math.random`: o intervalo é fórmula fechada
// (aproximação normal da diferença de duas proporções), não bootstrap.

import { nomear } from './numeros'
import { ErroUnidade } from './unidade'
import type { Intervalo, NumeroNomeado } from './tipos'

/**
 * Z de 95% de um lado, para o intervalo de 90% dos dois lados. Constante
 * exportada, e não número solto na fórmula: quem mudar a confiança muda isto,
 * e precisa saber que está mudando.
 */
export const Z_90 = 1.6448536269514722

/**
 * §4.5, Inv. 2 — abaixo disto o controle não decide nada. Escolha de produto:
 * com menos gente o intervalo fica tão largo que todo veredito seria "ainda
 * não sei" de qualquer forma, e mostrá-lo convidaria a ler ruído como efeito.
 */
export const ELEGIVEIS_MINIMOS_NO_CONTROLE = 30

export type EntradaControle = {
  elegiveisTratados: number
  visitasTratados: number
  elegiveisControle: number
  visitasControle: number
  resgates: number
  /**
   * Quantas semanas o controle já acumulou. [INFERÊNCIA] A spec pede o número
   * `controle_semanas_acumuladas` sem dizer de onde ele vem; como o motor não
   * tem relógio nem banco, ele entra pela entrada e vale 1 por omissão.
   */
  semanasAcumuladas?: number
}

export type Veredito = 'acima_do_equilibrio' | 'abaixo_do_equilibrio' | 'ainda_nao_sei'

function conferirContagem(valor: unknown, campo: string): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0) {
    throw new ErroUnidade(`${campo} precisa ser número ≥ 0, e chegou ${JSON.stringify(valor)}`)
  }
  return valor
}

const preso = (x: number) => Math.min(1, Math.max(0, x))

/**
 * Estima `f`, a fração dos resgates que foi visita a mais.
 *
 * 1. As visitas a mais são `(taxaTratados − taxaControle) × elegiveisTratados`.
 * 2. `f` é visitas a mais ÷ resgates, preso em [0, 1].
 * 3. O intervalo de 90% vem da aproximação normal da diferença de duas
 *    proporções, e depois é levado para a escala de `f` pela mesma conta do
 *    passo 1 e 2.
 *
 * **Limite declarado:** a variância de proporção supõe taxa entre 0 e 1, ou
 * seja, no máximo uma visita por elegível na janela. Acima disso ela é presa
 * em 1 e o intervalo sai conservador — mais largo do que o exato, nunca mais
 * estreito. Não é a fórmula certa para contagem de visitas repetidas, e a
 * calibragem que o eval E1 mede é a desta fórmula, não a de outra.
 *
 * Devolve `f = null` quando o controle é pequeno demais (Inv. 2) ou não houve
 * resgate: sem denominador não há fração, e inventar zero seria dizer que o
 * benefício não trouxe ninguém.
 */
export function estimarF(r: EntradaControle): {
  f: Intervalo | null
  visitasAMais: number
  numeros: Record<string, NumeroNomeado>
} {
  const nT = conferirContagem(r?.elegiveisTratados, 'elegiveisTratados')
  const vT = conferirContagem(r?.visitasTratados, 'visitasTratados')
  const nC = conferirContagem(r?.elegiveisControle, 'elegiveisControle')
  const vC = conferirContagem(r?.visitasControle, 'visitasControle')
  const resgates = conferirContagem(r?.resgates, 'resgates')
  const semanas = r?.semanasAcumuladas ?? 1
  conferirContagem(semanas, 'semanasAcumuladas')

  const taxaT = nT > 0 ? vT / nT : 0
  const taxaC = nC > 0 ? vC / nC : 0
  const visitasAMais = (taxaT - taxaC) * nT

  const temDado = nC >= ELEGIVEIS_MINIMOS_NO_CONTROLE && nT > 0 && resgates > 0

  let f: Intervalo | null = null
  if (temDado) {
    const pT = preso(taxaT)
    const pC = preso(taxaC)
    const erro = Math.sqrt((pT * (1 - pT)) / nT + (pC * (1 - pC)) / nC)
    const margem = Z_90 * erro
    const paraF = (diferenca: number) => preso((diferenca * nT) / resgates)
    f = {
      baixo: paraF(taxaT - taxaC - margem),
      alto: paraF(taxaT - taxaC + margem),
      confianca: 0.9
    }
  }

  const numeros: Record<string, NumeroNomeado> = {
    controle_visitas_a_mais: nomear(
      'controle_visitas_a_mais',
      visitasAMais,
      'pessoa',
      1,
      'visitas que não teriam acontecido sem a ação'
    ),
    controle_semanas_acumuladas: nomear(
      'controle_semanas_acumuladas',
      semanas,
      'semana',
      0,
      'semanas de medida já acumuladas'
    )
  }
  if (f) {
    numeros.controle_f_baixo = nomear(
      'controle_f_baixo',
      f.baixo,
      'probabilidade',
      3,
      'limite baixo da fração de resgates que foi visita a mais'
    )
    numeros.controle_f_alto = nomear(
      'controle_f_alto',
      f.alto,
      'probabilidade',
      3,
      'limite alto da fração de resgates que foi visita a mais'
    )
  }

  return { f, visitasAMais, numeros }
}

/**
 * §4.5, Inv. 1 — o veredito só é dado quando o intervalo inteiro está de um
 * lado do equilíbrio. Sobreposto, ou sem `f`, a tela diz **"ainda não sei"**.
 */
export function veredito(f: Intervalo | null, equilibrio: number): Veredito {
  if (!f) return 'ainda_nao_sei'
  if (typeof equilibrio !== 'number' || !Number.isFinite(equilibrio)) {
    return 'ainda_nao_sei'
  }
  if (f.baixo > equilibrio) return 'acima_do_equilibrio'
  if (f.alto < equilibrio) return 'abaixo_do_equilibrio'
  return 'ainda_nao_sei'
}

/**
 * O valor que aconteceu, em reais: `visitasAMais × g − resgates × c`.
 *
 * Sem piso em zero, como toda conta de dinheiro do motor: um benefício que não
 * trouxe ninguém aparece como o custo que teve.
 */
export function valorFinal(
  visitasAMais: number,
  g: number,
  resgates: number,
  c: number
): { numeros: Record<string, NumeroNomeado> } {
  if (typeof visitasAMais !== 'number' || !Number.isFinite(visitasAMais)) {
    throw new ErroUnidade(`visitasAMais precisa ser número finito: ${String(visitasAMais)}`)
  }
  conferirContagem(g, 'g')
  conferirContagem(resgates, 'resgates')
  conferirContagem(c, 'c')

  return {
    numeros: {
      resultado_valor_final: nomear(
        'resultado_valor_final',
        visitasAMais * g - resgates * c,
        'BRL',
        2,
        'o que a ação deixou na casa, medido pelo grupo de controle'
      )
    }
  }
}
