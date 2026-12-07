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
            'Quem está perto do prêmio tende a voltar antes. Mande a eles pelo app do Comer Fora: "Falta só um selo para o seu prêmio". Na hora da conta, o garçom lembra da cartela a quem já tem.',
        },
      ])
      return { titulo: 'Clientes perto do prêmio', frase: r.texto, numeros: r.numeros }
    }
    case 'troca': {
      const r = comNumeros(d, [
        {
          exige: ['cartela_total_selos'],
          texto: 'Hoje a cartela de {{cartela_total_selos}} selos começa do zero.',
        },
        {
          exige: [],
          texto:
            'A cartela nova já começa com selos de presente e pede as mesmas visitas até o prêmio. Quem começa com progresso tende a seguir até o fim. Ninguém fica mais longe do prêmio do que já está. Aceite este cartão e o cliente já começa a cartela com selos marcados.',
        },
      ])
      return { titulo: 'Cartela que já começa com selos', frase: r.texto, numeros: r.numeros }
    }
    case 'horario_vazio': {
      const r = comNumeros(d, [
        {
          exige: ['horarios_vazios_contagem'],
          texto:
            'Há {{horarios_vazios_contagem}} horários com pouco movimento, bem abaixo do normal da casa.',
        },
        {
          exige: ['beneficio_custo_por_resgate', 'beneficio_custo_maximo_semana'],
          texto:
            'Um cupom de {{beneficio_custo_por_resgate}} só nesses horários custa no máximo {{beneficio_custo_maximo_semana}} na semana, se nenhum resgate for visita a mais.',
        },
        {
          exige: [],
          texto: 'Aceite este cartão para ligar o cupom só nesses horários. Você pode ajustar ou recusar.',
        },
      ])
      return { titulo: 'Cupom nos horários fracos', frase: r.texto, numeros: r.numeros }
    }
    case 'salao':
      return {
        titulo: 'Divulgar o benefício na mesa',
        frase:
          'Quem ainda não tem cartela talvez não conheça o benefício. Peça ao garçom para contar a essa pessoa na hora da conta. O display do Comer Fora fica pronto para você revisar e imprimir.',
        numeros: [],
      }
    case 'retorno': {
      const r = comNumeros(d, [
        {
          // Veredito só com o intervalo de f do motor (§7.2, dado curto).
          exige: ['controle_f_baixo', 'controle_f_alto'],
          texto:
            'Dá para o benefício render ainda mais. Nas últimas semanas, comparando quem recebeu com quem não recebeu, ele custou mais do que trouxe. Dá para melhorar isso sem ficar sem benefício.',
        },
        {
          exige: [],
          semEles: ['controle_f_baixo'],
          texto: 'O benefício atual não volta a ser proposto enquanto o resultado dele não melhorar.',
        },
        // O valor final aqui é negativo, e valor negativo não vai para a frase
        // (mesma regra do prompt): fica no "Entender esta ação".
        {
          exige: [],
          texto:
            'Que tal trocar por outro, como uma mensagem pelo app do Comer Fora para quem já veio? Aceite este cartão e escolha no app o benefício que entra no lugar.',
        },
      ])
      return { titulo: 'Trocar o benefício atual', frase: r.texto, numeros: r.numeros }
    }
  }
}

const POR_EXTENSO = ['nenhuma', 'uma', 'duas', 'três'] as const

function diagnostico(entrada: EntradaDoAgente): { texto: string } {
  const n = entrada.cartoes.length
  const partes = [
    n === 1
      ? 'Esta semana há uma ação para você olhar.'
      : `Esta semana há ${POR_EXTENSO[n]} ações para você olhar.`,
    'Os números vêm dos dados da sua casa, e nada chega ao cliente sem a sua aprovação.',
  ]
  const faltam = entrada.numerosDaCasa.horarios_semanas_faltantes
  if (faltam && faltam.valor > 0) {
    partes.push('O mapa de horários ainda está aprendendo: faltam {{horarios_semanas_faltantes}} semanas de visitas.')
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
