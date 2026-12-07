// lib/agente/oportunidade.ts
//
// O contrato das seis perguntas de cada ação, para a página "saiba mais":
//
//   1. O que vimos          → título e frase do cartão (já passaram nas travas)
//   2. Quais dados sustentam → os números do motor, com o degrau de cada um
//   3. Por que importa       → texto fixo por variante, deste arquivo
//   4. Qual ação             → texto fixo por variante e a autonomia do motor
//   5. Que impacto esperar   → o degrau da evidência e os números do impacto
//   6. Como medir            → métrica, método e quando, fixos por variante
//
// Função pura sobre o que a ação já guardou no banco. O modelo não escreve
// nenhum campo daqui além do título e da frase, que já passaram na trava de
// números, no validador de fichas e no revisor. Texto fixo sem dígito: os
// números entram pelo `formatado` do motor, nunca escritos à mão.

import type { NumeroNomeado } from '../motor/tipos'
import type { Autonomia, Frente } from '../motor/semana'
import { FICHAS, type Ficha } from './fichas'
import type { Variante } from './prompt'
import { REGRA_DO_MOTOR } from './regras'

/**
 * A escada de evidência da §7.3, do mais forte ao mais fraco.
 * - `medido`: o grupo de controle deu o intervalo de `f`.
 * - `estimado`: a conta do benefício, com teto e pior caso.
 * - `ponto_de_partida`: só a ficha externa; nada da casa ainda.
 * - `sem_estimativa`: a ação não tem impacto em número, e a tela diz isso.
 */
export type DegrauDaEvidencia = 'medido' | 'estimado' | 'ponto_de_partida' | 'sem_estimativa'

export const ROTULO_DO_DEGRAU: Readonly<Record<DegrauDaEvidencia, string>> = {
  medido: 'Medido na sua casa, contra o grupo que não recebeu',
  estimado: 'Estimado pela conta do benefício, com o pior caso ao lado',
  ponto_de_partida: 'Ponto de partida: estudo ou regra externa, ainda sem medida da sua casa',
  sem_estimativa: 'Sem estimativa em número: a ação não custa dinheiro e a medida vem depois',
}

export type AcaoParaOportunidade = {
  frente: Frente
  /** `null` nas ações gravadas antes da migration 0003: cai no texto da frente. */
  variante: Variante | null
  autonomia: Autonomia
  titulo: string | null
  fraseAbertura: string
  fichasCitadas: readonly string[]
  numerosCitados: readonly string[]
  numeros: Readonly<Record<string, NumeroNomeado>>
}

export type DadoDaOportunidade = { nome: string; rotulo: string; formatado: string; citado: boolean }

export type FichaDaOportunidade = Pick<Ficha, 'id' | 'tipo' | 'afirmacao' | 'fonte' | 'limite'>

export type Oportunidade = {
  oQueVimos: { titulo: string | null; frase: string }
  dados: DadoDaOportunidade[]
  comoConcluimos: { regraDoMotor: string; fichas: FichaDaOportunidade[] }
  porQueImporta: string
  acao: { texto: string; quemDecide: string }
  impacto: { degrau: DegrauDaEvidencia; rotulo: string; numeros: DadoDaOportunidade[] }
  comoMedir: { metrica: string; metodo: string; quando: string }
}

type TextoFixo = {
  porQueImporta: string
  acao: string
  comoMedir: Oportunidade['comoMedir']
}

/** Os textos fixos. `null` como chave é o caso das ações antigas, sem variante. */
const TEXTO: Readonly<Record<Variante, TextoFixo>> = {
  perto_do_premio: {
    porQueImporta:
      'Cliente perto do prêmio volta mais rápido para fechar a cartela, e quem resgata tende a começar outra. ' +
      'Lembrar essas pessoas agora custa pouco e usa um benefício que a casa já paga.',
    acao: 'Mandar pelo app do Comer Fora um lembrete para quem está a um selo do prêmio ou com selo perto de vencer.',
    comoMedir: {
      metrica: 'Visitas de quem recebeu o lembrete, contra quem não recebeu',
      metodo: 'Grupo de controle sorteado entre os clientes elegíveis, comparado semana a semana',
      quando: 'A leitura aparece em Resultados assim que o grupo de controle tiver gente suficiente',
    },
  },
  troca: {
    porQueImporta:
      'Uma cartela que começa com um selo dado na primeira visita parece mais perto do fim, ' +
      'e isso tende a trazer o cliente de volta mais cedo. Quem já tem selos segue na cartela de hoje.',
    acao: 'Decidir se a cartela passa a dar um selo de boas-vindas. A tela de cartela mostra o antes e o depois.',
    comoMedir: {
      metrica: 'Clientes que voltam para a segunda visita, antes e depois da troca',
      metodo: 'Comparação com o grupo de controle, quando houver; sem ele, a tela diz que é antes e depois',
      quando: 'Depois de algumas semanas com a cartela nova',
    },
  },
  horario_vazio: {
    porQueImporta:
      'Um horário vazio tem mesa e equipe paradas. Um cupom só nesse horário traz gente sem dar desconto ' +
      'para quem viria de qualquer jeito nos horários cheios.',
    acao: 'Ligar um cupom do Comer Fora só no horário vazio, com teto de resgates na semana.',
    comoMedir: {
      metrica: 'Check-ins no horário com cupom, contra o mesmo horário sem cupom',
      metodo: 'Grupo de controle e a conta de equilíbrio do benefício',
      quando: 'A cada semana, em Resultados; o teto limita o custo enquanto a medida não fecha',
    },
  },
  salao: {
    porQueImporta:
      'O Comer Fora só ajuda se o cliente sabe que ele existe na hora em que está na mesa. ' +
      'O display do kit é a forma mais barata de contar isso.',
    acao: 'Colocar o display do kit oficial na mesa e pedir à equipe que mencione o Comer Fora.',
    comoMedir: {
      metrica: 'Primeiras visitas por check-in nos turnos com display, contra os turnos sem',
      metodo: 'Sorteio de turnos em pares, no módulo opcional "medir o display"',
      quando: 'Depois de alguns pares de turnos sorteados',
    },
  },
  retorno: {
    porQueImporta:
      'Um benefício abaixo do ponto de equilíbrio por semanas seguidas custa mais do que traz. ' +
      'Parar sem pôr nada no lugar deixaria o cliente sem motivo para voltar.',
    acao: 'Comparar o benefício que parou com outro que o substitua, e decidir qual fica.',
    comoMedir: {
      metrica: 'Valor final em reais: visitas a mais vezes o ganho, menos o custo dos resgates',
      metodo: 'Grupo de controle, com o intervalo de quanto o benefício trouxe',
      quando: 'Já medido para o benefício que parou; o novo começa a medir na semana em que entrar',
    },
  },
}

/** Sem variante gravada (ação antiga), a frente decide o texto. */
const VARIANTE_DA_FRENTE: Readonly<Record<Frente, Variante>> = {
  cartela: 'perto_do_premio',
  horario_vazio: 'horario_vazio',
  salao: 'salao',
  retorno: 'retorno',
}

const QUEM_DECIDE: Readonly<Record<Autonomia, string>> = {
  dono_decide: 'Você decide: a ação gasta dinheiro da casa, e nada sai sem o seu clique.',
  ia_sozinha: 'Ação sem custo para a casa: o texto é da IA e você revisa antes de usar.',
}

/** Os números que formam o impacto, por degrau. A ordem é a da tela. */
const IMPACTO_MEDIDO = ['controle_visitas_a_mais', 'controle_f_baixo', 'controle_f_alto', 'resultado_valor_final']
const IMPACTO_ESTIMADO = [
  'beneficio_pior_caso',
  'beneficio_custo_maximo_semana',
  'beneficio_equilibrio_f',
  'beneficio_equilibrio_em_10',
  'beneficio_ganho_por_visita',
  'beneficio_custo_por_resgate',
]

function dado(n: NumeroNomeado, citados: ReadonlySet<string>): DadoDaOportunidade {
  return { nome: n.nome, rotulo: n.rotulo, formatado: n.formatado, citado: citados.has(n.nome) }
}

function degrauDe(numeros: Readonly<Record<string, NumeroNomeado>>, fichas: FichaDaOportunidade[]): DegrauDaEvidencia {
  if ('controle_f_baixo' in numeros && 'controle_f_alto' in numeros) return 'medido'
  if ('beneficio_pior_caso' in numeros && 'beneficio_custo_maximo_semana' in numeros) return 'estimado'
  if (fichas.some((f) => f.tipo === 'estudo' || f.tipo === 'regra' || f.tipo === 'criterio')) return 'ponto_de_partida'
  return 'sem_estimativa'
}

/**
 * Monta as seis respostas de uma ação. Ficha citada que não está no acervo
 * (apagada depois da gravação) sai da lista, e não vira texto inventado.
 */
export function oportunidadeDaAcao(a: AcaoParaOportunidade): Oportunidade {
  const variante = a.variante ?? VARIANTE_DA_FRENTE[a.frente]
  const texto = TEXTO[variante]
  const citados = new Set(a.numerosCitados)

  const todos = Object.values(a.numeros)
  // Os citados primeiro: são os que a frase usou, e quem lê procura por eles.
  const dados = [...todos.filter((n) => citados.has(n.nome)), ...todos.filter((n) => !citados.has(n.nome))].map(
    (n) => dado(n, citados)
  )

  const fichas: FichaDaOportunidade[] = a.fichasCitadas
    .map((id) => FICHAS.find((f) => f.id === id))
    .filter((f): f is Ficha => Boolean(f))
    .map(({ id, tipo, afirmacao, fonte, limite }) => ({ id, tipo, afirmacao, fonte, limite }))

  const degrau = degrauDe(a.numeros, fichas)
  const nomesDoImpacto = degrau === 'medido' ? IMPACTO_MEDIDO : degrau === 'estimado' ? IMPACTO_ESTIMADO : []
  const impacto = nomesDoImpacto.filter((nome) => nome in a.numeros).map((nome) => dado(a.numeros[nome], citados))

  return {
    oQueVimos: { titulo: a.titulo, frase: a.fraseAbertura },
    dados,
    comoConcluimos: { regraDoMotor: REGRA_DO_MOTOR[a.frente], fichas },
    porQueImporta: texto.porQueImporta,
    acao: { texto: texto.acao, quemDecide: QUEM_DECIDE[a.autonomia] },
    impacto: { degrau, rotulo: ROTULO_DO_DEGRAU[degrau], numeros: impacto },
    comoMedir: texto.comoMedir,
  }
}
