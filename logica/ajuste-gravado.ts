// logica/ajuste-gravado.ts — o ajuste do dono, como ele volta do banco
//
// O `ajuste_do_dono` é jsonb: quem grava confere a forma (lib/db/decisao.ts),
// mas quem lê não confia nisso às cegas. Aqui só passa o que o cartão e o
// editor sabem mostrar; o resto vira nulo, e a tela fica com o que a IA propôs.

import type { AjusteGravado } from '../contratos/semana'
import { formatarPtBr } from '../lib/motor/numeros'

const TIPOS = ['cupom', 'cashback', 'item_gratis', 'cortesia', 'leve2pague1'] as const
const PERIODOS = ['almoco', 'jantar', 'dia_todo'] as const

function numero(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v)
}

export function lerAjusteGravado(bruto: unknown): AjusteGravado | null {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null
  const a = bruto as Record<string, unknown>

  if ('metaCartela' in a || 'seloInicial' in a) {
    if (!numero(a.metaCartela) || !numero(a.seloInicial)) return null
    if (a.seloInicial < 0 || a.seloInicial >= a.metaCartela) return null
    return { editor: 'cartela', metaCartela: a.metaCartela, seloInicial: a.seloInicial }
  }

  const tipo = TIPOS.find((t) => t === a.tipo)
  const periodo = PERIODOS.find((p) => p === a.periodo)
  const dias = a.diasSemana
  if (!tipo || !periodo) return null
  if (!numero(a.valor) || !numero(a.tetoResgatesSemana) || !numero(a.validadeDias)) return null
  if (a.minimoPedido !== null && !numero(a.minimoPedido)) return null
  if (!Array.isArray(dias) || dias.length === 0 || !dias.every((d) => numero(d) && d >= 0 && d <= 6)) {
    return null
  }
  return {
    editor: 'beneficio',
    tipo,
    valor: a.valor,
    minimoPedido: a.minimoPedido as number | null,
    tetoResgatesSemana: a.tetoResgatesSemana,
    validadeDias: a.validadeDias,
    periodo,
    diasSemana: dias as number[],
  }
}

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'] as const
function quando(periodo: (typeof PERIODOS)[number], dias: readonly number[]): string {
  const lista = listaDeDias(dias)
  if (periodo === 'dia_todo') return `${lista}, o dia todo`
  return `${periodo === 'almoco' ? 'no almoço' : 'no jantar'} de ${lista}`
}

function reais(v: number): string {
  return `R$ ${formatarPtBr(v, 2)}`
}

function listaDeDias(dias: readonly number[]): string {
  // Segunda primeiro, domingo por último: a ordem da semana do restaurante.
  const nomes = [...dias].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => DIAS[d])
  if (nomes.length === 7) return 'todos os dias'
  if (nomes.length === 1) return nomes[0]
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`
}

/** O que o dono montou, numa frase para o cartão da semana. */
export function fraseDoAjuste(a: AjusteGravado): string {
  if (a.editor === 'cartela') {
    return a.seloInicial > 0
      ? `Você aprovou a cartela de ${formatarPtBr(a.metaCartela, 0)} selos, com ${formatarPtBr(a.seloInicial, 0)} já marcados na primeira visita.`
      : `Você aprovou a cartela de ${formatarPtBr(a.metaCartela, 0)} selos.`
  }
  const oQue = {
    cupom: `um cupom de ${reais(a.valor)}`,
    cashback: `um cashback de ${formatarPtBr(a.valor, 0)}%`,
    item_gratis: `um item grátis que custa ${reais(a.valor)} para a casa`,
    cortesia: `uma cortesia que custa ${reais(a.valor)} para a casa`,
    leve2pague1: `leve 2, pague 1, com o segundo prato a ${reais(a.valor)} para a casa`,
  }[a.tipo]
  return `Você ajustou para ${oQue}, ${quando(a.periodo, a.diasSemana)}, até ${formatarPtBr(a.tetoResgatesSemana, 0)} resgates na semana.`
}
