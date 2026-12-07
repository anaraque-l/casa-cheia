// tests/agente/escritor-casos.test.ts — os casos do escritor que faltavam
//
// `agente.test.ts` cobre o laço de duas tentativas com o JSON quebrado, o
// número cru, a ficha inventada, a promessa, o 429 e a recusa. Este arquivo
// completa a lista: os outros erros da API (tempo, corte, formato, 503, sem
// chave), a API caindo na segunda tentativa, as outras formas de número
// inventado, ficha real de outra frente, cartão faltando, repetido ou fora da
// ordem, o diagnóstico com número cru, o tempo limite e o 503 passando pelo
// cliente do Gemini de ponta a ponta, e o reserva nas casas que as quatro de
// exemplo não cobrem (casa nova do link, casa sem horário vazio, cartela sem
// ninguém perto do prêmio, ticket por comanda, dado fora do contrato).
//
// Nenhum teste toca a rede: o cliente é falso, ou é o do Gemini com um
// `buscar` falso.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { conferirResposta, executarAgente } from '../../lib/agente/agente'
import { clienteGemini, ErroDoModelo, TEMPO_LIMITE_NO_LINK_MS } from '../../lib/agente/cliente'
import { textoReserva } from '../../lib/agente/reserva'
import { lerDadosDaCasa, montarSemana } from '../../lib/agente/semana-da-casa'
import type { DadosDaCasa } from '../../lib/agente/semana-da-casa'
import type { EntradaDoAgente } from '../../lib/agente/prompt'
import type { RespostaAgente } from '../../lib/agente/schema'
import { cadastrarCasa } from '../../lib/db/cadastro'
import { casaPorSlug } from '../../lib/db/leitura'
import { aplicarMigrations, semearCasas } from '../../scripts/seed'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'
import { clienteFalso, respostaBoa, respostaComPromessa } from './clientes-falsos'

const casas = casasDeExemplo()
// A Cantina tem três cartões: cartela perto do prêmio, troca e horário vazio.
const { entrada } = montarSemana(casas.cantina, HOJE)

function boa(e: EntradaDoAgente = entrada): RespostaAgente {
  return JSON.parse(respostaBoa(e)) as RespostaAgente
}

function etapas(conf: ReturnType<typeof conferirResposta>): string[] {
  return conf.ok ? [] : conf.achados.map((a) => a.etapa)
}

// ---------------------------------------------------------------------------
// Formato inválido
// ---------------------------------------------------------------------------

describe('formato inválido', () => {
  it.each([
    ['resposta vazia', ''],
    ['JSON dentro de cerca de markdown', '```json\n' + respostaBoa(entrada) + '\n```'],
    ['lista no lugar do objeto', '[]'],
    ['cartão sem título', JSON.stringify({ ...boa(), cartoes: boa().cartoes.map(({ titulo: _, ...c }) => c) })],
  ])('%s reprova no esquema', (_, bruto) => {
    expect(etapas(conferirResposta(bruto, entrada))).toEqual(expect.arrayContaining(['esquema']))
  })

  it('formato ruim duas vezes: reserva, duas chamadas, e a execução fica como fallback, não erro', async () => {
    const cliente = clienteFalso(['{', '```json\n{}\n```'])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.chamadasAoModelo).toBe(2)
    expect(s.execucoes[0].status).toBe('fallback')
  })
})

// ---------------------------------------------------------------------------
// Erro da API: vai direto ao reserva, e a execução fica como erro
// ---------------------------------------------------------------------------

describe('erro do lado da API', () => {
  it.each([
    ['tempo limite', new ErroDoModelo('tempo', `a API não respondeu em ${TEMPO_LIMITE_NO_LINK_MS} ms`)],
    ['resposta cortada', new ErroDoModelo('corte', 'a resposta foi cortada no limite de tokens')],
    ['resposta sem texto', new ErroDoModelo('formato', 'a resposta veio sem texto')],
    ['HTTP 503', new ErroDoModelo('http', 'sobrecarregado', 503)],
    ['sem chave', new ErroDoModelo('sem_chave', 'GEMINI_API_KEY vazia')],
  ])('%s: reserva com uma chamada, execução "erro"', async (_, erro) => {
    const cliente = clienteFalso([erro, respostaBoa(entrada)])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.chamadasAoModelo).toBe(1)
    expect(s.execucoes[0]).toEqual(expect.objectContaining({ agente: 'escritor', status: 'erro', chamadas: 1 }))
    expect(s.achados).toEqual([expect.objectContaining({ etapa: 'modelo' })])
  })

  it('a API cai na segunda tentativa: reserva com as duas chamadas e os achados das duas', async () => {
    const cliente = clienteFalso([respostaComPromessa(entrada), new ErroDoModelo('http', 'cota do minuto', 429)])
    const s = await executarAgente(entrada, cliente)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.chamadasAoModelo).toBe(2)
    expect(s.achados.map((a) => a.etapa)).toEqual(expect.arrayContaining(['revisor', 'modelo']))
    expect(s.execucoes[0].status).toBe('erro')
  })

  it('erro que não é ErroDoModelo também cai no reserva, sem derrubar o cadastro', async () => {
    const s = await executarAgente(entrada, clienteFalso([new TypeError('x is undefined')]))
    expect(s.fonteTexto).toBe('reserva')
    expect(s.achados[0].detalhe).toContain('x is undefined')
  })
})

// ---------------------------------------------------------------------------
// Número inventado, além do dígito cru
// ---------------------------------------------------------------------------

describe('número inventado', () => {
  it('marcador que não existe no dicionário do cartão reprova na trava', () => {
    const r = boa()
    r.cartoes[0].frase_abertura = 'Há {{clientes_inventados}} clientes esperando o prêmio nesta semana.'
    r.cartoes[0].numeros_citados = ['clientes_inventados']
    const conf = conferirResposta(JSON.stringify(r), entrada)
    expect(conf.ok).toBe(false)
    if (conf.ok) return
    expect(conf.achados.some((a) => a.etapa === 'trava' && a.ordem === 1 && /desconhecido|fora do dicionário/.test(a.detalhe))).toBe(true)
  })

  it('marcador de outro cartão também é inventado neste', () => {
    // O cupom do horário vazio (cartão 3) citado no cartão de perto do prêmio.
    const r = boa()
    r.cartoes[0].frase_abertura = 'Um cupom que custa no máximo {{beneficio_custo_maximo_semana}} na semana.'
    r.cartoes[0].numeros_citados = ['beneficio_custo_maximo_semana']
    expect(etapas(conferirResposta(JSON.stringify(r), entrada))).toContain('trava')
  })

  it('marcador usado e não declarado em numeros_citados reprova', () => {
    const r = boa()
    const c = r.cartoes.find((x) => x.numeros_citados.length > 0)!
    c.numeros_citados = []
    const conf = conferirResposta(JSON.stringify(r), entrada)
    expect(conf.ok).toBe(false)
    if (conf.ok) return
    expect(conf.achados.some((a) => /não declarado/.test(a.detalhe))).toBe(true)
  })

  it('numeros_citados com nome fora do dicionário reprova, mesmo sem usar no texto', () => {
    const r = boa()
    r.cartoes[0].numeros_citados = [...r.cartoes[0].numeros_citados, 'ganho_garantido']
    const conf = conferirResposta(JSON.stringify(r), entrada)
    expect(conf.ok).toBe(false)
    if (conf.ok) return
    expect(conf.achados.some((a) => /fora do dicionário/.test(a.detalhe))).toBe(true)
  })

  it('número cru no diagnóstico reprova, com o achado no diagnóstico (ordem nula)', () => {
    const r = boa()
    r.diagnostico = 'Esta semana 40 clientes podem voltar se você aprovar as ações.'
    const conf = conferirResposta(JSON.stringify(r), entrada)
    expect(conf.ok).toBe(false)
    if (conf.ok) return
    expect(conf.achados).toEqual([expect.objectContaining({ etapa: 'trava', ordem: null })])
  })

  it('percentual inventado no título reprova', () => {
    const r = boa()
    r.cartoes[1].titulo = 'Cartela que traz 30% mais visitas'
    expect(etapas(conferirResposta(JSON.stringify(r), entrada))).toContain('trava')
  })
})

// ---------------------------------------------------------------------------
// Ficha errada
// ---------------------------------------------------------------------------

describe('ficha errada', () => {
  it('ficha real, mas de outra frente, reprova nas fichas', () => {
    const r = boa()
    // O cartão 1 é de cartela; F-HOR-01 é da frente de horário.
    r.cartoes[0].fichas_citadas = ['F-HOR-01']
    const conf = conferirResposta(JSON.stringify(r), entrada)
    expect(conf.ok).toBe(false)
    if (conf.ok) return
    expect(conf.achados.some((a) => a.etapa === 'fichas' && a.ordem === 1)).toBe(true)
  })

  it('cartão sem ficha nenhuma reprova', () => {
    const r = boa()
    r.cartoes[0].fichas_citadas = []
    expect(etapas(conferirResposta(JSON.stringify(r), entrada))).toContain('fichas')
  })
})

// ---------------------------------------------------------------------------
// Cartão fora da ordem
// ---------------------------------------------------------------------------

describe('a ordem dos cartões', () => {
  it('faltando um cartão que o motor elegeu, reprova', () => {
    const r = boa()
    r.cartoes = r.cartoes.filter((c) => c.ordem !== 2)
    const conf = conferirResposta(JSON.stringify(r), entrada)
    expect(conf.ok).toBe(false)
    if (conf.ok) return
    expect(conf.achados).toContainEqual(expect.objectContaining({ etapa: 'ordem', ordem: 2 }))
  })

  it('cartão repetido é descartado e o que ficou passa', () => {
    const r = boa()
    r.cartoes = [...r.cartoes, structuredClone(r.cartoes[0])]
    // Quatro cartões não cabem no esquema; com três e um repetido, falta um.
    const tres = { ...r, cartoes: [r.cartoes[0], r.cartoes[0], r.cartoes[2]] }
    const conf = conferirResposta(JSON.stringify(tres), entrada)
    expect(conf.descartados).toContain(1)
    expect(etapas(conf)).toContain('ordem')
  })

  it('cartões embaralhados na resposta saem na ordem do motor', () => {
    const r = boa()
    r.cartoes = [r.cartoes[2], r.cartoes[0], r.cartoes[1]]
    const conf = conferirResposta(JSON.stringify(r), entrada)
    expect(conf.ok).toBe(true)
    if (!conf.ok) return
    expect(conf.cartoes.map((c) => c.ordem)).toEqual([1, 2, 3])
    expect(conf.cartoes.map((c) => c.frente)).toEqual(entrada.cartoes.map((c) => c.frente))
  })

  it('o modelo trocando a frente de lugar não muda a frente do cartão: ela vem do motor', () => {
    // O texto do cartão 3 (horário) posto na ordem 1 (cartela) reprova:
    // os marcadores do cupom não existem no dicionário da cartela.
    const r = boa()
    const [c1, , c3] = r.cartoes
    r.cartoes[0] = { ...c3, ordem: 1 }
    r.cartoes[2] = { ...c1, ordem: 3 }
    expect(conferirResposta(JSON.stringify(r), entrada).ok).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Tempo limite e 429/503 pelo cliente do Gemini, de ponta a ponta
// ---------------------------------------------------------------------------

function respostaDoGemini(texto: string): Response {
  return new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ text: texto }] }, finishReason: 'STOP' }] }),
    { status: 200, headers: { 'content-type': 'application/json' } }
  )
}

function buscarEmFila(passos: Array<(init: RequestInit) => Promise<Response>>) {
  const fila = [...passos]
  let chamadas = 0
  const buscar = ((_: string, init: RequestInit) => {
    chamadas++
    const p = fila.shift()
    if (!p) throw new Error('o buscar falso não tinha mais resposta')
    return p(init)
  }) as unknown as typeof fetch
  return { buscar, chamadas: () => chamadas }
}

const travado = (init: RequestInit) =>
  new Promise<Response>((_, rejeitar) => {
    init.signal?.addEventListener('abort', () => rejeitar(init.signal!.reason))
  })

describe('tempo limite e 429/503 no cliente do Gemini, como o link usa', () => {
  const doLink = { chave: 'k', modelo: 'gemini-teste', novasTentativas: 1, esperaMaxMs: 2_000, esperar: async () => {} }

  it('tempo limite na primeira chamada: reserva, sem segunda tentativa', async () => {
    const b = buscarEmFila([travado])
    const s = await executarAgente(entrada, clienteGemini({ ...doLink, buscar: b.buscar, tempoLimiteMs: 30 }))
    expect(s.fonteTexto).toBe('reserva')
    expect(b.chamadas()).toBe(1)
    expect(s.achados[0].detalhe).toMatch(/^tempo/)
  })

  it('503 e depois a resposta boa: a nova tentativa do cliente salva o texto do modelo', async () => {
    const b = buscarEmFila([
      async () => new Response('{"error":"overloaded"}', { status: 503 }),
      async () => respostaDoGemini(respostaBoa(entrada)),
    ])
    const s = await executarAgente(entrada, clienteGemini({ ...doLink, buscar: b.buscar }))
    expect(s.fonteTexto).toBe('modelo')
    expect(s.chamadasAoModelo).toBe(1)
    expect(b.chamadas()).toBe(2)
  })

  it('429 duas vezes seguidas: a nova tentativa acaba e entra o reserva', async () => {
    const r429 = async () => new Response('{"error":{"details":[{"retryDelay":"37s"}]}}', { status: 429 })
    const b = buscarEmFila([r429, r429])
    const esperas: number[] = []
    const s = await executarAgente(
      entrada,
      clienteGemini({ ...doLink, buscar: b.buscar, esperar: async (ms) => void esperas.push(ms) })
    )
    expect(s.fonteTexto).toBe('reserva')
    expect(b.chamadas()).toBe(2)
    // O Google pediu 37 s; no link a espera é cortada em 2 s.
    expect(esperas).toEqual([2_000])
  })

  it('o pior caso do link passa do dobro do tempo limite: cada tentativa do agente pode levar duas chamadas', async () => {
    // Medido com tempo limite curto: 503 lento, nova tentativa lenta com
    // texto que reprova, e o mesmo na segunda tentativa do agente. São quatro
    // chamadas perto do limite, não duas. Com o limite do link (20 s) isso
    // passa de 40 s, que é o que o comentário de TEMPO_LIMITE_NO_LINK_MS diz.
    const limite = 80
    const quase = 60
    const lento = (r: () => Response) => () => new Promise<Response>((ok) => setTimeout(() => ok(r()), quase))
    const b = buscarEmFila([
      lento(() => new Response('', { status: 503 })),
      lento(() => respostaDoGemini(respostaComPromessa(entrada))),
      lento(() => new Response('', { status: 503 })),
      lento(() => respostaDoGemini(respostaComPromessa(entrada))),
    ])
    const t0 = performance.now()
    const s = await executarAgente(entrada, clienteGemini({ ...doLink, buscar: b.buscar, tempoLimiteMs: limite }))
    const ms = performance.now() - t0
    expect(s.fonteTexto).toBe('reserva')
    expect(b.chamadas()).toBe(4)
    expect(ms).toBeGreaterThan(2 * limite)
  })
})

// ---------------------------------------------------------------------------
// Casa sem dado e casas que as quatro de exemplo não cobrem
// ---------------------------------------------------------------------------

describe('casas sem dado ou fora do desenho das quatro', () => {
  function variante(base: DadosDaCasa, muda: (d: DadosDaCasa) => void): EntradaDoAgente {
    const d = structuredClone(base)
    muda(d)
    return montarSemana(d, HOJE).entrada
  }

  const variadas: Record<string, EntradaDoAgente> = {
    'sem horário vazio': variante(casas.cantina, (d) => {
      d.horarios.mapa = d.horarios.mapa.map((m) => ({ ...m, checkins: 200 }))
    }),
    'ninguém perto do prêmio': variante(casas.cantina, (d) => {
      d.cartela!.distribuicao = [
        { selos: 1, clientes: 80 },
        { selos: 2, clientes: 30 },
        { selos: 3, clientes: 6 },
      ]
    }),
    'ticket por comanda e sem histórico': variante(casas.bistro, (d) => {
      d.historico = []
      d.ticket = { valor: 200, unidade: 'comanda' }
    }),
    'sem cartela ligada': variante(casas.cantina, (d) => {
      d.cartela = null
    }),
  }

  it('casa sem horário vazio não recebe o cartão de horário', () => {
    expect(variadas['sem horário vazio'].cartoes.map((c) => c.variante)).not.toContain('horario_vazio')
  })

  it('cartela sem ninguém perto do prêmio não recebe o cartão de perto do prêmio', () => {
    expect(variadas['ninguém perto do prêmio'].cartoes.map((c) => c.variante)).not.toContain('perto_do_premio')
  })

  it.each(Object.keys(variadas))('%s: o reserva passa em todas as travas', async (nome) => {
    const e = variadas[nome]
    expect(e.cartoes.length).toBeGreaterThan(0)
    const s = await executarAgente(e, null)
    expect(s.fonteTexto).toBe('reserva')
    expect(s.cartoes).toHaveLength(e.cartoes.length)
  })

  it.each(Object.keys(variadas))('%s: a resposta do modelo que copia o reserva também passa', (nome) => {
    const e = variadas[nome]
    expect(conferirResposta(respostaBoa(e), e).ok).toBe(true)
  })

  it('dado fora do contrato: nenhuma frente, e o escritor não é chamado', async () => {
    const quebrado = { ...structuredClone(casas.cantina), margem: 7 } as DadosDaCasa
    const s = montarSemana(quebrado, HOJE)
    expect(s.problemasDoDado.length).toBeGreaterThan(0)
    expect(s.entrada.cartoes).toEqual([])
    const cliente = clienteFalso([respostaBoa(entrada)])
    await expect(executarAgente(s.entrada, cliente)).rejects.toThrow(/sem frente/)
    expect(cliente.pedidos).toHaveLength(0)
  })

  it('o reserva não cita número que vale zero em nenhuma das casas', () => {
    for (const e of Object.values(variadas)) {
      const r = textoReserva(e)
      for (const c of r.cartoes) {
        const pedido = e.cartoes.find((x) => x.ordem === c.ordem)!
        for (const n of c.numeros_citados) expect(pedido.numeros[n]?.valor).not.toBe(0)
      }
    }
  })
})

// ---------------------------------------------------------------------------
// O que as travas não pegam, visto no modelo de verdade em 07/12
// ---------------------------------------------------------------------------

describe('o que as travas NÃO pegam, declarado aqui para não virar surpresa', () => {
  it('valor negativo citado com marcador passa, embora o prompt proíba', () => {
    // Texto real do gemini-2.5-flash no Bistrô: "custou mais do que o
    // resultado medido de -R$ 2.211,66". O prompt diz que valor negativo não
    // entra como marcador; nenhuma trava confere isso.
    const doBistro = montarSemana(casas.bistro, HOJE).entrada
    const ret = doBistro.cartoes.find((c) => c.variante === 'retorno')!
    expect(ret.numeros['resultado_valor_final'].valor).toBeLessThan(0)
    const r = boa(doBistro)
    const c = r.cartoes.find((x) => x.ordem === ret.ordem)!
    c.frase_abertura =
      'O benefício custou mais do que o resultado medido de {{resultado_valor_final}}. Aceite este cartão e escolha no app do Comer Fora um benefício mais barato.'
    c.numeros_citados = ['resultado_valor_final']
    expect(conferirResposta(JSON.stringify(r), doBistro).ok).toBe(true)
  })

  it('fato errado dito em palavras passa: "nenhum cliente começou a cartela" com clientes na cartela', () => {
    // Diagnóstico real do modelo na Cantina sem horário vazio, que tem
    // cartela com clientes. Sem dígito e sem marcador, nada confere.
    expect(entrada.cartoes[0].numeros['cartela_ativos'].valor).toBeGreaterThan(0)
    const r = boa()
    r.diagnostico = 'Nenhum cliente começou a cartela ainda e o movimento está estável.'
    expect(conferirResposta(JSON.stringify(r), entrada).ok).toBe(true)
  })
})

describe('a casa nova do link, cadastrada como a tela cadastra', () => {
  let db: PGlite
  beforeAll(async () => {
    db = new PGlite()
    await aplicarMigrations(db)
    await semearCasas(db)
  }, 60_000)
  afterAll(async () => {
    await db.close()
  })

  async function entradaDaCasaNova(ticket: number, margemPct: number): Promise<EntradaDoAgente> {
    const slug = await cadastrarCasa(db, { nome: `Casa de teste ${ticket}`, ticket, margemPct }, '2026-W49', HOJE, null)
    const casa = (await casaPorSlug(db, slug))!
    return montarSemana(await lerDadosDaCasa(db, casa, '2026-W49'), HOJE).entrada
  }

  it('sem dado nenhum, a primeira semana tem cartão, o reserva passa e o modelo bom também', async () => {
    const e = await entradaDaCasaNova(48, 31)
    expect(e.cartoes.length).toBeGreaterThan(0)
    expect((await executarAgente(e, null)).fonteTexto).toBe('reserva')
    const s = await executarAgente(e, clienteFalso([respostaBoa(e)]))
    expect(s.fonteTexto).toBe('modelo')
  })

  it('ticket e margem digitados não mudam a primeira semana: nenhuma frente eleita usa os dois', async () => {
    const a = await entradaDaCasaNova(12, 4)
    const b = await entradaDaCasaNova(320, 85)
    expect(a).toEqual(b)
  })

  it('a casa nova não tem cliente na cartela: o modelo não pode dizer "0 clientes"', async () => {
    const e = await entradaDaCasaNova(48, 31)
    const troca = e.cartoes.find((c) => c.numeros['cartela_ativos'])
    expect(troca?.numeros['cartela_ativos'].valor).toBe(0)
    const r = boa(e)
    const c = r.cartoes.find((x) => x.ordem === troca!.ordem)!
    c.frase_abertura = 'Hoje {{cartela_ativos}} clientes têm a cartela começada na sua casa.'
    c.numeros_citados = ['cartela_ativos']
    expect(conferirResposta(JSON.stringify(r), e).ok).toBe(false)
  })
})
