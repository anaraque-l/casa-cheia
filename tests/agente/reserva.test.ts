// tests/agente/reserva.test.ts — o texto reserva
//
// O reserva é o que o dono lê quando o modelo falha. Ele não pode reprovar:
// passa pelas mesmas travas que a resposta do modelo, para as três casas e
// para as casas sem ticket por pessoa ou sem margem, e sai igual toda vez.

import { describe, it, expect } from 'vitest'
import { conferirResposta } from '../../lib/agente/agente'
import { textoReserva } from '../../lib/agente/reserva'
import { montarSemana, type DadosDaCasa } from '../../lib/agente/semana-da-casa'
import { NUMERO_PTBR } from '../../lib/agente/schema'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'

const casas = casasDeExemplo()

const variacoes: Array<[string, DadosDaCasa]> = [
  ...Object.entries(casas),
  ['bistro com ticket por comanda', { ...casas.bistro, ticket: { valor: 180, unidade: 'comanda' } }],
  ['bistro sem margem', { ...casas.bistro, margem: null }],
  ['cantina sem ticket', { ...casas.cantina, ticket: null }],
  ['cafe sem check-in', { ...casas.cafe, horarios: { mapa: [], semanas: 0 } }],
  ['cantina sem cartela', { ...casas.cantina, cartela: null }],
]

describe('texto reserva', () => {
  it.each(variacoes)('%s: passa em esquema, trava, fichas e revisor', (_, dados) => {
    const { entrada } = montarSemana(dados, HOJE)
    if (entrada.cartoes.length === 0) return
    const r = conferirResposta(textoReserva(entrada), entrada)
    if (!r.ok) throw new Error(r.achados.map((a) => `${a.etapa} ${a.ordem}: ${a.detalhe}`).join('\n'))
    expect(r.cartoes).toHaveLength(entrada.cartoes.length)
  })

  it('cobre as cinco variantes entre as casas de exemplo', () => {
    const variantes = new Set(
      variacoes.flatMap(([, d]) => montarSemana(d, HOJE).entrada.cartoes.map((c) => c.variante))
    )
    expect(variantes).toEqual(new Set(['perto_do_premio', 'troca', 'horario_vazio', 'salao', 'retorno']))
  })

  it.each(variacoes)('%s: é determinístico', (_, dados) => {
    const { entrada } = montarSemana(dados, HOJE)
    if (entrada.cartoes.length === 0) return
    expect(JSON.stringify(textoReserva(entrada))).toBe(JSON.stringify(textoReserva(entrada)))
  })

  it.each(variacoes)('%s: não tem número escrito, só marcador', (_, dados) => {
    const { entrada } = montarSemana(dados, HOJE)
    if (entrada.cartoes.length === 0) return
    const r = textoReserva(entrada)
    const textos = [r.diagnostico, ...r.cartoes.flatMap((c) => [c.titulo, c.frase_abertura])]
    for (const t of textos) {
      const semMarcador = t.replace(/\{\{[a-z0-9_]+\}\}/g, '')
      expect(semMarcador).not.toMatch(/\d/)
      expect(semMarcador.match(NUMERO_PTBR) ?? []).toEqual([])
    }
  })

  it.each(variacoes)('%s: nenhum valor negativo chega à frase do dono', (_, dados) => {
    const { entrada } = montarSemana(dados, HOJE)
    if (entrada.cartoes.length === 0) return
    const r = conferirResposta(textoReserva(entrada), entrada)
    if (!r.ok) return
    for (const t of [r.diagnostico, ...r.cartoes.map((c) => c.fraseAbertura)]) {
      expect(t).not.toMatch(/-\s?R\$|R\$\s?-|−/)
    }
  })

  it('o cartão de troca do Bistrô diz o resultado em palavras, sem adjetivo, e dá o passo da semana', () => {
    const { entrada } = montarSemana(casas.bistro, HOJE)
    const r = conferirResposta(textoReserva(entrada), entrada)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    const retorno = r.cartoes.find((c) => c.titulo === 'Trocar o benefício atual')
    expect(retorno?.fraseAbertura).toMatch(/custou mais do que trouxe/)
    expect(retorno?.fraseAbertura).toMatch(/Aceite este cartão/)
    // O resultado ruim é uma frase do caminho, não o assunto do cartão: o
    // texto não rotula ("prejuízo", "deu errado") e não deixa o dono sem saída.
    expect(retorno?.fraseAbertura).not.toMatch(/prejuí|deu errado|fracass/i)
    expect(retorno?.fraseAbertura).toMatch(/sem ficar sem benefício/)
  })

  it('o diagnóstico do Café diz quantas semanas de visitas faltam', () => {
    const { entrada } = montarSemana(casas.cafe, HOJE)
    const r = conferirResposta(textoReserva(entrada), entrada)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.diagnostico).toMatch(/faltam \S+ semanas de visitas/)
  })
})
