// lib/db/telas.ts
//
// Do banco para o formato que cada tela já recebe. As telas foram escritas
// contra fixtures (`mocks/`), e o contrato daquelas fixtures é o que esta
// camada entrega: a tela não muda, só a origem do dado.
//
// Nenhuma conta mora aqui. O que este arquivo faz é **nomear** — transformar a
// contagem lida em `NumeroNomeado` — e **descrever** o benefício em palavras de
// dono a partir da configuração gravada, para que nenhum número seja digitado
// em texto (spec §4, §9).
//
// Imports relativos e `import type` para as fixtures: o vitest não resolve o
// alias `@/`, e este módulo é testado no PGlite.

import { formatarPtBr, nomear } from '../motor/numeros'
import type { NumeroNomeado, TipoBeneficio } from '../motor/tipos'
import type { EntradaBeneficio } from '../motor/beneficio'
import type { CartelaDaCasa } from '../../mocks/cartelas'
import type { HorariosDaCasa } from '../../mocks/horarios'
import type { AcaoMedida } from '../../mocks/resultados'
import type { AjusteGravado, CartaoDaSemana, CasaDeExemplo, Destaque, AindaNaoSei } from '../../contratos/semana'
import { lerAjusteGravado } from '../../logica/ajuste-gravado'
import type { Variante } from '../agente/prompt'
import { lerHorarios } from '../motor/horarios'
import { contaDoBeneficio } from '../motor/beneficio'
import { estimarF, valorFinal } from '../motor/controle'
import { SEMANAS_MINIMAS_DE_MAPA } from '../motor/padroes'
import { protegerDistribuicao, protegerNumeros } from '../dados/protecao'
import {
  lerAcoesDaSemana,
  type AcaoLida,
  casaPorSlug,
  listarCasas,
  lerCartelaDaCasa,
  lerHorariosDaCasa,
  lerResultadosDaCasa,
  type BeneficioLido,
  type CasaLida,
  type ExecutorLeitura,
  type ResultadoLido
} from './leitura'

/**
 * A semana que as telas mostram. [INFERÊNCIA] O motor não tem relógio e o
 * seed grava tudo até a `2026-W49`, a semana da demonstração; quando houver
 * dado de semana real, isto vira parâmetro da rota.
 */
export const SEMANA_DAS_TELAS = '2026-W49'

/**
 * A mesma chave de `chaveDoTurno` em `mocks/horarios.ts`, que a tela usa para
 * achar o número de cada célula. Repetida aqui porque o módulo da fixture
 * importa por `@/` e o teste não resolveria; se uma mudar, a tela de horários
 * mostra célula vazia, e o teste de `horariosParaTela` acusa.
 */
export function chaveDoTurno(t: { diaSemana: number; periodo: string }): string {
  return `horarios_checkins_${t.diaSemana}_${t.periodo}`
}

// ---------------------------------------------------------------------------
// Entrada — a lista de casas da tela `/`
// ---------------------------------------------------------------------------

export type CasaListada = {
  slug: string
  nome: string
  /** Semanas de check-in que a casa já tem no banco até a semana das telas. */
  semanasDeUso: number
}

/** As casas do Portal e quanto tempo cada uma já tem de Comer Fora. */
export async function casasParaEntrada(
  db: ExecutorLeitura,
  semana: string = SEMANA_DAS_TELAS
): Promise<CasaListada[]> {
  const casas = await listarCasas(db)
  return Promise.all(
    casas.map(async (c) => ({
      slug: c.slug,
      nome: c.nome,
      semanasDeUso: (await lerHorariosDaCasa(db, c.id, semana)).semanas
    }))
  )
}

/** A partir de quantas semanas o tempo de casa se conta em meses. */
const SEMANAS_PARA_CONTAR_EM_MESES = 9

/** "6 semanas", "1 semana" ou "3 meses": o tempo de casa já nomeado. */
export function tempoDeCasa(semanas: number): NumeroNomeado {
  if (semanas >= SEMANAS_PARA_CONTAR_EM_MESES) {
    return nomear('casa_meses_de_uso', Math.round((semanas * 7) / 30), 'contagem', 0, 'meses de Comer Fora')
  }
  return nomear('casa_semanas_de_uso', semanas, 'semana', 0, 'semanas de Comer Fora')
}

// ---------------------------------------------------------------------------
// Cartela
// ---------------------------------------------------------------------------

/** Validade usada quando a casa não declarou uma. É a da cartela padrão das casas de exemplo. */
const VALIDADE_PADRAO_DIAS = 60

export async function cartelaParaTela(
  db: ExecutorLeitura,
  casa: CasaLida,
  semana: string = SEMANA_DAS_TELAS
): Promise<CartelaDaCasa | null> {
  const c = await lerCartelaDaCasa(db, casa.id, semana)
  if (!c) return null
  return {
    // Faixa com menos de 5 clientes sai como "menos de 5" (lib/dados/protecao.ts).
    distribuicao: protegerDistribuicao(c.distribuicao),
    totalSelos: c.totalSelos,
    recompensa: c.recompensa ?? 'o prêmio da cartela',
    venceEmDias: c.validadeDias ?? VALIDADE_PADRAO_DIAS
  }
}

// ---------------------------------------------------------------------------
// Horários
// ---------------------------------------------------------------------------

export async function horariosParaTela(
  db: ExecutorLeitura,
  casa: CasaLida,
  semana: string = SEMANA_DAS_TELAS
): Promise<HorariosDaCasa | null> {
  const h = await lerHorariosDaCasa(db, casa.id, semana)
  if (h.semanas === 0 || h.mapa.length === 0) return null

  const numeros: Record<string, NumeroNomeado> = {}
  for (const turno of h.mapa) {
    const chave = chaveDoTurno(turno)
    numeros[chave] = nomear(chave, turno.checkins / h.semanas, 'contagem', 0, 'check-ins por semana neste turno')
  }
  numeros['horarios_semanas_no_mapa'] = nomear(
    'horarios_semanas_no_mapa',
    h.semanas,
    'semana',
    0,
    'semanas de check-ins que o mapa já acumulou'
  )
  return { mapa: h.mapa, semanas: h.semanas, numeros }
}

// ---------------------------------------------------------------------------
// Resultados
// ---------------------------------------------------------------------------

const NOME_DO_DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** "terça e quarta", "segunda, terça e quarta", "todos os dias". */
export function descreverDias(dias: readonly number[]): string {
  if (dias.length === 7) return 'todos os dias'
  const nomes = [...dias].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => NOME_DO_DIA[d])
  if (nomes.length === 1) return nomes[0]
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`
}

const NO_PERIODO: Record<BeneficioLido['periodo'], string> = {
  almoco: ' no almoço',
  jantar: ' no jantar',
  dia_todo: ''
}

const NOME_DO_TIPO: Record<TipoBeneficio, string> = {
  cupom: 'Cupom',
  cashback: 'Cashback',
  cartela: 'Cartela',
  item_gratis: 'Item grátis',
  cortesia: 'Cortesia',
  leve2pague1: 'Leve 2, pague 1'
}

/**
 * O título e o "era o quê" do benefício, a partir da configuração gravada. O
 * percentual do cashback entra formatado pelo motor, nunca digitado.
 */
export function descreverBeneficio(b: BeneficioLido): { titulo: string; oQueEra: string } {
  const quando = b.diasSemana.length === 7 ? '' : ` de ${descreverDias(b.diasSemana)}`
  const periodo = NO_PERIODO[b.periodo]
  if (b.tipo === 'cashback' && b.valor !== null) {
    const pct = `${formatarPtBr(b.valor, 0)}%`
    return {
      titulo: `Cashback de ${pct} na volta`,
      oQueEra: `cashback de ${pct} para quem voltasse${quando}${periodo}`
    }
  }
  const comMinimo = b.minimoPedido !== null ? ' com pedido mínimo' : ''
  return {
    titulo: `${NOME_DO_TIPO[b.tipo]}${quando}${periodo}`,
    oQueEra: `${NOME_DO_TIPO[b.tipo].toLowerCase()}${comMinimo}${quando ? `, só${quando.replace(/^ de/, '')}` : ''}${periodo}`
  }
}

/** Cenário do controle deslizante na abertura da tela, antes do dono mexer. */
const CENARIO_F_INICIAL = 0.5

/**
 * A entrada de `contaDoBeneficio` para uma ação medida: a configuração do
 * benefício mais o ticket e a margem da casa. Sem ticket ou sem margem a conta
 * não fecha, e a ação fica fora da tela em vez de aparecer com custo suposto.
 */
export function entradaDoBeneficio(b: BeneficioLido, casa: CasaLida): EntradaBeneficio | null {
  if (casa.ticketMedio === null || casa.ticketUnidade === null || casa.margem === null) return null
  if (b.valor === null && (b.tipo === 'cupom' || b.tipo === 'cashback')) return null
  return {
    tipo: b.tipo,
    valor: b.valor ?? 0,
    minimoPedido: b.minimoPedido,
    ticket: { valor: casa.ticketMedio, unidade: casa.ticketUnidade },
    margem: casa.margem,
    tetoSemana: b.tetoResgatesSemana,
    cenarioF: CENARIO_F_INICIAL,
    custoItem: b.custoUnitario
  }
}

/**
 * Todo controle gravado aqui é sorteio de clientes feito dentro do Comer
 * Fora: os dois grupos saem da mesma lista de elegíveis. É o degrau forte da
 * §7.3. [INFERÊNCIA] Quando entrar o sorteio de turnos (Apêndice A), a forma
 * do sorteio precisa ir para o banco e esta constante sai.
 */
const COMO_SORTEOU =
  'O Comer Fora sorteou quem recebia o benefício entre os elegíveis. Os dois grupos saíram da mesma lista, nas mesmas semanas.'

export function acaoMedidaParaTela(r: ResultadoLido, casa: CasaLida): AcaoMedida | null {
  if (!r.beneficio) return null
  const beneficio = entradaDoBeneficio(r.beneficio, casa)
  if (!beneficio) return null
  const { titulo, oQueEra } = descreverBeneficio(r.beneficio)
  return {
    id: r.acao.id,
    titulo,
    oQueEra,
    forca: 'forte',
    comoSorteou: COMO_SORTEOU,
    controle: r.controle,
    beneficio
  }
}

export async function resultadosParaTela(db: ExecutorLeitura, casa: CasaLida): Promise<AcaoMedida[]> {
  const lidos = await lerResultadosDaCasa(db, casa.id)
  return lidos.map((r) => acaoMedidaParaTela(r, casa)).filter((a): a is AcaoMedida => a !== null)
}


// ---------------------------------------------------------------------------
// Semana — tela /casa/[id] e "Entender esta ação"
// ---------------------------------------------------------------------------

/** O que a semana da casa tem de dado. O texto de apresentação da casa (nome curto, resumo) não mora no banco. */
export type SemanaDaTela = Pick<CasaDeExemplo, 'diagnostico' | 'cartoes' | 'destaques' | 'aindaNaoSei' | 'numeros'>

const VARIANTES: readonly Variante[] = ['perto_do_premio', 'troca', 'horario_vazio', 'salao', 'retorno']

const ETIQUETA: Readonly<Record<Variante, string>> = {
  perto_do_premio: 'Cartela',
  troca: 'Cartela',
  horario_vazio: 'Horário vazio',
  salao: 'Salão',
  retorno: 'Retorno'
}

/**
 * Por que a ação apareceu, em palavras do dono. A regra que o back grava é
 * escrita para quem audita o cálculo; esta é a que a casa lê. Sem dígito: o
 * número, quando há, vem do dicionário.
 */
export const MOTIVO_PARA_O_DONO: Readonly<Record<Variante, string>> = {
  perto_do_premio:
    'Há clientes da sua casa a uma visita de fechar a cartela, e o selo deles pode vencer antes da volta.',
  troca: 'Sua cartela começa sem selo de presente, e quem começa do zero desiste mais cedo.',
  horario_vazio: 'Alguns horários da sua casa ficaram bem abaixo do movimento normal nas últimas semanas.',
  salao: 'Sua casa ainda não marcou que usa o display do kit nas mesas.',
  retorno:
    'O benefício ligado ficou abaixo do ponto em que se paga por semanas seguidas. O Casa Cheia nunca sugere desligar um benefício sem pôr outro no lugar.'
}

/**
 * Para onde o "Ajustar" leva, por variante. O lembrete a quem está perto do
 * prêmio é uma mensagem: não muda a cartela, e por isso não tem editor. Só a
 * troca da cartela abre a tela da cartela.
 */
const DESTINO_DO_AJUSTE: Readonly<Record<Variante, 'cartela' | 'beneficio' | null>> = {
  perto_do_premio: null,
  troca: 'cartela',
  horario_vazio: 'beneficio',
  salao: null,
  retorno: 'beneficio'
}

/** O ticket e a margem com que o editor abre quando a casa não informou os dela. */
const TICKET_DO_EDITOR = 70
const MARGEM_DO_EDITOR_PCT = 30

/**
 * O pior caso do benefício que o dono ajustou, pela mesma conta e com os
 * mesmos ticket e margem que o editor usou. Assim o cartão e o editor dizem
 * o mesmo número. Nulo quando a conta não fecha.
 */
function piorCasoDoAjuste(ajuste: AjusteGravado, inicio: InicioDoEditor | null): string | null {
  if (ajuste.editor !== 'beneficio') return null
  try {
    const conta = contaDoBeneficio({
      tipo: ajuste.tipo,
      valor: ajuste.valor,
      minimoPedido: ajuste.minimoPedido,
      ticket: { valor: inicio?.ticket ?? TICKET_DO_EDITOR, unidade: 'pessoa' },
      margem: (inicio?.margemPct ?? MARGEM_DO_EDITOR_PCT) / 100,
      tetoSemana: ajuste.tetoResgatesSemana,
      cenarioF: CENARIO_F_INICIAL,
      custoItem: ajuste.valor
    })
    return conta.numeros['beneficio_pior_caso']?.formatado ?? null
  } catch {
    return null
  }
}

function varianteDe(a: AcaoLida): Variante {
  if (a.variante && (VARIANTES as readonly string[]).includes(a.variante)) return a.variante as Variante
  // Ação gravada antes da variante existir: a frente basta, menos na cartela,
  // que sem variante cai no texto do prêmio (o mesmo que o contrato do back faz).
  return a.frente === 'cartela' ? 'perto_do_premio' : a.frente
}

/**
 * O diagnóstico é texto do agente, e o texto reserva fala da conta "do motor"
 * e de "frentes". A frase que explica de onde vêm os números já está na linha
 * da IA da tela, então sai; "frente" vira "ação", que é a palavra da tela.
 */
export function diagnosticoParaODono(texto: string): string {
  const frases = texto.match(/[^.!?]+[.!?]+/g) ?? [texto]
  return frases
    .filter((f) => !/\bmotor\b|\bspec\b|\bF-[A-Z]+-\d{2}\b/i.test(f))
    // A contagem de ações já está no título da tela; a chamada da semana diz o que fazer.
    .filter((f) => !/para você olhar/.test(f))
    .map((f) => f.replace(/\bfrentes\b/g, 'ações').replace(/\bfrente\b/g, 'ação'))
    .join('')
    .trim()
}

export function cartaoParaTela(a: AcaoLida, inicio: InicioDoEditor | null = null): CartaoDaSemana {
  const variante = varianteDe(a)
  const ajuste = a.decisao === 'ajustada' ? lerAjusteGravado(a.ajusteDoDono) : null
  const numeros = a.numeros as Record<string, NumeroNomeado>
  return {
    ordem: a.ordem as CartaoDaSemana['ordem'],
    frente: a.frente,
    etiqueta: ETIQUETA[variante],
    variante,
    autonomia: a.autonomia,
    tituloDoCartao: a.titulo ?? ETIQUETA[variante],
    fraseAbertura: a.fraseAbertura,
    regraDoMotor: MOTIVO_PARA_O_DONO[variante],
    fichasCitadas: a.fichasCitadas,
    numerosCitados: a.numerosCitados,
    // O pior caso é o de um benefício novo. No retorno, o número é do
    // benefício que já está ligado, e o cartão não propõe gastar.
    chavePiorCaso: a.frente !== 'retorno' && 'beneficio_pior_caso' in numeros ? 'beneficio_pior_caso' : null,
    destinoDoAjuste: DESTINO_DO_AJUSTE[variante],
    decisao: a.decisao,
    ajusteGravado: ajuste,
    piorCasoDoAjuste: ajuste ? piorCasoDoAjuste(ajuste, inicio) : null
  }
}

/**
 * A primeira frase da semana: o que fazer agora, com o prêmio que o cliente
 * ganha e quem fala dele na mesa. Montada dos números da casa, como o resto
 * desta camada: nenhum número é digitado aqui, só o `formatado` do motor.
 */
export function chamadaDaSemana(numeros: Record<string, NumeroNomeado>, recompensa: string | null): string {
  const premio = recompensa ? `ganhar ${artigo(recompensa)}` : 'fechar a cartela'
  const partes: string[] = []
  const resultado = numeros['resultado_valor_final']
  if (resultado && resultado.valor < 0) {
    partes.push(
      'O benefício ligado está custando mais do que traz. A sugestão é trocá-lo por trazer de volta quem já veio.'
    )
  } else if (resultado && resultado.valor > 0) {
    partes.push(`O benefício ligado já deixou ${resultado.formatado} a mais na casa. Vale manter.`)
  }
  const perto = numeros['cartela_a_um_do_premio']
  const vazios = numeros['horarios_vazios_contagem']
  if (perto && perto.valor > 0) {
    partes.push(
      `${perto.protegido ? 'Menos de 5' : perto.formatado} clientes estão a uma visita de ${premio}. Peça ao garçom para lembrar da cartela na hora da conta: é essa visita que fecha o prêmio.`
    )
  } else if (vazios && vazios.valor > 0) {
    partes.push(
      `${vazios.formatado} horários da semana estão vazios. Peça ao garçom para contar do benefício a quem pedir a conta: é o convite para voltar nesses dias.`
    )
  } else {
    partes.push(
      `Peça ao garçom para oferecer a cartela em toda mesa, contando que dá para ${premio}: cada cliente que começa agora é quem volta nas próximas semanas.`
    )
  }
  return partes.join(' ')
}

function artigo(recompensa: string): string {
  const r = recompensa.trim()
  if (/^(um|uma|o|a|os|as)\s/i.test(r)) return r
  const primeira = r.split(/\s+/)[0]
  return /a$|ão$|dade$|gem$/i.test(primeira) ? `uma ${r}` : `um ${r}`
}

/**
 * Os poucos números que abrem a semana, na ordem em que pesam para o dono.
 * Contagem zerada não entra: "0 clientes perto do prêmio" não diz nada.
 */
const CANDIDATOS_A_DESTAQUE: readonly (Omit<Destaque, 'alerta' | 'leitura'> & {
  leitura: string | ((n: NumeroNomeado) => string)
  alerta: (n: NumeroNomeado) => boolean
})[] = [
  {
    chave: 'resultado_valor_final',
    leitura: (n) =>
      n.valor < 0
        ? 'Este benefício ainda não se pagou: comparando quem recebeu com quem não recebeu, ele custou mais do que trouxe. Não precisa ficar sem nada no lugar: a sugestão é trocar por trazer de volta quem já veio.'
        : 'O que o benefício ligado já deixou a mais na casa, comparando quem recebeu com quem não recebeu.',
    alerta: (n) => n.valor < 0
  },
  {
    chave: 'controle_visitas_a_mais',
    leitura: 'Visitas que não teriam acontecido sem o benefício, medidas contra quem não recebeu.',
    alerta: () => false
  },
  {
    chave: 'horarios_vazios_contagem',
    leitura: 'Horários da semana bem abaixo do movimento normal da casa.',
    alerta: () => true
  },
  {
    chave: 'cartela_a_um_do_premio',
    leitura: 'Clientes que fecham a cartela com mais uma visita.',
    alerta: () => false
  },
  {
    chave: 'cartela_vencendo_7_dias',
    leitura: 'Selos que vencem nos próximos 7 dias. Uma mensagem pelo app do Comer Fora lembra antes de o cliente perder.',
    alerta: () => false
  },
  {
    chave: 'cartela_uma_visita',
    leitura: 'Vieram uma vez só. Uma mensagem de boas-vindas pelo app do Comer Fora puxa a segunda visita.',
    alerta: () => false
  },
  {
    chave: 'cartela_ativos',
    leitura: 'Gente que já conhece a casa e pode voltar.',
    alerta: () => false
  },
  {
    chave: 'casa_semanas_de_uso',
    leitura: 'Ainda é cedo para ler cartela e horários. Dá para começar pelo que não depende de histórico.',
    alerta: () => false
  },
  {
    chave: 'casa_meses_de_uso',
    leitura: 'Tempo suficiente para medir o que o benefício trouxe de verdade.',
    alerta: () => false
  }
]

const MAXIMO_DE_DESTAQUES = 6

export function destaquesDaSemana(numeros: Record<string, NumeroNomeado>): Destaque[] {
  const saida: Destaque[] = []
  for (const c of CANDIDATOS_A_DESTAQUE) {
    const n = numeros[c.chave]
    if (!n || n.valor === 0) continue
    // "Ainda é cedo" só vale enquanto o mapa de horários ainda não decide.
    if (c.chave === 'casa_semanas_de_uso' && !(numeros['horarios_semanas_faltantes']?.valor > 0)) continue
    const leitura = typeof c.leitura === 'function' ? c.leitura(n) : c.leitura
    saida.push({ chave: c.chave, leitura, alerta: c.alerta(n) })
    if (saida.length === MAXIMO_DE_DESTAQUES) break
  }
  return saida
}

export async function semanaParaTela(
  db: ExecutorLeitura,
  casa: CasaLida,
  semana: string = SEMANA_DAS_TELAS
): Promise<SemanaDaTela> {
  const acoes = await lerAcoesDaSemana(db, casa.id, semana)
  const horarios = await lerHorariosDaCasa(db, casa.id, semana)
  const cartela = await lerCartelaDaCasa(db, casa.id, semana)

  const numeros: Record<string, NumeroNomeado> = {}
  for (const a of acoes) {
    for (const [chave, n] of Object.entries(a.numeros as Record<string, NumeroNomeado>)) {
      if (!(chave in numeros)) numeros[chave] = n
    }
  }
  const tempo = tempoDeCasa(horarios.semanas)
  numeros[tempo.nome] = tempo

  // O resultado medido entra na semana mesmo quando nenhuma ação desta semana
  // fala dele: a casa em que o benefício dá certo também precisa ver isso.
  if (!numeros['resultado_valor_final']) {
    const [medida] = await resultadosParaTela(db, casa)
    if (medida) {
      const conta = contaDoBeneficio(medida.beneficio)
      const est = estimarF(medida.controle)
      const final = valorFinal(
        est.visitasAMais,
        conta.numeros['beneficio_ganho_por_visita'].valor,
        medida.controle.resgates,
        conta.numeros['beneficio_custo_por_resgate'].valor
      )
      // Só o resultado que já se pagou sobe para a semana; a perda medida
      // aparece como alerta só quando a própria ação da semana a traz.
      if ((final.numeros['resultado_valor_final']?.valor ?? 0) > 0) {
        Object.assign(numeros, est.numeros, final.numeros)
      }
    }
  }

  // CRM 1:1: quem pode receber uma mensagem individual esta semana. Só entra
  // contagem que a distribuição de selos já guarda; nada por cliente.
  if (cartela) {
    numeros['cartela_vencendo_7_dias'] = nomear(
      'cartela_vencendo_7_dias', cartela.vencendoEm7Dias, 'contagem', 0, 'clientes com selo vencendo em 7 dias'
    )
    const umaVisita = cartela.distribuicao.find((d) => d.selos === 1)?.clientes ?? 0
    numeros['cartela_uma_visita'] = nomear(
      'cartela_uma_visita', umaVisita, 'contagem', 0, 'clientes que vieram uma vez só'
    )
  }

  // A leitura de horários só decide com semanas bastantes; antes disso a tela
  // diz quantas faltam, com o número do motor.
  const faltantes =
    horarios.semanas > 0 && horarios.mapa.length > 0
      ? lerHorarios(horarios.mapa, horarios.semanas).numeros['horarios_semanas_faltantes']
      : nomear('horarios_semanas_faltantes', SEMANAS_MINIMAS_DE_MAPA, 'semana', 0, 'semanas de check-ins que ainda faltam para ler o mapa')
  const aindaNaoSei: AindaNaoSei[] = []
  if (faltantes.valor > 0) {
    numeros[faltantes.nome] = faltantes
    aindaNaoSei.push({
      oQueFalta:
        'Onde as cartelas param e quais turnos estão vazios. A primeira leitura de horários precisa de mais semanas de check-in.',
      chaveSemanasFaltantes: faltantes.nome
    })
  }

  // Etapa "anonimizar": tudo o que sai daqui para a tela já vai protegido.
  const protegidos = protegerNumeros(numeros)
  const destaques = destaquesDaSemana(protegidos)
  // O resumo da semana é a chamada para ação, escrita aqui. O diagnóstico do
  // modelo só entra quando não há chamada: solto, ele repetia número dos
  // cartões e falava de mediana com o dono.
  const chamada = chamadaDaSemana(protegidos, cartela?.recompensa ?? null)
  return {
    diagnostico: chamada || diagnosticoParaODono(acoes[0]?.diagnostico ?? ''),
    cartoes: acoes.map((a) => cartaoParaTela(a, inicioDoEditor(casa))),
    destaques,
    aindaNaoSei,
    numeros: protegidos
  }
}


// ---------------------------------------------------------------------------
// Benefício — os valores com que o editor abre
// ---------------------------------------------------------------------------

/** O ticket e a margem que a casa já informou, para o editor não abrir com número inventado. */
export type InicioDoEditor = { ticket: number; margemPct: number }

/**
 * O editor pede ticket por pessoa e margem em porcentagem. Casa sem ticket,
 * sem margem ou com ticket por comanda abre com os valores do editor, e o
 * dono preenche: converter comanda em pessoa aqui seria supor quantos sentam.
 */
export function inicioDoEditor(casa: CasaLida): InicioDoEditor | null {
  if (casa.ticketMedio === null || casa.margem === null || casa.ticketUnidade !== 'pessoa') return null
  return { ticket: casa.ticketMedio, margemPct: Math.round(casa.margem * 100) }
}

export { casaPorSlug }
