// lib/motor/margem.ts
//
// Margem incremental, canibalização e rateio da recompensa — a §3.9 da spec.
//
// É a parte do motor que fala de dinheiro, e por isso é a que mais precisa da
// B11: um ticket declarado por comanda entrando aqui sem conversão não dá erro,
// dá margem errada. Por isso a assinatura pede `ticketPorPessoa` e a função
// recusa em tempo de execução qualquer coisa que não seja número finito.

import { nomear, fundir } from './numeros'
import { ErroUnidade } from './unidade'
import type { NumeroNomeado } from './tipos'

/** Número finito, ou `ErroUnidade` com o campo que chegou torto. */
function conferirNumero(valor: unknown, campo: string): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new ErroUnidade(
      `${campo} precisa ser número finito já em pessoa/R$ por pessoa, ` +
        `e chegou ${JSON.stringify(valor)}`
    )
  }
  return valor
}

function conferirNaoNegativo(valor: unknown, campo: string): number {
  const n = conferirNumero(valor, campo)
  if (n < 0) throw new ErroUnidade(`${campo} não pode ser negativo: ${n}`)
  return n
}

export type EntradaMargem = {
  /** Em **pessoa**, por semana. Nunca em comanda. */
  clientesAMais: number
  /** R$ **por pessoa**. Ticket por comanda precisa passar por `ticketPorPessoa` antes. */
  ticketPorPessoa: number
  /** Fração de 0 a 1. 0,35 é 35%. */
  cmv: number
  /** R$ gastos na semana com o 2x1. */
  custoDoisPorUm: number
  recompensasNaSemana: number
  custoPorRecompensa: number
  /** Visitas da cartela na semana, o denominador do rateio. */
  visitasDaCartelaNaSemana: number
}

/**
 * Rateio da recompensa (§3.9, Inv. 3).
 *
 * A visita da cartela é a preço normal: só a visita da recompensa custa. O
 * custo total das recompensas é dividido pelas visitas da cartela para dizer
 * quanto cada visita carregou.
 *
 * `custoRateadoPorVisita` é número nomeado desde que a §3.9 ganhou a
 * Invariante 6b e a chave `custo_rateado_por_visita` entrou em
 * `NOMES_DE_NUMERO`. A ordem é a regra, e ela foi respeitada: enquanto o nome
 * não estava na lista, o valor existia como campo e não ia para a tela.
 *
 * Sem visitas de cartela na semana, o rateado é 0 — não é divisão por zero
 * disfarçada de infinito, é a leitura certa: não houve visita para carregar o
 * custo, e o total continua aparecendo inteiro.
 */
export function ratearRecompensa(
  recompensas: number,
  custoPorRecompensa: number,
  visitasDaCartela: number
): {
  custoRateadoPorVisita: number
  custoTotal: number
  numeros: Record<string, NumeroNomeado>
} {
  const r = conferirNaoNegativo(recompensas, 'recompensas')
  const c = conferirNaoNegativo(custoPorRecompensa, 'custoPorRecompensa')
  const v = conferirNaoNegativo(visitasDaCartela, 'visitasDaCartela')

  const custoTotal = r * c
  const custoRateadoPorVisita = v > 0 ? custoTotal / v : 0

  return {
    custoRateadoPorVisita,
    custoTotal,
    numeros: {
      custo_recompensa: nomear(
        'custo_recompensa',
        custoTotal,
        'BRL',
        2,
        'custo das recompensas na semana'
      ),
      custo_rateado_por_visita: nomear(
        'custo_rateado_por_visita',
        custoRateadoPorVisita,
        'BRL',
        2,
        'quanto cada visita da cartela carregou de recompensa'
      )
    }
  }
}

/**
 * Margem incremental da semana (§3.9, Inv. 1).
 *
 * clientesAMais × ticketPorPessoa × (1 − cmv) − custoDoisPorUm − custoTotal
 *
 * **Nada aqui põe piso em zero** (Inv. 5). Benefício que custa mais do que
 * traz devolve número negativo, e a tela mostra o negativo. O produto não
 * esconde resultado ruim — esconder seria pior que não medir.
 */
export function calcularMargem(e: EntradaMargem): {
  margemIncremental: number
  numeros: Record<string, NumeroNomeado>
} {
  const clientesAMais = conferirNumero(e?.clientesAMais, 'clientesAMais')
  const ticket = conferirNumero(e?.ticketPorPessoa, 'ticketPorPessoa')
  const cmv = conferirNumero(e?.cmv, 'cmv')
  const custoDoisPorUm = conferirNaoNegativo(e?.custoDoisPorUm, 'custoDoisPorUm')

  if (cmv < 0 || cmv > 1) {
    throw new ErroUnidade(
      `cmv é fração de 0 a 1, e chegou ${cmv} — 35% se escreve 0,35`
    )
  }

  const rateio = ratearRecompensa(
    e?.recompensasNaSemana,
    e?.custoPorRecompensa,
    e?.visitasDaCartelaNaSemana
  )

  const receitaIncremental = clientesAMais * ticket
  const margemIncremental =
    receitaIncremental * (1 - cmv) - custoDoisPorUm - rateio.custoTotal

  return {
    margemIncremental,
    numeros: fundir(
      {
        clientes_a_mais: nomear(
          'clientes_a_mais',
          clientesAMais,
          'pessoa',
          0,
          'clientes a mais por semana'
        ),
        ticket_medio: nomear('ticket_medio', ticket, 'BRL', 2, 'ticket médio por pessoa'),
        // a convenção de `pp`: o valor já vem em pontos percentuais, e
        // `nomear` só acrescenta o %. A fração vira pp aqui, uma vez só.
        cmv_percentual: nomear(
          'cmv_percentual',
          cmv * 100,
          'pp',
          1,
          'custo da mercadoria vendida'
        ),
        margem_incremental: nomear(
          'margem_incremental',
          margemIncremental,
          'BRL',
          2,
          'margem incremental na semana'
        )
      },
      rateio.numeros
    )
  }
}

/**
 * Canibalização (§3.9, Inv. 4 e Inv. 6).
 *
 * canibalizados = max(0, checkinsComBeneficio − clientesAMais)
 * taxa = canibalizados ÷ checkinsComBeneficio
 *
 * Os campos de retorno são `canibalizados` e `taxa`, curtos porque são locais à
 * função. As chaves de `numeros` são `canibalizados` e **`taxa_canibalizacao`**:
 * `numeros` é espaço de nome único da leitura inteira, e uma razão chamada
 * `taxa` solta é a forma mais fácil de um número trocar de significado entre a
 * tela e o prompt.
 *
 * `taxa` sai em **pontos percentuais** (86 é 86%), igual ao resto do motor.
 */
export function calcularCanibalizacao(a: {
  checkinsComBeneficio: number
  clientesAMais: number
}): { canibalizados: number; taxa: number; numeros: Record<string, NumeroNomeado> } {
  const checkins = conferirNaoNegativo(a?.checkinsComBeneficio, 'checkinsComBeneficio')
  const clientesAMais = conferirNumero(a?.clientesAMais, 'clientesAMais')

  const canibalizados = Math.max(0, checkins - clientesAMais)
  const taxa = checkins > 0 ? (canibalizados / checkins) * 100 : 0

  return {
    canibalizados,
    taxa,
    numeros: {
      canibalizados: nomear(
        'canibalizados',
        canibalizados,
        'pessoa',
        0,
        'clientes que já viriam e usaram o benefício'
      ),
      taxa_canibalizacao: nomear(
        'taxa_canibalizacao',
        taxa,
        'pp',
        0,
        'parte do benefício que foi para quem já viria'
      )
    }
  }
}
