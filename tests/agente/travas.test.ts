// tests/agente/travas.test.ts — as travas da §7.1 e §7.2 que faltavam
//
// Cada trava tem dois lados: o código barra (travasDoCartao, chamado pelo
// agente e de novo antes de gravar) e, quando dá, o banco barra também
// (check constraint da migration 0002). Um teste para cada.

import { describe, it, expect } from 'vitest'
import { conferirResposta } from '../../lib/agente/agente'
import { textoReserva } from '../../lib/agente/reserva'
import { fechoRepeteAbertura, PALAVRAS_DE_REPETICAO, travasDoCartao, vereditoSemDado } from '../../lib/agente/travas'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { nomear } from '../../lib/motor/numeros'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'

const casas = casasDeExemplo()

const R = (nome: string, valor: number) => nomear(nome, valor, 'BRL', 2, nome)

const base = {
  frente: 'horario_vazio' as const,
  autonomia: 'dono_decide' as const,
  titulo: 'Um horário vazio na semana',
  fraseComMarcador: 'O cupom tem teto na semana.',
  numeros: {},
}

describe('§7.1 — autonomia', () => {
  it('subir para o dono é permitido: o salão pode ir para o dono decidir', () => {
    expect(travasDoCartao({ ...base, frente: 'salao', autonomia: 'dono_decide' }).join()).not.toMatch(/autonomia/)
  })

  it('a autonomia é a do motor para a frente; afrouxar reprova', () => {
    expect(travasDoCartao(base)).toEqual([])
    expect(travasDoCartao({ ...base, autonomia: 'ia_sozinha' }).join()).toMatch(/autonomia ia_sozinha/)
  })

  it('benefício proposto só em cartão que o dono decide', () => {
    const r = travasDoCartao({ ...base, frente: 'cartela', autonomia: 'ia_sozinha', beneficioProposto: { tipo: 'cupom' } })
    expect(r.join()).toMatch(/benefício proposto/)
  })
})

describe('§7.2 — teto semanal e pior caso', () => {
  it('conta de benefício sem pior caso e custo máximo reprova', () => {
    const r = travasDoCartao({ ...base, numeros: { beneficio_melhor_caso: R('beneficio_melhor_caso', 100) } })
    expect(r.join()).toMatch(/sem o pior caso/)
  })

  it('pior caso diferente de menos o custo máximo, ou teto zero, reprova', () => {
    const torto = {
      beneficio_pior_caso: R('beneficio_pior_caso', -100),
      beneficio_custo_maximo_semana: R('beneficio_custo_maximo_semana', 450),
    }
    expect(travasDoCartao({ ...base, numeros: torto }).join()).toMatch(/custo máximo com sinal negativo/)
    const semTeto = {
      beneficio_pior_caso: R('beneficio_pior_caso', 0),
      beneficio_custo_maximo_semana: R('beneficio_custo_maximo_semana', 0),
    }
    expect(travasDoCartao({ ...base, numeros: semTeto }).join()).toMatch(/maior que zero/)
  })

  it('o melhor caso não aparece no texto sem o pior caso ao lado', () => {
    const numeros = {
      beneficio_melhor_caso: R('beneficio_melhor_caso', 300),
      beneficio_pior_caso: R('beneficio_pior_caso', -450),
      beneficio_custo_maximo_semana: R('beneficio_custo_maximo_semana', 450),
    }
    const so = { ...base, numeros, fraseComMarcador: 'Na melhor semana sobra {{beneficio_melhor_caso}}.' }
    expect(travasDoCartao(so).join()).toMatch(/melhor caso sem o pior caso/)
    const junto = { ...so, fraseComMarcador: 'Sobra até {{beneficio_melhor_caso}}; no pior, {{beneficio_pior_caso}}.' }
    expect(travasDoCartao(junto)).toEqual([])
  })

  it('o cartão de horário da Cantina leva o pior caso e o custo máximo', () => {
    const { entrada } = montarSemana(casas.cantina, HOJE)
    const horario = entrada.cartoes.find((c) => c.variante === 'horario_vazio')!
    expect(horario.numeros.beneficio_pior_caso.valor).toBe(-horario.numeros.beneficio_custo_maximo_semana.valor)
    expect(horario.numeros.beneficio_custo_maximo_semana.valor).toBeGreaterThan(0)
    // E o cenário, que é escolha do dono, não chega ao agente.
    expect(horario.numeros).not.toHaveProperty('beneficio_cenario_semana')
  })
})

describe('§7.2 — dado curto não dá veredito', () => {
  it('veredito sem o intervalo de f no dicionário reprova', () => {
    expect(vereditoSemDado('O cupom funcionou.', {})).toEqual(['funcionou'])
    const comF = {
      controle_f_baixo: nomear('controle_f_baixo', 0.1, 'probabilidade', 2, 'f baixo'),
      controle_f_alto: nomear('controle_f_alto', 0.3, 'probabilidade', 2, 'f alto'),
    }
    expect(vereditoSemDado('O cupom funcionou.', comF)).toEqual([])
  })

  it('o Café, sem histórico medido, reprova um texto que dá veredito', () => {
    const { entrada } = montarSemana(casas.cafe, HOJE)
    const r = textoReserva(entrada)
    r.cartoes[0].frase_abertura = 'A semana passada deu certo e vale repetir a mesma ação agora.'
    const c = conferirResposta(JSON.stringify(r), entrada)
    expect(c.ok).toBe(false)
    if (!c.ok) expect(c.achados.map((a) => a.detalhe).join()).toMatch(/veredito "deu certo"/)
  })
})

// As travas no banco (check constraints da 0002 e a parada do Bistrô lida do
// histórico) estão em pre-calcular.test.ts, que já sobe um PGlite: um banco a
// mais em paralelo estourava o tempo dos testes de tests/db.


describe('o fecho que só reescreve a abertura', () => {
  // O texto que saiu em produção em 07/12/2026, copiado da tela. O prompt
  // mandava abrir e fechar com a mesma frase, e o modelo obedeceu.
  const defeitoEmProducao =
    'O cliente já começa a cartela com selos de presente, o que ajuda a puxar o interesse ' +
    'para o prêmio que pede 6 selos. Aceite este cartão e o cliente já começa a cartela com ' +
    'selos de presente.'

  it('pega o texto que saiu em produção, e diz qual trecho repetiu', () => {
    const repetido = fechoRepeteAbertura(defeitoEmProducao)
    expect(repetido).not.toBeNull()
    expect(repetido?.split(' ')).toHaveLength(PALAVRAS_DE_REPETICAO)
    expect(repetido).toContain('cliente já começa a cartela')
  })

  it('a trava do cartão reprova esse texto', () => {
    const motivos = travasDoCartao({ ...base, fraseComMarcador: defeitoEmProducao })
    expect(motivos.some((m) => m.startsWith('o fecho repete a abertura'))).toBe(true)
  })

  it('o fecho que acrescenta passa', () => {
    const bom =
      'O cliente já começa a cartela com selos de presente, e continuam as mesmas visitas ' +
      'até o prêmio. Aceite e a cartela nova vale já na próxima mesa.'
    expect(fechoRepeteAbertura(bom)).toBeNull()
    expect(travasDoCartao({ ...base, fraseComMarcador: bom })).toEqual([])
  })

  it('não confunde marcador repetido com palavra repetida', () => {
    const comMarcador =
      'Há {{cartela_a_um_do_premio}} clientes a um selo do prêmio. ' +
      'Mande a mensagem a esses {{cartela_a_um_do_premio}} clientes pelo app do Comer Fora.'
    expect(fechoRepeteAbertura(comMarcador)).toBeNull()
  })

  it('uma frase só nunca repete o próprio fecho', () => {
    expect(fechoRepeteAbertura('O cupom tem teto na semana e vale só nos horários vazios.')).toBeNull()
  })

  it('abaixo do limite de palavras não reprova', () => {
    const curto = 'Peça ao garçom para lembrar da cartela. Na conta, peça ao garçom para lembrar.'
    const ecoado = fechoRepeteAbertura(curto)
    if (ecoado !== null) expect(ecoado.split(' ').length).toBeGreaterThanOrEqual(PALAVRAS_DE_REPETICAO)
  })

  it('o texto reserva de toda casa passa na trava nova', () => {
    // Se o reserva reprovasse, o app não teria para onde cair: o agente trata
    // isso como defeito de código, e com razão.
    for (const [slug, casa] of Object.entries(casas)) {
      const { entrada } = montarSemana(casa, HOJE)
      for (const cartao of textoReserva(entrada).cartoes) {
        expect(fechoRepeteAbertura(cartao.frase_abertura), slug).toBeNull()
      }
    }
  })
})
