// tests/agente/oportunidade.test.ts — as seis perguntas de cada ação
//
// O "saiba mais" responde: o que vimos, quais dados, por que importa, qual
// ação, que impacto e como medir. Tudo vem do motor e de texto fixo; o modelo
// só escreveu o título e a frase, que já passaram nas travas.

import { describe, it, expect } from 'vitest'
import { executarAgente } from '../../lib/agente/agente'
import { oportunidadeDaAcao, type AcaoParaOportunidade } from '../../lib/agente/oportunidade'
import { REGRA_DO_MOTOR } from '../../lib/agente/regras'
import { montarSemana } from '../../lib/agente/semana-da-casa'
import { NUMERO_PTBR } from '../../lib/agente/schema'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'

const casas = casasDeExemplo()

async function acoesDe(slug: keyof typeof casas): Promise<AcaoParaOportunidade[]> {
  const { entrada } = montarSemana(casas[slug], HOJE)
  const s = await executarAgente(entrada, null)
  return s.cartoes.map((c) => ({
    frente: c.frente,
    variante: c.variante,
    autonomia: c.autonomia,
    titulo: c.titulo,
    fraseAbertura: c.fraseAbertura,
    fichasCitadas: c.fichasCitadas,
    numerosCitados: c.numerosCitados,
    numeros: c.numeros,
  }))
}

describe('oportunidadeDaAcao', () => {
  it('responde as seis perguntas em todas as ações das três casas', async () => {
    for (const slug of ['cantina', 'cafe', 'bistro'] as const) {
      for (const a of await acoesDe(slug)) {
        const o = oportunidadeDaAcao(a)
        expect(o.oQueVimos.frase).toBe(a.fraseAbertura)
        expect(o.comoConcluimos.regraDoMotor).toBe(REGRA_DO_MOTOR[a.frente])
        expect(o.porQueImporta.length).toBeGreaterThan(40)
        expect(o.acao.texto.length).toBeGreaterThan(20)
        expect(o.comoMedir.metrica && o.comoMedir.metodo && o.comoMedir.quando).toBeTruthy()
        // Todo dado mostrado é um número do motor, com o formatado dele.
        for (const d of o.dados) expect(a.numeros[d.nome].formatado).toBe(d.formatado)
        // As fichas são as citadas, com fonte e limite do acervo.
        expect(o.comoConcluimos.fichas.map((f) => f.id)).toEqual(a.fichasCitadas)
        for (const f of o.comoConcluimos.fichas) expect(f.limite.length).toBeGreaterThan(0)
      }
    }
  })

  it('o degrau segue a evidência que a ação tem', async () => {
    const degraus = new Map<string, string>()
    for (const slug of ['cantina', 'cafe', 'bistro'] as const) {
      for (const a of await acoesDe(slug)) degraus.set(a.variante!, oportunidadeDaAcao(a).impacto.degrau)
    }
    // O Bistrô tem grupo de controle no retorno; o cupom do horário tem a conta.
    expect(degraus.get('retorno')).toBe('medido')
    expect(degraus.get('horario_vazio')).toBe('estimado')
    expect(degraus.get('perto_do_premio')).toBe('ponto_de_partida')
    expect(degraus.get('salao')).not.toBe('medido')
  })

  it('o impacto medido traz o intervalo e o valor final; o estimado, o pior caso', async () => {
    const bistro = (await acoesDe('bistro')).find((a) => a.variante === 'retorno')!
    const medido = oportunidadeDaAcao(bistro).impacto.numeros.map((n) => n.nome)
    expect(medido).toEqual(expect.arrayContaining(['controle_f_baixo', 'controle_f_alto', 'resultado_valor_final']))

    const cantina = (await acoesDe('cantina')).find((a) => a.variante === 'horario_vazio')!
    const estimado = oportunidadeDaAcao(cantina).impacto.numeros.map((n) => n.nome)
    expect(estimado.slice(0, 2)).toEqual(['beneficio_pior_caso', 'beneficio_custo_maximo_semana'])
  })

  it('os textos fixos não escrevem número', async () => {
    for (const slug of ['cantina', 'cafe', 'bistro'] as const) {
      for (const a of await acoesDe(slug)) {
        const o = oportunidadeDaAcao(a)
        const fixos = [o.porQueImporta, o.acao.texto, o.acao.quemDecide, o.impacto.rotulo, ...Object.values(o.comoMedir)]
        for (const t of fixos) {
          expect(t).not.toMatch(/\d/)
          expect(t.match(NUMERO_PTBR) ?? []).toEqual([])
        }
      }
    }
  })

  it('ação antiga, sem variante, cai no texto da frente; ficha apagada sai da lista', async () => {
    const a = (await acoesDe('cantina'))[0]
    const o = oportunidadeDaAcao({ ...a, variante: null, fichasCitadas: [...a.fichasCitadas, 'F-NAO-99'] })
    expect(o.comoConcluimos.fichas.map((f) => f.id)).toEqual(a.fichasCitadas)
    expect(o.porQueImporta).toBe(oportunidadeDaAcao({ ...a, variante: 'perto_do_premio' }).porQueImporta)
  })

  it('o citado na frase vem primeiro nos dados', async () => {
    const a = (await acoesDe('cantina'))[0]
    const o = oportunidadeDaAcao(a)
    const primeiros = o.dados.slice(0, a.numerosCitados.length)
    expect(primeiros.every((d) => d.citado)).toBe(true)
  })
})
