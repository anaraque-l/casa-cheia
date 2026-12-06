// lib/dados/tratamento.ts
//
// O tratamento da semana, com nome. É o caminho que todo dado da casa faz,
// do banco até o texto que o dono lê, e é a resposta a "onde o dado é
// tratado?": aqui está a lista, e cada etapa diz o arquivo que a cumpre.
//
// "Interface, lógica e dados guardados" não é slogan: a lógica mora nas
// etapas 2 a 5 e 8, em código; o modelo só entra na 6, e sai pela 7.

export type EtapaDoTratamento = {
  ordem: number
  nome: string
  oQueFaz: string
  /** Arquivos que cumprem a etapa. O teste confere que existem. */
  onde: readonly string[]
}

export const TRATAMENTO_DA_SEMANA: readonly EtapaDoTratamento[] = [
  {
    ordem: 1,
    nome: 'extrair',
    oQueFaz:
      'Lê do banco só agregados da casa: contagem por dia e por turno, cartelas por faixa de selos, grupos do sorteio. Nenhuma linha por cliente.',
    onde: ['lib/db/leitura.ts', 'lib/agente/semana-da-casa.ts'],
  },
  {
    ordem: 2,
    nome: 'validar',
    oQueFaz:
      'Confere o dado contra o contrato: inteiro, não negativo, faixa de selos dentro da cartela, margem entre 0 e 1. O que não cumpre vira "ainda não sei", não cartão.',
    onde: ['lib/dados/contrato.ts'],
  },
  {
    ordem: 3,
    nome: 'calcular',
    oQueFaz:
      'O motor faz as contas e dá nome a cada número. Nenhum número chega à tela ou ao modelo fora desse dicionário.',
    onde: ['lib/motor/numeros.ts', 'lib/motor/semana.ts'],
  },
  {
    ordem: 4,
    nome: 'anonimizar',
    oQueFaz:
      'Contagem de clientes entre 1 e 4 sai como "menos de 5", sem o valor exato, para a tela e para o modelo.',
    onde: ['lib/dados/protecao.ts'],
  },
  {
    ordem: 5,
    nome: 'declarar confiança',
    oQueFaz:
      'Cada número leva o nível: medido, contado, estimado ou premissa. O modelo recebe o nível; o revisor usa o nível.',
    onde: ['lib/dados/confianca.ts'],
  },
  {
    ordem: 6,
    nome: 'decidir quem decide',
    oQueFaz:
      'Regra de código: dinheiro, evidência fraca ou "ainda não sei" mandam o cartão para o dono. O modelo pode pedir o dono, nunca dispensá-lo.',
    onde: ['lib/agente/humano.ts', 'lib/motor/semana.ts'],
  },
  {
    ordem: 7,
    nome: 'escrever',
    oQueFaz: 'O modelo escreve título e frase com marcadores no lugar dos números. Sem modelo, entra o texto reserva.',
    onde: ['lib/agente/prompt.ts', 'lib/agente/reserva.ts'],
  },
  {
    ordem: 8,
    nome: 'travar',
    oQueFaz:
      'Esquema, trava de número, fichas e revisor. O revisor barra promessa, magnitude sem medida e verbo de ganho com número que não foi medido.',
    onde: ['lib/agente/schema.ts', 'lib/agente/fichas.ts', 'lib/agente/revisor.ts', 'lib/agente/travas.ts'],
  },
  {
    ordem: 9,
    nome: 'gravar',
    oQueFaz: 'Grava o cartão com versão do motor, versão do prompt e hash da entrada, para refazer e auditar.',
    onde: ['lib/agente/gravar.ts'],
  },
]
