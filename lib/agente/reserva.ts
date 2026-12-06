// lib/agente/reserva.ts
//
// O texto reserva: o que entra quando o modelo não está, falha, ou reprova
// duas vezes. Determinístico e sem modelo nenhum.
//
// Ele é montado só com o que o modelo também receberia — os números nomeados
// do cartão e as fichas enviadas — e devolve uma `RespostaAgente` comum, que
// passa pelas **mesmas** travas do texto do modelo. Reserva não é atalho: é
// outro autor, com a mesma revisão. Se o reserva reprovar, é defeito de código,
// e o agente lança em vez de mostrar.
//
// Duas regras de escrita, além das travas:
// - frase que depende de um número só entra quando o número existe no
//   dicionário do cartão;
// - nenhuma frase afirma ganho. Com dado curto o motor nem elege a frente que
//   precisaria do dado, e com dado o texto fala de custo máximo e de pior caso,
//   nunca do melhor caso.

import type { NumeroNomeado } from '../motor/tipos'
import type { Ficha } from './fichas'
import { ErroFicha } from './fichas'
import type { CartaoDaEntrada, EntradaDoAgente, Variante } from './prompt'
import type { RespostaAgente } from './schema'

type Texto = { titulo: string; frase: string; numeros: string[] }

/** As fichas que cada variante prefere citar, na ordem. */
const FICHAS_PREFERIDAS: Readonly<Record<Variante, readonly string[]>> = {
  perto_do_premio: ['F-CART-01', 'F-HUM-02'],
  troca: ['F-CART-02', 'F-CART-04', 'F-HUM-02'],
  horario_vazio: ['F-HOR-01', 'F-IFOOD-03', 'F-HUM-02'],
  salao: ['F-SALAO-01', 'F-HUM-02'],
  retorno: ['F-RET-01', 'F-IFOOD-04', 'F-HUM-02'],
}

/** Ficha que sustenta afirmação: nem conduta nem premissa (§6.2). */
const temLastro = (f: Ficha) => !f.transversal && f.tipo !== 'premissa'

function escolherFichas(cartao: CartaoDaEntrada): string[] {
  const enviadas = new Map(cartao.fichas.map((f) => [f.id, f]))
  const escolhidas = FICHAS_PREFERIDAS[cartao.variante].filter((id) => enviadas.has(id))
  if (!escolhidas.some((id) => temLastro(enviadas.get(id)!))) {
    // A preferida venceu ou saiu do acervo: cai para a primeira com lastro.
    const outra = cartao.fichas.find(temLastro)
    if (!outra) {
      throw new ErroFicha(
        `nenhuma ficha com lastro foi enviada para a frente ${cartao.frente}: o reserva não tem o que citar`
      )
    }
    escolhidas.unshift(outra.id)
  }
  return escolhidas.slice(0, 4)
}

/** Monta frases só com os marcadores que existem no dicionário. */
function comNumeros(
  d: Record<string, NumeroNomeado>,
  partes: { exige: string[]; semEles?: string[]; texto: string }[]
): { texto: string; numeros: string[] } {
  const usadas = partes.filter(
    (p) => p.exige.every((n) => n in d) && !(p.semEles ?? []).some((n) => n in d)
  )
  return {
    texto: usadas.map((p) => p.texto).join(' '),
    numeros: [...new Set(usadas.flatMap((p) => p.exige))],
  }
}

function texto(cartao: CartaoDaEntrada): Texto {
  const d = cartao.numeros
  switch (cartao.variante) {
    case 'perto_do_premio': {
      const r = comNumeros(d, [
        {
          exige: ['cartela_a_um_do_premio', 'cartela_total_selos'],
          texto:
            'Há {{cartela_a_um_do_premio}} clientes a um selo de fechar a cartela de {{cartela_total_selos}} selos.',
        },
        {
          exige: [],
          texto:
            'Quem está perto do prêmio tende a voltar em intervalo mais curto, e um lembrete pelo Comer Fora agora pode ajudar a fechar a cartela antes de o selo vencer.',
        },
      ])
      return { titulo: 'Clientes perto do prêmio', frase: r.texto, numeros: r.numeros }
    }
    case 'troca': {
      const r = comNumeros(d, [
        {
          exige: ['cartela_total_selos'],
          texto: 'A cartela de {{cartela_total_selos}} selos começa do zero.',
        },
        {
          exige: [],
          texto:
            'Dar um selo de boas-vindas na adesão faz a pessoa começar com progresso, o que tende a levar mais gente até o prêmio. A troca não deixa ninguém mais longe do prêmio do que já está.',
        },
      ])
      return { titulo: 'Selo de boas-vindas na cartela', frase: r.texto, numeros: r.numeros }
    }
    case 'horario_vazio': {
      const r = comNumeros(d, [
        {
          exige: ['horarios_vazios_contagem', 'horarios_limite_vazio_checkins'],
          texto:
            'Há {{horarios_vazios_contagem}} horários com menos de {{horarios_limite_vazio_checkins}} check-ins por semana, bem abaixo da mediana da casa.',
        },
        {
          exige: ['beneficio_custo_por_resgate', 'beneficio_custo_maximo_semana'],
          texto:
            'Um cupom de {{beneficio_custo_por_resgate}} só nesses horários custa no máximo {{beneficio_custo_maximo_semana}} na semana, e esse é o pior caso se nenhum resgate for visita a mais.',
        },
        {
          exige: [],
          texto: 'Você decide se liga, e pode ajustar ou recusar.',
        },
      ])
      return { titulo: 'Cupom nos horários vazios', frase: r.texto, numeros: r.numeros }
    }
    case 'salao':
      return {
        titulo: 'Divulgar o benefício na mesa',
        frase:
          'Quem já está na mesa é o público mais barato de alcançar, porque não pede mídia paga. Um rascunho do display com o benefício da casa fica pronto para você revisar e imprimir.',
        numeros: [],
      }
    case 'retorno': {
      const r = comNumeros(d, [
        {
          // Veredito só com o intervalo de f do motor (§7.2, dado curto).
          exige: ['controle_f_baixo', 'controle_f_alto'],
          texto:
            'O benefício ligado ficou abaixo do ponto de equilíbrio em semanas seguidas, medido contra o grupo que não recebeu, e por isso não volta a ser proposto.',
        },
        {
          exige: [],
          semEles: ['controle_f_baixo'],
          texto: 'O benefício ligado não volta a ser proposto enquanto a medida contra o grupo que não recebeu não melhora.',
        },
        {
          exige: ['resultado_valor_final'],
          texto: 'Até aqui ele deixou {{resultado_valor_final}} na casa.',
        },
        {
          exige: [],
          texto:
            'A proposta é comparar com trazer de volta quem já veio, pelo CRM do Comer Fora, antes de você decidir.',
        },
      ])
      return { titulo: 'Comparar o benefício com o retorno', frase: r.texto, numeros: r.numeros }
    }
  }
}

const POR_EXTENSO = ['nenhuma', 'uma', 'duas', 'três'] as const

function diagnostico(entrada: EntradaDoAgente): { texto: string } {
  const n = entrada.cartoes.length
  const partes = [
    n === 1
      ? 'Esta semana há uma frente para você olhar.'
      : `Esta semana há ${POR_EXTENSO[n]} frentes para você olhar.`,
    'Os números vêm das contas do motor sobre os dados da casa, e nada sai para cliente sem a sua aprovação.',
  ]
  const faltam = entrada.numerosDaCasa.horarios_semanas_faltantes
  if (faltam && faltam.valor > 0) {
    partes.push('O mapa de horários ainda não decide: faltam {{horarios_semanas_faltantes}} semanas de check-in.')
  }
  return { texto: partes.join(' ') }
}

/** O texto reserva da semana inteira, no mesmo formato que o modelo devolveria. */
export function textoReserva(entrada: EntradaDoAgente): RespostaAgente {
  return {
    diagnostico: diagnostico(entrada).texto,
    cartoes: entrada.cartoes.map((c) => {
      const t = texto(c)
      return {
        ordem: c.ordem,
        titulo: t.titulo,
        frase_abertura: t.frase,
        fichas_citadas: escolherFichas(c),
        numeros_citados: t.numeros,
      }
    }),
  }
}
