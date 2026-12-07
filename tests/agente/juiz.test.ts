// tests/agente/juiz.test.ts — o juiz do texto
//
// O juiz é outro cliente falso: devolve notas prontas. Confere que a aprovação
// é calculada no código, que a correção do juiz volta ao escritor, que fica o
// texto de maior nota e que falha do juiz não derruba o texto.

import { describe, it, expect } from 'vitest'
import { executarAgente } from '../../lib/agente/agente'
import { CRITERIO_DE_VETO, CRITERIOS, LIMITE_DO_JUIZ, lerVeredito, pedidoAoJuiz } from '../../lib/agente/juiz'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'
import { clienteFalso, respostaBoa, respostaComPromessa } from './clientes-falsos'

const { entrada } = montarSemana(casasDeExemplo().cantina, HOJE)

function notas(n: number | number[], correcoes: string[] = []): string {
  const lista = Array.isArray(n) ? n : CRITERIOS.map(() => n)
  return JSON.stringify({
    criterios: Object.fromEntries(CRITERIOS.map((c, i) => [c, { nota: lista[i], motivo: 'm' }])),
    correcoes,
  })
}

function boaCom(titulo: string): string {
  const r = JSON.parse(respostaBoa(entrada))
  r.cartoes[0].titulo = titulo
  return JSON.stringify(r)
}

describe('lerVeredito', () => {
  it('aprova só com a média na régua', () => {
    expect(lerVeredito(notas(9)).aprovado).toBe(true)
    expect(lerVeredito(notas(10)).media).toBe(10)
    expect(lerVeredito(notas(8)).aprovado).toBe(false)
  })

  it('o critério de segurança veta sozinho, mesmo com a média na régua', () => {
    // `numeros_honestos` é o terceiro de CRITERIOS.
    const i = CRITERIOS.indexOf(CRITERIO_DE_VETO)
    const valores = [10, 10, 10, 10, 10]
    valores[i] = LIMITE_DO_JUIZ.piso - 1
    const v = lerVeredito(notas(valores))
    expect(v.media).toBeGreaterThanOrEqual(LIMITE_DO_JUIZ.media)
    expect(v.aprovado).toBe(false)
  })

  it('critério de gosto abaixo do piso não reprova mais sozinho', () => {
    // A troca de 07/12/2026: o piso dos cinco deixou de vetar porque a nota
    // do juiz tem ruído medido de até 1,2 ponto, e gosto não decide entrega.
    // O piso continua sendo calculado e relatado, só não aprova nem reprova.
    for (const c of CRITERIOS.filter((c) => c !== CRITERIO_DE_VETO)) {
      const valores = [10, 10, 10, 10, 10]
      valores[CRITERIOS.indexOf(c)] = LIMITE_DO_JUIZ.piso - 1
      const v = lerVeredito(notas(valores))
      expect(v.media, c).toBeGreaterThanOrEqual(LIMITE_DO_JUIZ.media)
      expect(v.piso, c).toBeLessThan(LIMITE_DO_JUIZ.piso)
      expect(v.aprovado, c).toBe(true)
    }
  })

  it('recusa resposta sem todos os critérios', () => {
    expect(() => lerVeredito(JSON.stringify({ criterios: { clareza: { nota: 9, motivo: '' } }, correcoes: [] }))).toThrow()
  })
})

describe('o pedido ao juiz', () => {
  it('leva o texto como o dono lê, sem marcador nem a origem', async () => {
    const s = await executarAgente(entrada, clienteFalso([respostaBoa(entrada)]))
    const p = pedidoAoJuiz(entrada, s)
    const corpo = p.mensagens[0].texto
    expect(corpo).not.toMatch(/\{\{/)
    expect(corpo).not.toMatch(/modelo-de-teste|reserva/)
    expect(JSON.parse(corpo).numeros.cartoes).toHaveLength(entrada.cartoes.length)
  })
})

describe('o agente com juiz', () => {
  it('aprovado na primeira: uma chamada ao escritor e a nota registrada', async () => {
    const juiz = clienteFalso([notas(10)])
    const s = await executarAgente(entrada, clienteFalso([respostaBoa(entrada)]), { juiz })
    expect(s.fonteTexto).toBe('modelo')
    expect(s.chamadasAoModelo).toBe(1)
    expect(s.notaDoJuiz).toMatchObject({ media: 10, aprovado: true })
  })

  it('reprovado: o escritor recebe as correções e o texto aprovado fica', async () => {
    const escritor = clienteFalso([boaCom('Primeira versão'), boaCom('Segunda versão')])
    const juiz = clienteFalso([notas(6, ['troque "0,357" por "um terço"']), notas(9)])
    const s = await executarAgente(entrada, escritor, { juiz })
    expect(s.chamadasAoModelo).toBe(2)
    expect(s.cartoes[0].titulo).toBe('Segunda versão')
    expect(s.notaDoJuiz?.aprovado).toBe(true)
    expect(s.achados.map((a) => a.etapa)).toContain('juiz')
    const segundo = escritor.pedidos[1].mensagens.at(-1)!.texto
    expect(segundo).toContain('qualidade: troque "0,357" por "um terço"')
  })

  it('nunca aprovado: fica o de maior nota, depois de três tentativas', async () => {
    const escritor = clienteFalso([boaCom('Versão um'), boaCom('Versão dois'), boaCom('Versão três')])
    const juiz = clienteFalso([notas(6), notas(8), notas(7)])
    const s = await executarAgente(entrada, escritor, { juiz })
    expect(s.chamadasAoModelo).toBe(3)
    expect(s.cartoes[0].titulo).toBe('Versão dois')
    expect(s.notaDoJuiz).toMatchObject({ media: 8, aprovado: false })
  })

  it('o juiz não libera texto que as travas reprovam', async () => {
    const escritor = clienteFalso([respostaComPromessa(entrada), respostaComPromessa(entrada), respostaComPromessa(entrada)])
    const juiz = clienteFalso([])
    const s = await executarAgente(entrada, escritor, { juiz })
    expect(s.fonteTexto).toBe('reserva')
    expect(juiz.pedidos).toHaveLength(0)
  })

  it('falha do juiz não derruba o texto: fica, com o achado', async () => {
    const juiz = clienteFalso([new Error('caiu')])
    const s = await executarAgente(entrada, clienteFalso([respostaBoa(entrada)]), { juiz })
    expect(s.fonteTexto).toBe('modelo')
    expect(s.notaDoJuiz).toBeNull()
    expect(s.achados.some((a) => a.etapa === 'juiz' && a.detalhe.includes('caiu'))).toBe(true)
  })

  it('as execuções saem para a observabilidade: escritor e cada chamada ao juiz', async () => {
    const escritor = clienteFalso([boaCom('Versão um'), boaCom('Versão dois')])
    const juiz = clienteFalso([notas(6, ['encurte']), notas(9)])
    const s = await executarAgente(entrada, escritor, { juiz })
    expect(s.execucoes.map((e) => [e.agente, e.status])).toEqual([
      ['escritor', 'sucesso'], ['juiz', 'sucesso'], ['juiz', 'sucesso'],
    ])
    expect(s.execucoes[0]).toMatchObject({ chamadas: 2, modelo: 'modelo-de-teste' })
    expect(s.execucoes.map((e) => e.notaMedia)).toEqual([null, 6, 9])
  })

  it('status do escritor: fallback quando o texto não passa, erro quando a API cai', async () => {
    const reprovado = await executarAgente(entrada, clienteFalso([respostaComPromessa(entrada), respostaComPromessa(entrada)]))
    expect(reprovado.execucoes[0]).toMatchObject({ agente: 'escritor', status: 'fallback', chamadas: 2 })
    const caiu = await executarAgente(entrada, clienteFalso([new Error('rede')]))
    expect(caiu.execucoes[0]).toMatchObject({ status: 'erro', chamadas: 1 })
    const semModelo = await executarAgente(entrada, null)
    expect(semModelo.execucoes[0]).toMatchObject({ status: 'fallback', modelo: null, chamadas: 0 })
  })

  it('rastro: toda execução leva o hash da entrada, e o escritor soma os tokens das tentativas', async () => {
    const usos = [{ entrada: 4000, saida: 800 }, { entrada: 4500, saida: 700 }]
    const escritor = clienteFalso([respostaComPromessa(entrada), respostaBoa(entrada)])
    let i = -1
    const responder = escritor.responder.bind(escritor)
    escritor.responder = async (p) => { const r = await responder(p); i++; return r }
    escritor.ultimoUso = () => usos[i] ?? null
    const juiz = clienteFalso([notas(9)])
    juiz.ultimoUso = () => ({ entrada: 3000, saida: 400 })
    const s = await executarAgente(entrada, escritor, { juiz })
    expect(s.execucoes.every((e) => e.hashEntrada === s.hashEntrada)).toBe(true)
    expect(s.execucoes[0]).toMatchObject({ agente: 'escritor', tokensEntrada: 8500, tokensSaida: 1500 })
    expect(s.execucoes[1]).toMatchObject({ agente: 'juiz', tokensEntrada: 3000, tokensSaida: 400 })
  })

  it('sem cliente que conte tokens, os tokens ficam vazios, não zero', async () => {
    const s = await executarAgente(entrada, null)
    expect(s.execucoes[0]).toMatchObject({ tokensEntrada: null, tokensSaida: null })
  })

  it('a chamada que passa do tempo limite cai no reserva com status erro', async () => {
    const { ErroDoModelo } = await import('../../lib/agente/cliente')
    const s = await executarAgente(entrada, clienteFalso([new ErroDoModelo('tempo', 'a API não respondeu')]))
    expect(s.fonteTexto).toBe('reserva')
    expect(s.execucoes[0]).toMatchObject({ status: 'erro', chamadas: 1 })
    expect(s.execucoes[0].detalhe).toMatch(/tempo/)
  })

  it('sem juiz, nada muda: duas tentativas e sem nota', async () => {
    const s = await executarAgente(entrada, clienteFalso([respostaBoa(entrada)]))
    expect(s.notaDoJuiz).toBeNull()
  })
})
