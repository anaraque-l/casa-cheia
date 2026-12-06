import { describe, expect, it } from 'vitest'
import type { DiaContagem, PerfilRestaurante } from '../../contratos'
import { montarLeituraDaCasa } from '../../logica/leitura-da-casa'
import { perfilInicial } from '../../mocks/perfil'

// §3.10, Inv. 5, e §3.11, Inv. 4 e 4b: o que falta se diz em dias de contagem,
// e os dias são 14 × teto(8 ÷ turnos), com turno = dia e refeição (§3.3).
// Os números abaixo estão escritos à mão.

const dias: DiaContagem[] = [{ data: '2026-11-02', total: '84', unidade: 'comanda' }]

function perfil(beneficio: string[]): PerfilRestaurante {
  return { ...perfilInicial, funcionamento: beneficio, beneficio }
}

function leitura(beneficio: string[], contagens: DiaContagem[] = dias) {
  return montarLeituraDaCasa(perfil(beneficio), contagens, [])
}

describe('leitura da casa: quantos dias de contagem faltam', () => {
  it('almoço e jantar em dois dias: quatro turnos, dois pares cada, 28 dias', () => {
    const r = leitura(['Terça · Almoço', 'Terça · Jantar', 'Quarta · Almoço', 'Quarta · Jantar'])
    expect(r.leitura.diasFaltantes).toBe(28)
    expect(r.apresentacao.lacuna).toContain('faltam pelo menos 28 dias de contagem')
  })

  it('só o jantar em dois dias: dois turnos, 56 dias', () => {
    expect(leitura(['Terça · Jantar', 'Quarta · Jantar']).leitura.diasFaltantes).toBe(56)
  })

  it('jantar em três dias: teto(8 ÷ 3) = 3 pares por turno, 42 dias, não 37', () => {
    expect(leitura(['Segunda · Jantar', 'Terça · Jantar', 'Quarta · Jantar']).leitura.diasFaltantes).toBe(42)
  })

  it('jantar em um dia só: oito pares no mesmo turno, 112 dias', () => {
    expect(leitura(['Sexta · Jantar']).leitura.diasFaltantes).toBe(112)
  })

  it('almoço e jantar em três dias: seis turnos, teto(8 ÷ 6) = 2, 28 dias', () => {
    const r = leitura(['Segunda · Almoço', 'Segunda · Jantar', 'Terça · Almoço', 'Terça · Jantar', 'Quarta · Almoço', 'Quarta · Jantar'])
    expect(r.leitura.diasFaltantes).toBe(28)
  })

  it('sem turno com benefício não há sorteio, e a frase pede o turno, não um prazo', () => {
    const r = leitura([])
    expect(r.leitura.diasFaltantes).toBe(0)
    expect(r.apresentacao.lacuna).toContain('Marque os turnos com o benefício')
    expect(r.apresentacao.lacuna).not.toMatch(/faltam/)
  })

  it('benefício nos sete dias não bloqueia o prazo: o sorteio é do display, não do benefício', () => {
    const semana = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
    const r = leitura(semana.map(dia => `${dia} · Jantar`))
    expect(r.leitura.diasFaltantes).toBe(28)
    expect(r.apresentacao.lacuna).not.toMatch(/sem o benefício|desliga|pausa/i)
  })

  it('o prazo nunca vem em semanas nem em pares', () => {
    const r = leitura(['Terça · Almoço', 'Terça · Jantar'])
    expect(r.apresentacao.lacuna).not.toMatch(/semana|par(es)?\b/i)
  })

  it('sem dia contado, a frase continua mandando para a grade', () => {
    const r = leitura(['Terça · Jantar'], [])
    expect(r.apresentacao.lacuna).toContain('Nenhum dia contado ainda')
    expect(r.leitura.diasFaltantes).toBe(112)
  })
})
