// O adaptador entre o cartão da semana e o contrato das seis perguntas.
//
// O que ele tem que garantir: o cartão leva para o contrato só os números
// dele (citados e pior caso), e não o dicionário da casa inteira, porque o
// degrau da evidência sai dos números que chegam.

import { describe, expect, it } from 'vitest'
import { acaoDoCartao, cartaoPorOrdem, ErroDeCartao } from '../../logica/oportunidade-do-cartao'
import { oportunidadeDaAcao } from '../../lib/agente/oportunidade'
import { nomear } from '../../lib/motor/numeros'
import type { CartaoDaSemana, CasaDeExemplo } from '../../contratos/semana'
import type { NumeroNomeado } from '../../lib/motor/tipos'

const numerosDaCasa: Record<string, NumeroNomeado> = Object.fromEntries(
  [
    nomear('horarios_checkins_terca_jantar', 6, 'contagem', 0, 'check-ins na terça, no jantar'),
    nomear('beneficio_pior_caso', -450, 'BRL', 2, 'pior caso da semana, no teto'),
    nomear('beneficio_melhor_caso', 180, 'BRL', 2, 'melhor caso da semana, no teto'),
    nomear('controle_f_baixo', 1, 'pp', 0, 'piso do intervalo'),
    nomear('controle_f_alto', 9, 'pp', 0, 'teto do intervalo'),
  ].map((n) => [n.nome, n]),
)

const horario: CartaoDaSemana = {
  ordem: 2,
  frente: 'horario_vazio',
  etiqueta: 'Horário vazio',
  variante: 'horario_vazio',
  autonomia: 'dono_decide',
  tituloDoCartao: 'Terça no jantar é o seu turno mais fraco',
  fraseAbertura: 'Cupom só nesse turno.',
  regraDoMotor: 'Regra do horário vazio.',
  fichasCitadas: ['F-HOR-01'],
  numerosCitados: ['horarios_checkins_terca_jantar'],
  chavePiorCaso: 'beneficio_pior_caso',
  destinoDoAjuste: 'beneficio',
}

const salao: CartaoDaSemana = {
  ...horario,
  ordem: 3,
  frente: 'salao',
  etiqueta: 'Salão',
  variante: 'salao',
  autonomia: 'ia_sozinha',
  fichasCitadas: ['F-SALAO-01'],
  numerosCitados: [],
  chavePiorCaso: null,
  destinoDoAjuste: null,
}

describe('acaoDoCartao', () => {
  it('leva os números citados e o pior caso, e nada mais da casa', () => {
    const acao = acaoDoCartao(horario, numerosDaCasa)
    expect(Object.keys(acao.numeros)).toEqual(['horarios_checkins_terca_jantar', 'beneficio_pior_caso'])
  })

  it('não deixa o cartão herdar o controle de outra ação e virar "medido"', () => {
    expect(oportunidadeDaAcao(acaoDoCartao(salao, numerosDaCasa)).impacto.degrau).not.toBe('medido')
    expect(Object.keys(acaoDoCartao(salao, numerosDaCasa).numeros)).toEqual([])
  })

  it('copia frente, variante, autonomia, título, frase e fichas do cartão', () => {
    const acao = acaoDoCartao(horario, numerosDaCasa)
    expect(acao).toMatchObject({
      frente: 'horario_vazio',
      variante: 'horario_vazio',
      autonomia: 'dono_decide',
      titulo: horario.tituloDoCartao,
      fraseAbertura: horario.fraseAbertura,
      fichasCitadas: ['F-HOR-01'],
      numerosCitados: ['horarios_checkins_terca_jantar'],
    })
  })

  it('sem variante no cartão, passa null e o contrato cai no texto da frente', () => {
    const { variante: _, ...semVariante } = horario
    expect(acaoDoCartao(semVariante, numerosDaCasa).variante).toBeNull()
  })

  it('a troca de cartela recebe o texto da troca, e não o do lembrete', () => {
    const troca: CartaoDaSemana = { ...salao, frente: 'cartela', variante: 'troca', fichasCitadas: [] }
    expect(oportunidadeDaAcao(acaoDoCartao(troca, numerosDaCasa)).acao.texto).toContain('boas-vindas')
  })

  it('número citado que a casa não tem lança, para quebrar o build', () => {
    const quebrado = { ...horario, numerosCitados: ['nao_existe'] }
    expect(() => acaoDoCartao(quebrado, numerosDaCasa)).toThrow(ErroDeCartao)
  })
})

describe('cartaoPorOrdem', () => {
  const casa = { cartoes: [horario, salao] } as unknown as CasaDeExemplo

  it('acha o cartão pela ordem que chega como texto na URL', () => {
    expect(cartaoPorOrdem(casa, '3')).toBe(salao)
  })

  it('ordem que não existe devolve undefined', () => {
    expect(cartaoPorOrdem(casa, '1')).toBeUndefined()
    expect(cartaoPorOrdem(casa, 'x')).toBeUndefined()
  })
})
