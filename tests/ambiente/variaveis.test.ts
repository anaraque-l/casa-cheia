import { describe, expect, it } from 'vitest'

import { chaveDoProvedorQueFalta, ErroAmbiente, lerAmbiente } from '../../lib/ambiente'

// Bloco 0 da spec-implementacao-casa-cheia.md, §6.
// Prova: o app nao sobe mudo com variavel faltando, que e o erro mais comum de deploy.
// Nao prova: que os valores estao certos. Prova que existem e tem a forma esperada.

const DATABASE_URL_VALIDA =
  'postgresql://dono:segredo@ep-exemplo.sa-east-1.aws.neon.tech/casa_cheia?sslmode=require'
const MODELO_VALIDO = 'modelo-de-teste-0-0'
const MODELO_GEMINI = 'gemini-de-teste-0-0'
const SAL_VALIDO = 'sal-de-teste-com-tamanho-suficiente'

const COMPLETO = {
  DATABASE_URL: DATABASE_URL_VALIDA,
  MODELO_AGENTE: MODELO_VALIDO,
  SAL_LIMITE_USO: SAL_VALIDO,
}

/** O ambiente completo mais a chave que o modelo pede. */
const COM_CHAVE = { ...COMPLETO, ANTHROPIC_API_KEY: 'chave-de-teste' }

describe('o schema de ambiente recusa partida sem DATABASE_URL e sem MODELO_AGENTE', () => {
  it('recusa quando DATABASE_URL falta, e nomeia a variavel que faltou', () => {
    const sem = { ...COM_CHAVE, DATABASE_URL: undefined }
    expect(() => lerAmbiente(sem)).toThrow(ErroAmbiente)
    expect(() => lerAmbiente(sem)).toThrow(/DATABASE_URL/)
  })

  it('recusa quando MODELO_AGENTE falta, e nomeia a variavel que faltou', () => {
    const sem = { ...COM_CHAVE, MODELO_AGENTE: undefined }
    expect(() => lerAmbiente(sem)).toThrow(ErroAmbiente)
    expect(() => lerAmbiente(sem)).toThrow(/MODELO_AGENTE/)
  })

  it('recusa as tres de uma vez, e nomeia as tres no mesmo erro', () => {
    let capturado: unknown
    try {
      lerAmbiente({})
    } catch (erro) {
      capturado = erro
    }
    expect(capturado).toBeInstanceOf(ErroAmbiente)
    // A chave do provedor nao entra nesta lista: sem MODELO_AGENTE valido nao
    // se sabe que chave pedir, e um nome chutado seria pior que a ausencia.
    expect((capturado as ErroAmbiente).faltando).toEqual([
      'DATABASE_URL',
      'MODELO_AGENTE',
      'SAL_LIMITE_USO',
    ])
  })

  it('aceita quando as tres e a chave do provedor estao presentes, e devolve so as tres', () => {
    // A chave do provedor nao volta no resultado, de proposito: o valor dela
    // nao precisa circular para o app subir.
    expect(lerAmbiente(COM_CHAVE)).toEqual(COMPLETO)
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

describe('o schema de ambiente recusa partida sem o sal do limite', () => {
  // A auditoria de 07/12/2026: `lib/privacidade/guarda-escrita.ts` barra toda
  // escrita publica com `fora_do_ar` quando o sal falta, e `lib/ambiente.ts`
  // nao exigia o sal. O link ficava navegavel com todo botao mudo.
  it('recusa quando SAL_LIMITE_USO falta, e nomeia a variavel', () => {
    const sem = { ...COM_CHAVE, SAL_LIMITE_USO: undefined }
    expect(() => lerAmbiente(sem)).toThrow(ErroAmbiente)
    expect(() => lerAmbiente(sem)).toThrow(/SAL_LIMITE_USO/)
  })

  it('recusa sal em branco e sal curto demais para ser chave de HMAC', () => {
    expect(() => lerAmbiente({ ...COM_CHAVE, SAL_LIMITE_USO: '' })).toThrow(/SAL_LIMITE_USO/)
    expect(() => lerAmbiente({ ...COM_CHAVE, SAL_LIMITE_USO: 'curto' })).toThrow(/SAL_LIMITE_USO/)
  })
})

describe('o schema de ambiente exige a chave que o modelo em uso pede', () => {
  it('pede ANTHROPIC_API_KEY quando o modelo nao e Gemini', () => {
    const sem = { ...COMPLETO }
    expect(() => lerAmbiente(sem)).toThrow(/ANTHROPIC_API_KEY/)
    expect(() => lerAmbiente(sem)).toThrow(new RegExp(MODELO_VALIDO))
  })

  it('pede GEMINI_API_KEY quando o modelo e Gemini, e aceita com ela', () => {
    const sem = { ...COMPLETO, MODELO_AGENTE: MODELO_GEMINI }
    expect(() => lerAmbiente(sem)).toThrow(/GEMINI_API_KEY/)
    expect(lerAmbiente({ ...sem, GEMINI_API_KEY: 'chave-de-teste' })).toEqual(sem)
  })

  it('nao aceita a chave do outro provedor no lugar da que o modelo pede', () => {
    expect(() =>
      lerAmbiente({ ...COMPLETO, MODELO_AGENTE: MODELO_GEMINI, ANTHROPIC_API_KEY: 'x' }),
    ).toThrow(/GEMINI_API_KEY/)
  })

  it('trata chave em branco e chave de so espacos como ausente', () => {
    expect(() => lerAmbiente({ ...COMPLETO, ANTHROPIC_API_KEY: '' })).toThrow(/ANTHROPIC_API_KEY/)
    expect(() => lerAmbiente({ ...COMPLETO, ANTHROPIC_API_KEY: '   ' })).toThrow(
      /ANTHROPIC_API_KEY/,
    )
  })

  it('devolve o nome da variavel que falta, nunca o valor de nenhuma', () => {
    expect(chaveDoProvedorQueFalta({}, MODELO_GEMINI)).toBe('GEMINI_API_KEY')
    expect(chaveDoProvedorQueFalta({}, MODELO_VALIDO)).toBe('ANTHROPIC_API_KEY')
    expect(chaveDoProvedorQueFalta({ GEMINI_API_KEY: 'k' }, MODELO_GEMINI)).toBeNull()
  })
})
