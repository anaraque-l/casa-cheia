// tests/dados/tratamento.test.ts
//
// O tratamento da semana tem nome, ordem e endereço. Se um arquivo mudar de
// lugar, este teste avisa antes de o README mentir.

import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TRATAMENTO_DA_SEMANA } from '../../lib/dados/tratamento'

const RAIZ = join(__dirname, '..', '..')

describe('o tratamento da semana', () => {
  it('as etapas estão em ordem, sem buraco', () => {
    expect(TRATAMENTO_DA_SEMANA.map((e) => e.ordem)).toEqual(TRATAMENTO_DA_SEMANA.map((_, i) => i + 1))
  })

  it('validar e anonimizar vêm antes de escrever', () => {
    const ordem = (nome: string) => TRATAMENTO_DA_SEMANA.find((e) => e.nome === nome)!.ordem
    expect(ordem('validar')).toBeLessThan(ordem('escrever'))
    expect(ordem('anonimizar')).toBeLessThan(ordem('escrever'))
    expect(ordem('decidir quem decide')).toBeLessThan(ordem('escrever'))
  })

  for (const etapa of TRATAMENTO_DA_SEMANA) {
    it(`${etapa.nome}: os arquivos existem`, () => {
      for (const f of etapa.onde) expect(existsSync(join(RAIZ, f)), f).toBe(true)
    })
  }
})
