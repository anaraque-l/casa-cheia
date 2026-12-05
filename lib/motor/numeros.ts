// lib/motor/numeros.ts
//
// A regra do número nomeado, da §3.1 da spec.
//
// Nenhum número chega à tela ou ao prompt fora do dicionário que estas funções
// produzem. A trava da §4.4 depende disso: ela não procura números no texto,
// ela só aceita nomes que existem no dicionário.

import type { NumeroNomeado, UnidadeDeNumero } from './tipos'

export class ErroNumero extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroNumero'
  }
}

/**
 * Formatação pt-BR, feita à mão e de propósito.
 *
 * Não usa `Intl.NumberFormat`: o resultado do ICU varia entre versões de Node e
 * entre ambientes, e este link precisa ficar de pé por semanas sem ninguém
 * olhando. Um separador que muda sozinho no servidor seria um número errado na
 * tela, e a trava não pegaria — ela confere nome, não grafia.
 *
 * Milhar com ponto, decimal com vírgula, sempre com `casas` casas.
 */
export function formatarPtBr(valor: number, casas: number): string {
  if (!Number.isFinite(valor)) {
    throw new ErroNumero(`valor não finito: ${String(valor)}`)
  }
  if (!Number.isInteger(casas) || casas < 0 || casas > 6) {
    throw new ErroNumero(`casas inválidas: ${String(casas)}`)
  }

  const negativo = valor < 0 || Object.is(valor, -0)
  const fixo = Math.abs(valor).toFixed(casas)
  const [inteiro, decimal] = fixo.split('.')

  let comMilhar = ''
  for (let i = 0; i < inteiro.length; i++) {
    if (i > 0 && (inteiro.length - i) % 3 === 0) comMilhar += '.'
    comMilhar += inteiro[i]
  }

  const corpo = decimal ? `${comMilhar},${decimal}` : comMilhar
  return negativo && Number(fixo) !== 0 ? `-${corpo}` : corpo
}

/**
 * Monta um número nomeado. Determinística: mesma entrada, mesma saída, sempre.
 *
 * **Convenção de `pp`, decidida aqui e escrita para não virar armadilha:** o
 * `valor` de uma unidade `pp` já está em pontos percentuais — 86 quer dizer
 * 86%, não 0,86. `nomear` só acrescenta o `%`, nunca multiplica por 100. Uma
 * multiplicação escondida dentro da formatação é exatamente o tipo de
 * transformação silenciosa que faz um número trocar de significado entre a
 * tela e o prompt. Quem guarda razão em 0..1 (as colunas `numeric(5,4)` do
 * banco) converte **antes** de chamar `nomear`.
 */
export function nomear(
  nome: string,
  valor: number,
  unidade: UnidadeDeNumero,
  casas: number,
  rotulo: string
): NumeroNomeado {
  if (!/^[a-z][a-z0-9_]{2,40}$/.test(nome)) {
    throw new ErroNumero(
      `nome fora da forma do marcador da §4.4: ${JSON.stringify(nome)}`
    )
  }
  // Um p ou um piso de p e numero puro entre 0 e 1, sem sufixo nenhum. Nao usa
  // 'pp' de proposito: 0,0625 nao e 6,25 pontos percentuais de coisa alguma, e
  // quem lesse assim leria um p quase significante como um efeito de 6 pontos.
  if (unidade === 'probabilidade' && !(valor >= 0 && valor <= 1)) {
    throw new ErroNumero(
      `probabilidade fora de 0..1 em ${nome}: ${JSON.stringify(valor)}`
    )
  }
  const corpo = formatarPtBr(valor, casas)
  // Em pt-BR o sinal vem antes do simbolo: -R$ 76,00, nunca R$ -76,00. Importa
  // porque a margem incremental negativa aparece na tela (Inv. 5 da 3.9), e um
  // sinal no lugar errado e a diferenca entre um prejuizo lido e um nao lido.
  const formatado =
    unidade === 'BRL'
      ? corpo.startsWith('-')
        ? `-R$ ${corpo.slice(1)}`
        : `R$ ${corpo}`
      : unidade === 'pp'
        ? `${corpo}%`
        : corpo

  return { nome, valor, unidade, casas, formatado, rotulo }
}

/**
 * Funde dicionários. Nome duplicado com valor igual é aceito; com valor
 * diferente, lança (§3.1, Invariante 2).
 *
 * É esta função que impede duas partes do motor de chamarem coisas diferentes
 * pelo mesmo nome — o erro que a Invariante 6 da §3.9 generalizou.
 */
export function fundir(
  ...dicts: Record<string, NumeroNomeado>[]
): Record<string, NumeroNomeado> {
  const saida: Record<string, NumeroNomeado> = {}
  for (const d of dicts) {
    for (const [nome, n] of Object.entries(d)) {
      const existente = saida[nome]
      if (existente && existente.valor !== n.valor) {
        throw new ErroNumero(
          `nome "${nome}" com dois valores: ${existente.valor} e ${n.valor}`
        )
      }
      saida[nome] = n
    }
  }
  return saida
}
