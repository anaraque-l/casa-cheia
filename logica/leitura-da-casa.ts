import type { CartaoAcao, DadosResultado, DiaContagem, PerfilRestaurante } from '@/contratos'

/** Um campo que a pessoa declarou, devolvido na tela com o mesmo texto que ela
 *  escreveu. Nao e numero de desempenho: e o eco da declaracao dela. */
export type ItemDeclarado = { rotulo: string; valor: string }

function plural(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`
}

/** Dia com total preenchido. Dia em branco continua valendo como linha, mas nao
 *  entra na contagem: a propria grade diz que ele pode ficar para depois. */
function diasContados(dias: DiaContagem[]): DiaContagem[] {
  return dias.filter(dia => dia.total.trim() !== '')
}

/**
 * O que a pessoa declarou, do jeito que ela declarou.
 *
 * Nada aqui e calculado nem reformatado: o fator e o ticket voltam com o texto
 * que ela digitou, e os turnos voltam como contagem das casas que ela marcou.
 * A regra do padrao visual e clara: nenhum numero novo no front.
 */
export function declaracaoDaCasa(perfil: PerfilRestaurante, dias: DiaContagem[]): ItemDeclarado[] {
  const itens: ItemDeclarado[] = [
    { rotulo: 'Você conta', valor: perfil.unidade === 'comanda' ? 'Por comanda' : 'Por pessoa' },
    {
      rotulo: 'Pessoas por comanda',
      valor: `${perfil.fator || 'não informado'}, ${perfil.origemFator === 'padrao_categoria' ? 'padrão da categoria' : 'informado por você'}`,
    },
    { rotulo: 'Turnos abertos', valor: plural(perfil.funcionamento.length, 'turno', 'turnos') },
    { rotulo: 'Turnos com o benefício', valor: plural(perfil.beneficio.length, 'turno', 'turnos') },
    { rotulo: 'Dias contados', valor: plural(diasContados(dias).length, 'dia', 'dias') },
  ]
  if (perfil.ticket.trim() !== '') {
    itens.splice(2, 0, {
      rotulo: `Ticket médio por ${perfil.unidadeTicket}`,
      valor: perfil.ticket,
    })
  }
  return itens
}

/**
 * A leitura da casa de quem declarou o perfil.
 *
 * Ela nasce BASICA de proposito. O efeito do beneficio so sai do motor pareado,
 * com turno sorteado ligado contra desligado, e nada disso foi declarado ainda.
 * Inventar aqui um "clientes a mais" para a casa da pessoa contradiria o produto
 * inteiro, que existe para separar o que esta medido do que esta suposto. Entao
 * a leitura dela mostra o que ela declarou, diz o que falta, e aponta o caminho.
 */
export function montarLeituraDaCasa(
  perfil: PerfilRestaurante,
  dias: DiaContagem[],
  acoes: CartaoAcao[],
): DadosResultado {
  const contados = diasContados(dias)
  const lacuna =
    contados.length === 0
      ? 'Nenhum dia contado ainda. Cole o seu mês na grade do dia.'
      : `${plural(contados.length, 'dia contado', 'dias contados')}. Para ler o efeito, falta comparar os turnos sorteados.`

  return {
    leitura: {
      nivel: 'basico',
      nivelEvidencia: 'fraca',
      status: 'inconclusivo',
      intervalo: null,
      fatorAplicado: 0,
      linhasPorUnidade: {
        comanda: contados.filter(dia => dia.unidade === 'comanda').length,
        pessoa: contados.filter(dia => dia.unidade === 'pessoa').length,
      },
      diasUsados: contados.length,
      diasFaltantes: 0,
      temHistoricoAntes: false,
      // Vazio de proposito: nenhum numero medido existe para esta casa ainda.
      numeros: {},
      versaoMotor: 'sem-motor',
    },
    apresentacao: {
      fatorFormatado: perfil.fator,
      origemFator: perfil.origemFator,
      lacuna,
    },
    acoes,
    estado: 'parcial',
  }
}
