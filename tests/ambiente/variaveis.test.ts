import { describe, expect, it } from 'vitest'

import { ErroAmbiente, lerAmbiente } from '../../lib/ambiente'

// Bloco 0 da spec-implementacao-casa-cheia.md, §6.
// Prova: o app nao sobe mudo com variavel faltando, que e o erro mais comum de deploy.
// Nao prova: que os valores estao certos. Prova que existem e tem a forma esperada.

const DATABASE_URL_VALIDA =
  'postgresql://dono:segredo@ep-exemplo.sa-east-1.aws.neon.tech/casa_cheia?sslmode=require'
const MODELO_VALIDO = 'modelo-de-teste-0-0'

const COMPLETO = {
  DATABASE_URL: DATABASE_URL_VALIDA,
  MODELO_AGENTE: MODELO_VALIDO,
}

describe('o schema de ambiente recusa partida sem DATABASE_URL e sem MODELO_AGENTE', () => {
  it('recusa quando DATABASE_URL falta, e nomeia a variavel que faltou', () => {
    expect(() => lerAmbiente({ MODELO_AGENTE: MODELO_VALIDO })).toThrow(ErroAmbiente)
    expect(() => lerAmbiente({ MODELO_AGENTE: MODELO_VALIDO })).toThrow(/DATABASE_URL/)
  })

  it('recusa quando MODELO_AGENTE falta, e nomeia a variavel que faltou', () => {
    expect(() => lerAmbiente({ DATABASE_URL: DATABASE_URL_VALIDA })).toThrow(ErroAmbiente)
    expect(() => lerAmbiente({ DATABASE_URL: DATABASE_URL_VALIDA })).toThrow(/MODELO_AGENTE/)
  })

  it('recusa as duas de uma vez, e nomeia as duas no mesmo erro', () => {
    let capturado: unknown
    try {
      lerAmbiente({})
    } catch (erro) {
      capturado = erro
    }
    expect(capturado).toBeInstanceOf(ErroAmbiente)
    expect((capturado as ErroAmbiente).faltando).toEqual(['DATABASE_URL', 'MODELO_AGENTE'])
  })

  it('aceita quando as duas estao presentes, e devolve os valores lidos', () => {
    expect(lerAmbiente(COMPLETO)).toEqual(COMPLETO)
  })

  it('recusa DATABASE_URL em branco e DATABASE_URL que nao e endereco de Postgres', () => {
    expect(() => lerAmbiente({ ...COMPLETO, DATABASE_URL: '' })).toThrow(/DATABASE_URL/)
    expect(() => lerAmbiente({ ...COMPLETO, DATABASE_URL: 'mysql://host/banco' })).toThrow(
      /DATABASE_URL/,
    )
  })

  it('recusa MODELO_AGENTE em branco e MODELO_AGENTE com espaco', () => {
    expect(() => lerAmbiente({ ...COMPLETO, MODELO_AGENTE: '' })).toThrow(/MODELO_AGENTE/)
    expect(() => lerAmbiente({ ...COMPLETO, MODELO_AGENTE: 'modelo com espaco' })).toThrow(
      /MODELO_AGENTE/,
    )
  })

  it('le o que recebe por parametro, e nao o process.env por conta propria', () => {
    // Sem isto, o teste passaria por acidente numa maquina que tivesse as duas
    // variaveis definidas, e falharia na proxima. O relogio e o ambiente sao
    // parametro neste produto, nunca leitura escondida.
    const antes = { ...process.env }
    try {
      process.env.DATABASE_URL = DATABASE_URL_VALIDA
      process.env.MODELO_AGENTE = MODELO_VALIDO
      expect(() => lerAmbiente({})).toThrow(ErroAmbiente)
    } finally {
      process.env = antes
    }
  })
})
