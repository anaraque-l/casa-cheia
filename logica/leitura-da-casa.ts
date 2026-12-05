import type { CartaoAcao, DadosResultado, DiaContagem, PerfilRestaurante } from '@/contratos'
import { PISO_DE_PARES } from '../lib/motor/emd'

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

/** Chave do seletor de turnos: `Dia · Turno`. */
function partesDoTurno(chave: string): { dia: string; turno: string } {
  const [dia = '', turno = ''] = chave.split(' · ')
  return { dia, turno }
}

/**
 * Quantos dias de contagem o sorteio desta casa ainda pede (§3.10, Inv. 5, e
 * §3.11, Inv. 4 e 4b).
 *
 * A casa ainda não fechou par nenhum, então o número é o piso do desenho, não
 * uma estimativa da variância dela: são `PISO_DE_PARES` pares, e cada turno com
 * o benefício (café, almoço, jantar) fecha um par por semana. A semana
 * incompleta conta inteira, porque par não fecha pela metade. A frase diz
 * "pelo menos" porque uma casa de movimento muito irregular pode pedir mais.
 *
 * O prazo sai em dias, nunca em semanas nem em pares: a cadência é do dono.
 *
 * Benefício nos sete dias NÃO bloqueia o prazo. O que o sorteio liga e desliga
 * é o display na mesa, nunca o benefício (§2.1: "nenhuma regra pode propor
 * pausar"), então o par existe com o benefício valendo todo dia. O que os sete
 * dias tiram é o dia de comparação do DiD, o nível `media` (§3.7, Inv. 2), e
 * a escada põe o sorteio fechado acima disso.
 */
function prazoDoSorteio(beneficio: string[]): { dias: number; frase: string } {
  const partes = beneficio.map(partesDoTurno)
  const turnos = new Set(partes.map(p => p.turno).filter(Boolean))
  if (turnos.size === 0) {
    return { dias: 0, frase: 'Marque os turnos com o benefício no perfil para saber quanto tempo a leitura do efeito leva.' }
  }
  const dias = Math.ceil(PISO_DE_PARES / turnos.size) * 7
  return { dias, frase: `Para ler o efeito, faltam pelo menos ${dias} dias de contagem com os turnos sorteados.` }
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
  const prazo = prazoDoSorteio(perfil.beneficio)
  const inicio =
    contados.length === 0
      ? 'Nenhum dia contado ainda. Cole o seu mês na grade do dia.'
      : `${plural(contados.length, 'dia contado', 'dias contados')}.`
  const lacuna = `${inicio} ${prazo.frase}`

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
      diasFaltantes: prazo.dias,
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
