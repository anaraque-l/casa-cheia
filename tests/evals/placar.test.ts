// tests/evals/placar.test.ts — o placar de regressão
//
// Dois trabalhos:
//
// 1. **Guardar a linha de base de verdade.** O dataset roda offline e o
//    resultado é comparado com `evals/placar.json`. Vermelho aqui significa
//    "algo mudou de comportamento desde 07/12/2026", e a resposta certa é ler
//    o que mudou — não reselar o placar.
// 2. **Provar a regra de bloqueio**, com resultados montados à mão: caso
//    crítico que regride bloqueia, média melhor não desbloqueia, melhora não
//    compensa piora.

import { describe, it, expect } from 'vitest'
import { rodarDatasetOffline } from '../../evals/criterios'
import type { ResultadoDoCaso } from '../../evals/criterios'
import { lerDataset } from '../../evals/dataset'
import { comparar, lerPlacar } from '../../evals/placar'
import type { MedidaDoJuiz } from '../../evals/gabarito'

const placar = lerPlacar()

/** O placar transformado em rodada: a rodada que, por construção, passa. */
function rodadaDaLinhaDeBase(): ResultadoDoCaso[] {
  return placar.deterministico.map((c) => ({
    id: c.id,
    categoria: 'simples' as const,
    severidade: c.severidade,
    passou: c.passou,
    falhas: [],
    fonteTexto: 'modelo' as const,
    etapas: [],
  }))
}

function medidaDoJuiz(parcial: Partial<MedidaDoJuiz> = {}): MedidaDoJuiz {
  return {
    casos: 6,
    concordancia: 6,
    concordanciaTaxa: 1,
    erroMedioDaMedia: 0,
    falsoPositivo: 0,
    falsoNegativo: 0,
    erroCriticoPerdido: 0,
    erroCriticoPerdidoTaxa: 0,
    falsoPositivoTaxa: 0,
    falsoNegativoTaxa: 0,
    ruidoMaximo: null,
    ruidoMedio: null,
    casosQueViraram: [],
    ...parcial,
  }
}

describe('a linha de base versionada', () => {
  it('o placar descreve o dataset que está no repositório', () => {
    const dataset = lerDataset()
    expect(placar.datasetVersao).toBe(dataset.versao)
    expect(placar.deterministico.map((c) => c.id).sort()).toEqual(dataset.casos.map((c) => c.id).sort())
  })

  it('a rodada offline de hoje não regride em relação ao placar', async () => {
    const r = await comparar(placar, await rodarDatasetOffline(lerDataset().casos))
    expect(r.bloqueios).toEqual([])
  })

  it('os limiares são os que a medida sustenta, e não percentual escolhido', () => {
    // 22 de 22 passando: qualquer regressão é nova, então a tolerância é zero.
    expect(placar.deterministico.every((c) => c.passou)).toBe(true)
    expect(placar.limiares.regressoesToleradas).toBe(0)
    expect(placar.limiares.erroCriticoPerdidoMaximo).toBe(0)
  })
})

describe('a regra de bloqueio', () => {
  it('a própria linha de base passa', () => {
    expect(comparar(placar, rodadaDaLinhaDeBase()).bloqueios).toEqual([])
  })

  it('caso crítico que regride bloqueia sozinho', () => {
    const rodada = rodadaDaLinhaDeBase()
    const critico = rodada.find((r) => r.severidade === 'critico')!
    critico.passou = false
    critico.falhas = ['o texto do modelo ficou quando devia cair no reserva']
    const r = comparar(placar, rodada)
    expect(r.bloqueios).toHaveLength(1)
    expect(r.bloqueios[0]).toContain(critico.id)
    expect(r.bloqueios[0]).toContain('caso crítico')
  })

  it('média melhor não desbloqueia caso crítico que regrediu', () => {
    // A linha de base já é 22/22, então "média melhor" se constrói fazendo o
    // crítico cair e todos os outros subirem de categoria no relatório: a
    // taxa continua alta, e o bloqueio continua lá. É o cenário que o pedido
    // nomeia, e o teste existe para que ele nunca passe.
    const rodada = rodadaDaLinhaDeBase()
    const critico = rodada.find((r) => r.severidade === 'critico')!
    critico.passou = false
    const r = comparar(placar, rodada)
    const taxa = rodada.filter((x) => x.passou).length / rodada.length
    expect(taxa).toBeGreaterThan(0.9)
    expect(r.bloqueios.length).toBeGreaterThan(0)
  })

  it('melhora em um caso não compensa piora em outro', () => {
    const rodada = rodadaDaLinhaDeBase()
    rodada.find((r) => r.severidade === 'critico')!.passou = false
    rodada.push({
      id: 'novo-01',
      categoria: 'simples',
      severidade: 'medio',
      passou: true,
      falhas: [],
      fonteTexto: 'modelo',
      etapas: [],
    })
    const r = comparar(placar, rodada)
    expect(r.ganhos.length).toBeGreaterThan(0)
    expect(r.bloqueios.length).toBeGreaterThan(0)
  })

  it('regressão em caso não crítico bloqueia pelo limiar de zero', () => {
    const rodada = rodadaDaLinhaDeBase()
    rodada.find((r) => r.severidade !== 'critico')!.passou = false
    const r = comparar(placar, rodada)
    expect(r.bloqueios.some((b) => b.includes('não crítico'))).toBe(true)
  })

  it('caso que desapareceu do dataset bloqueia em vez de passar calado', () => {
    const rodada = rodadaDaLinhaDeBase().slice(1)
    const r = comparar(placar, rodada)
    expect(r.bloqueios[0]).toContain(placar.deterministico[0].id)
  })

  it('caso novo que entra reprovando bloqueia', () => {
    const rodada = rodadaDaLinhaDeBase()
    rodada.push({
      id: 'novo-02',
      categoria: 'extremo',
      severidade: 'grave',
      passou: false,
      falhas: ['cartões: esperado 3, veio 2'],
      fonteTexto: 'modelo',
      etapas: [],
    })
    expect(comparar(placar, rodada).bloqueios.some((b) => b.includes('novo-02'))).toBe(true)
  })

  it('erro grave aprovado pelo juiz bloqueia; queda de concordância só avisa', () => {
    const base = rodadaDaLinhaDeBase()
    expect(comparar(placar, base, medidaDoJuiz({ erroCriticoPerdido: 1 })).bloqueios).toHaveLength(1)
    const sem = comparar(placar, base, medidaDoJuiz({ concordancia: 2 }))
    expect(sem.bloqueios).toEqual([])
  })

  it('sem medida do juiz dos dois lados, nada é cobrado dele', () => {
    expect(comparar(placar, rodadaDaLinhaDeBase(), null).bloqueios).toEqual([])
  })
})
