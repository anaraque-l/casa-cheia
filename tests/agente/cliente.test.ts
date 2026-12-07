// tests/agente/cliente.test.ts — o cliente da API e o que vai nele
//
// O `fetch` é injetado: nada sai da máquina. O teste confere a forma do pedido,
// o mapa dos erros e a barreira do payload (nada que identifique a casa vai ao
// modelo, e a margem crua também não).

import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { clienteAnthropic, ErroDoModelo } from '../../lib/agente/cliente'
import { montarPedido } from '../../lib/agente/prompt'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { gerarCasas } from '../../scripts/gerar-casas'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'

const { entrada } = montarSemana(casasDeExemplo().cantina, HOJE)
const pedido = montarPedido(entrada)

type Chamada = { url: string; init: RequestInit }

function buscarFalso(resposta: () => Response | Promise<Response>) {
  const chamadas: Chamada[] = []
  const buscar = (async (url: string, init: RequestInit) => {
    chamadas.push({ url, init })
    return resposta()
  }) as unknown as typeof fetch
  return { buscar, chamadas }
}

const ok = (corpo: unknown) => new Response(JSON.stringify(corpo), { status: 200 })

describe('clienteAnthropic', () => {
  it('monta o pedido com chave, versão, modelo e saída estruturada', async () => {
    const { buscar, chamadas } = buscarFalso(() =>
      ok({ content: [{ type: 'text', text: '{"a":' }, { type: 'text', text: '1}' }], stop_reason: 'end_turn' })
    )
    const c = clienteAnthropic({ chave: 'chave-de-teste', modelo: 'modelo-de-teste', buscar })
    expect(await c.responder(pedido)).toBe('{"a":1}')

    const [{ url, init }] = chamadas
    expect(url).toBe('https://api.anthropic.com/v1/messages')
    expect(init.method).toBe('POST')
    const h = init.headers as Record<string, string>
    expect(h['x-api-key']).toBe('chave-de-teste')
    expect(h['anthropic-version']).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    const corpo = JSON.parse(String(init.body))
    expect(corpo.model).toBe('modelo-de-teste')
    expect(corpo.system).toBe(pedido.sistema)
    expect(corpo.messages).toEqual([{ role: 'user', content: pedido.mensagens[0].texto }])
    expect(corpo.output_config).toEqual({ format: { type: 'json_schema', schema: pedido.esquema } })
    expect(corpo).not.toHaveProperty('temperature')
  })

  it.each([
    ['sem chave', '', () => ok({}), 'sem_chave', null],
    ['HTTP 429', 'k', () => new Response('limite', { status: 429 }), 'http', 429],
    ['HTTP 400', 'k', () => new Response('ruim', { status: 400 }), 'http', 400],
    ['rede', 'k', () => Promise.reject(new Error('ECONNRESET')), 'rede', null],
    ['recusa', 'k', () => ok({ content: [], stop_reason: 'refusal' }), 'recusa', null],
    ['corte', 'k', () => ok({ content: [{ type: 'text', text: '{' }], stop_reason: 'max_tokens' }), 'corte', null],
    ['sem texto', 'k', () => ok({ content: [], stop_reason: 'end_turn' }), 'formato', null],
    ['corpo que não é JSON', 'k', () => new Response('<html>', { status: 200 }), 'formato', null],
  ] as const)('%s vira ErroDoModelo do tipo certo', async (_, chave, resposta, tipo, status) => {
    const { buscar } = buscarFalso(resposta)
    const c = clienteAnthropic({ chave, modelo: 'modelo-de-teste', buscar })
    const erro = await c.responder(pedido).catch((e) => e)
    expect(erro).toBeInstanceOf(ErroDoModelo)
    expect(erro.tipo).toBe(tipo)
    expect(erro.status).toBe(status)
  })

  it('conta os tokens da última chamada que respondeu', async () => {
    const { buscar } = buscarFalso(() =>
      ok({ content: [{ type: 'text', text: '{}' }], stop_reason: 'end_turn', usage: { input_tokens: 4100, output_tokens: 900 } })
    )
    const c = clienteAnthropic({ chave: 'k', modelo: 'modelo-de-teste', buscar })
    expect(c.ultimoUso?.()).toBeNull()
    await c.responder(pedido)
    expect(c.ultimoUso?.()).toEqual({ entrada: 4100, saida: 900 })
  })

  it('regra de latência: chamada que passa do tempo limite vira erro "tempo"', async () => {
    // A API que nunca responde: só o sinal de tempo limite encerra a espera.
    const buscar = ((_: string, init: RequestInit) =>
      new Promise<Response>((_, rejeitar) => {
        init.signal?.addEventListener('abort', () => rejeitar(init.signal!.reason))
      })) as unknown as typeof fetch
    const c = clienteAnthropic({ chave: 'k', modelo: 'modelo-de-teste', buscar, tempoLimiteMs: 50 })
    const inicio = performance.now()
    const erro = await c.responder(pedido).catch((e) => e)
    expect(erro).toBeInstanceOf(ErroDoModelo)
    expect(erro.tipo).toBe('tempo')
    expect(performance.now() - inicio).toBeLessThan(2000)
  })

  it('o tempo limite padrão cabe no pré-cálculo: até três tentativas e o juiz em menos de dez minutos', async () => {
    const { TEMPO_LIMITE_DA_CHAMADA_MS } = await import('../../lib/agente/cliente')
    // Três tentativas do escritor e três chamadas do juiz, no pior caso.
    expect(TEMPO_LIMITE_DA_CHAMADA_MS * 6).toBeLessThanOrEqual(10 * 60_000)
  })

  it('só o cliente conhece o endereço da API', () => {
    const pasta = join(__dirname, '../../lib/agente')
    const com = readdirSync(pasta).filter((f) =>
      readFileSync(join(pasta, f), 'utf8').includes('api.anthropic.com')
    )
    expect(com).toEqual(['cliente.ts'])
  })
})

describe('barreira do payload', () => {
  const texto = JSON.stringify(pedido)

  it('não leva nome, slug, id do Portal nem a margem crua da casa', () => {
    const [cantina] = gerarCasas()
    for (const proibido of [cantina.nome, 'cantina-do-bairro', 'portal-', 'restaurante_id', 'margem']) {
      expect(texto).not.toContain(proibido)
    }
    expect(texto).not.toContain(String(cantina.margem))
  })

  it('cada cartão leva só os campos da lista', () => {
    const corpo = JSON.parse(pedido.mensagens[0].texto)
    expect(Object.keys(corpo).sort()).toEqual(['cartoes', 'numeros_do_diagnostico'])
    for (const c of corpo.cartoes) {
      expect(Object.keys(c).sort()).toEqual(
        ['autonomia', 'fichas', 'frente', 'numeros', 'ordem', 'regra_do_motor', 'variante'].sort()
      )
      for (const n of c.numeros) expect(Object.keys(n).sort()).toEqual(['confianca', 'formatado', 'marcador', 'rotulo'])
      for (const f of c.fichas) expect(Object.keys(f).sort()).toEqual(['afirmacao', 'id', 'limite', 'tipo'])
    }
  })
})
