// A decisão do dono sobre uma ação da semana, como máquina pura.
//
// Fonte: spec §7.2 (contenção de dano) e §7.3 (transparência e desfazer).
//
// Por que isto é função pura e não estado solto dentro do componente: as duas
// travas da §7.2 que a tela precisa provar — o pior caso visível antes do
// botão e a segunda confirmação acima do limite — são regras, não pixels. Em
// função pura elas se testam sem navegador, e o teste de componente fica só
// com o que é de fato visual.

export type Decisao = 'pendente' | 'aprovada' | 'ajustada' | 'recusada'

export type EstadoDaDecisao = {
  decisao: Decisao
  /** Verdadeiro quando o primeiro clique de aprovar já aconteceu e a tela
   *  está esperando a segunda confirmação (§7.2). */
  esperandoConfirmacao: boolean
}

export const DECISAO_INICIAL: EstadoDaDecisao = {
  decisao: 'pendente',
  esperandoConfirmacao: false,
}

/**
 * Percentual padrão do ticket acima do qual aprovar pede dois cliques.
 * É escolha de produto, declarada na §7.2, e não sai de estudo nenhum.
 */
export const PERCENTUAL_PADRAO_DE_SEGUNDA_CONFIRMACAO = 20

/**
 * A trava da segunda confirmação: `c` acima do percentual do ticket que o dono
 * definiu exige dois cliques para aprovar.
 *
 * Usa `>`, não `>=`: exatamente no limite ainda é um clique. O limite é o
 * ponto em que a casa disse que ainda está confortável.
 */
export function precisaDeSegundaConfirmacao(
  custoPorResgate: number,
  ticket: number,
  percentualDoTicket: number = PERCENTUAL_PADRAO_DE_SEGUNDA_CONFIRMACAO,
): boolean {
  if (ticket <= 0) return true
  return custoPorResgate > ticket * (percentualDoTicket / 100)
}

/**
 * Um clique em "aprovar". Acima do limite, o primeiro clique só arma a
 * confirmação; o segundo é que decide.
 */
export function clicarAprovar(
  estado: EstadoDaDecisao,
  exigeSegundaConfirmacao: boolean,
): EstadoDaDecisao {
  if (exigeSegundaConfirmacao && !estado.esperandoConfirmacao) {
    return { decisao: estado.decisao, esperandoConfirmacao: true }
  }
  return { decisao: 'aprovada', esperandoConfirmacao: false }
}

export function clicarAjustar(): EstadoDaDecisao {
  return { decisao: 'ajustada', esperandoConfirmacao: false }
}

export function clicarRecusar(): EstadoDaDecisao {
  return { decisao: 'recusada', esperandoConfirmacao: false }
}

/** Desfazer devolve a ação para pendente (§7.3). */
export function desfazer(): EstadoDaDecisao {
  return DECISAO_INICIAL
}

export function rotuloDaDecisao(decisao: Decisao): string {
  switch (decisao) {
    case 'aprovada':
      return 'Decisão gravada: você vai fazer esta ação.'
    case 'ajustada':
      return 'Decisão gravada: você ajustou esta ação antes de aprovar.'
    case 'recusada':
      return 'Decisão gravada: esta ação não sai esta semana.'
    default:
      return 'Nada gravado ainda.'
  }
}
