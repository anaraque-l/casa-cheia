// tests/agente/agente.test.ts — o laço de duas tentativas
//
// Ordem da conferência: esquema → trava de números → fichas → revisor. Se a
// primeira resposta reprova, a segunda recebe todos os achados; se reprova de
// novo, entra o texto reserva. Falha do lado do modelo (HTTP, rede, recusa) vai
// direto ao reserva, sem segunda chamada.

import { describe, it, expect } from 'vitest'
import { executarAgente, conferirResposta } from '../../lib/agente/agente'
import { ErroDoModelo } from '../../lib/agente/cliente'
import { VERSAO_PROMPT } from '../../lib/agente/config'
import { REGRA_DO_MOTOR } from '../../lib/agente/regras'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'
import {
  MODELO_DE_TESTE,
  clienteFalso,
  respostaBoa,
  respostaComFichaInventada,
  respostaComNumeroCru,
  respostaComPromessa,
  respostaComTudoErrado,
} from './clientes-falsos'

const casas = casasDeExemplo()
// A Cantina tem as três frentes: cartela (perto do prêmio), cartela (troca) e horário.
const { entrada } = montarSemana(casas.cantina, HOJE)

describe('o laço de duas tentativas', () => {
  it('resposta boa: fica a do modelo, com uma chamada e o modelo registrado', async () => {
    const cliente = clienteFalso([respostaBoa(entrada)])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('modelo')
    expect(s.modelo).toBe(MODELO_DE_TESTE)
    expect(s.versaoPrompt).toBe(VERSAO_PROMPT)
    expect(s.chamadasAoModelo).toBe(1)
    expect(s.achados).toEqual([])
    expect(s.cartoes.map((c) => c.titulo.startsWith('Escrito pelo modelo'))).toEqual(
      entrada.cartoes.map(() => true)
    )
    // A regra do motor vem do código, nunca do modelo.
    for (const c of s.cartoes) expect(c.regraDoMotor).toBe(REGRA_DO_MOTOR[c.frente])
    // O texto final não tem marcador: os números do motor entraram no lugar.
    for (const c of s.cartoes) expect(c.fraseAbertura).not.toMatch(/\{\{/)
  })

  it.each([
    ['número cru', respostaComNumeroCru, 'trava'],
    ['ficha inventada', respostaComFichaInventada, 'fichas'],
    ['promessa', respostaComPromessa, 'revisor'],
  ] as const)('%s reprova na etapa certa e a segunda tentativa corrige', async (_, estraga, etapa) => {
    const cliente = clienteFalso([estraga(entrada), respostaBoa(entrada)])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('modelo')
    expect(s.chamadasAoModelo).toBe(2)
    expect(s.achados.map((a) => a.etapa)).toContain(etapa)
  })

  it('a segunda tentativa recebe todos os achados, não só o primeiro', async () => {
    const ruim = respostaComTudoErrado(entrada)
    const cliente = clienteFalso([ruim, respostaBoa(entrada)])
    const s = await executarAgente(entrada, cliente)
    expect(s.chamadasAoModelo).toBe(2)

    const etapas = new Set(s.achados.map((a) => a.etapa))
    expect(etapas).toEqual(new Set(['trava', 'fichas', 'revisor']))

    const [primeiro, segundo] = cliente.pedidos
    expect(primeiro.mensagens).toHaveLength(1)
    expect(segundo.mensagens).toHaveLength(3)
    expect(segundo.mensagens[1]).toEqual({ papel: 'assistente', texto: ruim })
    const correcao = segundo.mensagens[2].texto
    for (const a of s.achados) expect(correcao).toContain(a.detalhe)
  })

  it('reprovando duas vezes, entra o reserva depois de duas chamadas', async () => {
    const cliente = clienteFalso([respostaComPromessa(entrada), respostaComNumeroCru(entrada)])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.modelo).toBeNull()
    expect(s.chamadasAoModelo).toBe(2)
    expect(s.achados.map((a) => a.etapa)).toEqual(expect.arrayContaining(['revisor', 'trava']))
  })

  it('JSON quebrado e campo a mais reprovam no esquema', async () => {
    const comCampo = JSON.parse(respostaBoa(entrada))
    comCampo.cartoes[0].beneficio = 'cupom'
    const cliente = clienteFalso(['{ nada', JSON.stringify(comCampo)])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.achados.map((a) => a.etapa)).toEqual(['esquema', 'esquema'])
  })

  it.each([
    ['HTTP 400', new ErroDoModelo('http', 'pedido inválido', 400)],
    ['HTTP 429', new ErroDoModelo('http', 'limite de uso', 429)],
    ['rede', new ErroDoModelo('rede', 'sem conexão')],
    ['recusa', new ErroDoModelo('recusa', 'o modelo recusou o pedido')],
  ])('%s vai direto ao reserva, sem tentar de novo', async (_, erro) => {
    const cliente = clienteFalso([erro, respostaBoa(entrada)])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.chamadasAoModelo).toBe(1)
    expect(cliente.pedidos).toHaveLength(1)
    expect(s.achados).toEqual([expect.objectContaining({ etapa: 'modelo', ordem: null })])
  })

  it('sem cliente, o reserva sai sem chamada nenhuma', async () => {
    const s = await executarAgente(entrada, null)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.chamadasAoModelo).toBe(0)
    expect(s.achados).toEqual([])
    expect(s.cartoes).toHaveLength(entrada.cartoes.length)
  })

  it('cartão de ordem que o motor não elegeu é descartado e registrado', () => {
    const r = JSON.parse(respostaBoa(entrada))
    // A Cantina tem três cartões; o Café tem dois. A resposta da Cantina na
    // entrada do Café traz o cartão 3, que o motor não elegeu.
    const doCafe = montarSemana(casas.cafe, HOJE).entrada
    const comTres = { ...r, cartoes: r.cartoes.slice(0, 3) }
    const c = conferirResposta(JSON.stringify(comTres), doCafe)
    expect(c.descartados).toContain(3)
  })

  it('semana sem frente não chama o agente', async () => {
    await expect(executarAgente({ cartoes: [], numerosDaCasa: {} }, null)).rejects.toThrow(/sem frente/)
  })
})

describe('marcador que vale zero', () => {
  it('"0 clientes" reprova na trava, no cartão e no diagnóstico', () => {
    const doCafe = montarSemana(casas.cafe, HOJE).entrada
    const cartaoComZero = doCafe.cartoes.find((c) => c.numeros['cartela_ativos']?.valor === 0)
    expect(cartaoComZero).toBeDefined()
    const r = JSON.parse(respostaBoa(doCafe))
    const c = r.cartoes.find((x: { ordem: number }) => x.ordem === cartaoComZero!.ordem)
    c.frase_abertura = 'Hoje há {{cartela_ativos}} clientes com cartela começada.'
    c.numeros_citados = ['cartela_ativos']
    const conf = conferirResposta(JSON.stringify(r), doCafe)
    expect(conf.ok).toBe(false)
    if (conf.ok) return
    expect(conf.achados.some((a) => a.etapa === 'trava' && /vale zero/.test(a.detalhe))).toBe(true)
  })

  it('a resposta boa não cita zero e passa', () => {
    const doCafe = montarSemana(casas.cafe, HOJE).entrada
    expect(conferirResposta(respostaBoa(doCafe), doCafe).ok).toBe(true)
  })
})
