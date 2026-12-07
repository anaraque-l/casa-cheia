// lib/db/schema.ts
//
// Fonte da verdade: docs/engenharia/spec-implementacao-casa-cheia.md §2.2 e §2.3.
// Cinco tabelas de domínio + uma operacional. A §9 do escopo, que listava dez
// tabelas, foi superada em 05/12/2026 e não vale aqui.
//
// O que este arquivo acrescenta à §2.2 da spec, e por quê, está registrado em
// docs/historico/proposta-anterior/BACKEND_DESIGN_REVIEW.md §1.3 (lacunas F1..F5) e §8 (riscos C1..C8, R1..R4).
// Em resumo: `restaurante.beneficio`, `contagem_diaria.recompensas_liberadas` e
// `recomendacao.modelo`. Nenhuma tabela nova.

import {
  pgTable, pgEnum, uuid, text, integer, numeric, boolean,
  date, timestamp, jsonb, index, uniqueIndex, unique, check
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import type { NumeroNomeado } from '../motor/tipos'

export type { NumeroNomeado }

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const unidadeEnum     = pgEnum('unidade', ['comanda', 'pessoa'])
export const escopoEnum      = pgEnum('escopo_contagem', ['dia', 'turno'])
export const origemEnum      = pgEnum('origem_contagem', ['grade', 'arquivo', 'sintetico'])  // sem 'foto': não há imagem no produto
export const origemFatorEnum = pgEnum('origem_fator', ['dono', 'padrao_categoria'])
export const bracoEnum       = pgEnum('braco', ['ligado', 'desligado'])
export const cumpridoEnum    = pgEnum('cumprido', ['sim', 'nao', 'sem_resposta'])
export const nivelEnum       = pgEnum('nivel_leitura', ['basico', 'completo'])
export const evidenciaEnum   = pgEnum('nivel_evidencia', ['forte', 'media', 'fraca'])
export const statusEnum      = pgEnum('status_leitura', ['positivo', 'negativo', 'inconclusivo'])
export const alavancaEnum    = pgEnum('alavanca', ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'])
export const baseEnum        = pgEnum('base_alavanca', ['confirmado', 'inferido'])
export const fonteTextoEnum  = pgEnum('fonte_texto', ['modelo', 'reserva'])

/**
 * Formato de serviço — **não** é o mesmo que `cozinha`, e a diferença não é
 * cosmética.
 *
 * O CMV padrão por categoria (§2.1 do escopo, `origem_fator =
 * 'padrao_categoria'`) só tem base publicada quando estratificado por formato
 * de serviço. Não existe benchmark brasileiro aberto por tipo de culinária.
 * Sem esta coluna, o padrão teria de ser escolhido por `cozinha`, que é
 * exatamente o número errado que ninguém confere. Ver `lib/motor/padroes.ts`.
 */
export const formatoServicoEnum = pgEnum('formato_servico',
  ['por_quilo', 'a_la_carte', 'lanchonete_bar'])

// ---------------------------------------------------------------------------
// Tipos dos jsonb
// ---------------------------------------------------------------------------

export type TurnoCfg = {
  id: string                 // 'ter-jantar'
  diaSemana: number          // 0=domingo .. 6=sabado
  inicio: string             // '19:00'
  fim: string                // '23:00'
  ocupacao: 'cheio' | 'metade' | 'vazio'
}

export type PratoCfg = {
  id: string
  nome: string
  preco: number              // R$
  cmv: number                // 0..1
  origemCmv: 'digitado' | 'padrao_categoria'
}

/**
 * Configuração do benefício do programa, por restaurante.
 *
 * Fecha a lacuna C3 do docs/historico/proposta-anterior/BACKEND_DESIGN_REVIEW.md: a regra da cartela e o custo do
 * dois-por-um estavam descritos em prosa no escopo e não tinham onde morar.
 * Fica num jsonb de `restaurante`, e não em tabela nova, porque a decisão §9.2
 * de 05/12 acabou de cortar dez tabelas para cinco.
 *
 * Nulo é um estado legítimo: significa "o dono ainda não configurou". Quem
 * trata isso é `calcularProntidao`, com um bloqueio nomeado — não o banco.
 */
export type BeneficioCfg = {
  pratoRecompensaId: string | null  // id dentro de `restaurante.pratos`; null = recompensa fora do cardápio
  metaCartela: number               // visitas para fechar a cartela
  seloInicial: number               // selos dados na adesão
  /**
   * 0..1, teto aceitável de canibalização.
   *
   * **É juízo de negócio, e precisa ser dito assim na tela.** Não existe
   * limiar publicado: as faixas que circulam (15–30%, "10–20% aceitável")
   * aparecem só em blogs comerciais, tratam de canibalização entre lojas e
   * não de promoção, e um dos próprios fornecedores admite que nenhum estudo
   * revisado por pares as estabelece. Quem escolher este número defende pela
   * economia do restaurante, nunca por referência de mercado.
   */
  limiteCanibalizacao: number
  custoDoisPorUmPorVisita: number   // R$ por primeira visita com benefício
}


// ---------------------------------------------------------------------------
// 1. restaurante
// ---------------------------------------------------------------------------

export const restaurante = pgTable('restaurante', {
  id: uuid('id').primaryKey().defaultRandom(),
  nome: text('nome').notNull(),                      // sintético
  bairro: text('bairro').notNull(),
  cozinha: text('cozinha').notNull(),
  formatoServico: formatoServicoEnum('formato_servico'),  // nulo = sem CMV padrão; o dono informa
  lugares: integer('lugares'),                       // opcional, §10 do escopo
  inicioComerFora: date('inicio_comer_fora').notNull(),
  mesesIsencao: integer('meses_isencao').notNull().default(3),
  diasBeneficio: jsonb('dias_beneficio').$type<number[]>().notNull(),
  turnos: jsonb('turnos').$type<TurnoCfg[]>().notNull(),
  pratos: jsonb('pratos').$type<PratoCfg[]>().notNull().default(sql`'[]'::jsonb`),
  beneficio: jsonb('beneficio').$type<BeneficioCfg>(),            // C3: nulo = não configurado
  unidadeContagem: unidadeEnum('unidade_contagem').notNull(),     // o default da grade
  pessoasPorComanda: numeric('pessoas_por_comanda', { precision: 4, scale: 2, mode: 'number' }).notNull(),
  origemFator: origemFatorEnum('origem_fator').notNull(),
  ticketMedio: numeric('ticket_medio', { precision: 10, scale: 2, mode: 'number' }),
  ticketUnidade: unidadeEnum('ticket_unidade'),
  cmvPadrao: numeric('cmv_padrao', { precision: 5, scale: 4, mode: 'number' }),
  sintetico: boolean('sintetico').notNull().default(true),
  // §3.2: as duas colunas novas do restaurante. `idPortal` é o identificador
  // sintético do Portal do Parceiro — não é e-mail, nome de pessoa nem
  // telefone, e é a única coisa que identifica a casa na entrada. `margem` é o
  // 0..1 que o dono digita no "complete a casa em 1 minuto", e é o que entra
  // no `g` da §4.4.
  idPortal: text('id_portal'),
  margem: numeric('margem', { precision: 5, scale: 4, mode: 'number' }),
  seedGerador: integer('seed_gerador'),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  check('ck_fator',
    sql`${t.pessoasPorComanda} > 0 and ${t.pessoasPorComanda} <= 20`),
  check('ck_cmv',
    sql`${t.cmvPadrao} is null or (${t.cmvPadrao} > 0 and ${t.cmvPadrao} < 1)`),
  check('ck_ticket_unidade',
    sql`(${t.ticketMedio} is null) = (${t.ticketUnidade} is null)`),
  check('ck_margem',
    sql`${t.margem} is null or (${t.margem} > 0 and ${t.margem} < 1)`),
  uniqueIndex('un_id_portal').on(t.idPortal)
])

// ---------------------------------------------------------------------------
// 2. contagem_diaria  (absorve checkin_agregado; a chave é o dia, não a semana)
// ---------------------------------------------------------------------------

export const contagemDiaria = pgTable('contagem_diaria', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  data: date('data').notNull(),
  escopo: escopoEnum('escopo').notNull(),
  turnoId: text('turno_id'),
  unidade: unidadeEnum('unidade').notNull(),       // B11: a linha declara a sua unidade
  primeirasVisitas: integer('primeiras_visitas'),  // só quando escopo='turno', sempre em pessoa
  retornosCartela: integer('retornos_cartela'),
  jaPediamDelivery: integer('ja_pediam_delivery'),
  recompensasLiberadas: integer('recompensas_liberadas'),  // C2: cartelas fechadas no turno
  checkinsQr: integer('checkins_qr'),              // parcela por QR, Gargalo 4
  totalClientes: integer('total_clientes'),        // só quando escopo='dia'
  ticketMedioDia: numeric('ticket_medio_dia', { precision: 10, scale: 2, mode: 'number' }),
  beneficioValia: boolean('beneficio_valia').notNull(),
  atipica: boolean('atipica').notNull().default(false),
  origem: origemEnum('origem').notNull(),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  // R2: `turno_id` é nulo quando escopo='dia'. Em Postgres, NULL não colide com
  // NULL num índice único, então o índice sozinho deixaria passar duas linhas de
  // dia para a mesma data. `nullsNotDistinct()` (drizzle 0.45.4, conferido no
  // node_modules) faz os nulos colidirem, e dispensa a coluna sentinela.
  unique('un_contagem_grao')
    .on(t.restauranteId, t.data, t.escopo, t.turnoId)
    .nullsNotDistinct(),
  index('ix_contagem_busca').on(t.restauranteId, t.data),
  check('ck_turno',
    sql`(${t.escopo} = 'turno') = (${t.turnoId} is not null)`),
  check('ck_dia',
    sql`(${t.escopo} = 'dia') = (${t.totalClientes} is not null)`),
  check('ck_checkin',
    sql`(${t.escopo} = 'turno') = (${t.primeirasVisitas} is not null)`),
  // C2: recompensa liberada só existe em linha de turno.
  check('ck_recompensa',
    sql`${t.escopo} = 'turno' or ${t.recompensasLiberadas} is null`),
  check('ck_nao_negativo',
    sql`coalesce(${t.primeirasVisitas}, 0) >= 0
        and coalesce(${t.totalClientes}, 0) >= 0
        and coalesce(${t.recompensasLiberadas}, 0) >= 0`),
  check('ck_checkin_em_pessoa',
    sql`${t.escopo} <> 'turno' or ${t.unidade} = 'pessoa'`)
])

// ---------------------------------------------------------------------------
// 3. sorteio_turno  (absorve campanha)
// ---------------------------------------------------------------------------

export const sorteioTurno = pgTable('sorteio_turno', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  campanha: text('campanha').notNull(),            // 'A4-2026-12'
  alavanca: alavancaEnum('alavanca').notNull(),    // A4 no MVP
  turnoId: text('turno_id').notNull(),
  par: integer('par').notNull(),
  semanaIso: text('semana_iso').notNull(),         // '2026-W50'
  data: date('data').notNull(),
  braco: bracoEnum('braco').notNull(),
  seed: integer('seed').notNull(),
  cumprido: cumpridoEnum('cumprido').notNull().default('sem_resposta'),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  uniqueIndex('un_sorteio_slot')
    .on(t.restauranteId, t.campanha, t.turnoId, t.par, t.semanaIso),
  index('ix_sorteio_par').on(t.restauranteId, t.campanha, t.par)
])

// ---------------------------------------------------------------------------
// 4. leitura
// ---------------------------------------------------------------------------

export const leitura = pgTable('leitura', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  geradaEm: timestamp('gerada_em', { withTimezone: true }).notNull().defaultNow(),
  janelaInicio: date('janela_inicio').notNull(),
  janelaFim: date('janela_fim').notNull(),
  nivel: nivelEnum('nivel').notNull(),
  nivelEvidencia: evidenciaEnum('nivel_evidencia').notNull(),
  status: statusEnum('status').notNull(),
  unidadeCanonica: unidadeEnum('unidade_canonica').notNull().default('pessoa'),
  paresFechados: integer('pares_fechados').notNull().default(0),
  paresFaltantes: integer('pares_faltantes').notNull().default(0),
  diasFaltantes: integer('dias_faltantes').notNull().default(0),   // dias de contagem, não semanas
  taxaCumprimento: numeric('taxa_cumprimento', { precision: 5, scale: 4, mode: 'number' }),
  seedPermutacao: integer('seed_permutacao'),
  fatorAplicado: numeric('fator_aplicado', { precision: 4, scale: 2, mode: 'number' }).notNull(),
  linhasPorUnidade: jsonb('linhas_por_unidade')
    .$type<{ comanda: number; pessoa: number }>().notNull(),
  temHistoricoAntes: boolean('tem_historico_antes').notNull().default(false),
  numeros: jsonb('numeros').$type<Record<string, NumeroNomeado>>().notNull(),
  diasUsados: integer('dias_usados').notNull().default(0),
  versaoMotor: text('versao_motor').notNull()
}, (t) => [
  index('ix_leitura_rest').on(t.restauranteId, t.geradaEm)
])

// ---------------------------------------------------------------------------
// 5. recomendacao
// ---------------------------------------------------------------------------

export const recomendacao = pgTable('recomendacao', {
  id: uuid('id').primaryKey().defaultRandom(),
  leituraId: uuid('leitura_id').notNull()
    .references(() => leitura.id, { onDelete: 'cascade' }),
  alavanca: alavancaEnum('alavanca').notNull(),
  base: baseEnum('base').notNull(),
  principal: boolean('principal').notNull(),
  ordem: integer('ordem').notNull(),               // 1 ou 2
  motivoRegra: text('motivo_regra').notNull(),
  fraseAbertura: text('frase_abertura').notNull(),
  fonteTexto: fonteTextoEnum('fonte_texto').notNull(),
  tentativasTrava: integer('tentativas_trava').notNull().default(0),
  // C1: qual modelo escreveu este cartão. O valor chega em tempo de escrita,
  // vindo do argumento de CLI ou de MODELO_AGENTE — nunca como literal em .ts,
  // para `tests/ambiente/sem-modelo-literal.test.ts` continuar passando
  // (invariante 7).
  modelo: text('modelo').notNull(),
  oQue: text('o_que').notNull(),
  quemFazQuando: text('quem_faz_quando').notNull(),
  quantoCusta: text('quanto_custa').notNull(),
  comoVamosSaber: text('como_vamos_saber').notNull(),
  prontoQuando: text('pronto_quando').notNull(),
  numerosCitados: jsonb('numeros_citados').$type<string[]>().notNull(),  // nomes, não valores
  aceitaPeloDono: boolean('aceita_pelo_dono').notNull().default(false),
  versaoPrompt: text('versao_prompt').notNull(),   // 'v1', 'v2', Gargalo 12
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  check('ck_principal',
    sql`not (${t.principal} and ${t.base} = 'inferido')`),
  index('ix_rec_leitura').on(t.leituraId, t.ordem)
])

// ---------------------------------------------------------------------------
// operacional
// ---------------------------------------------------------------------------

/**
 * L1: o teto diário global do link público mora nesta mesma tabela, numa linha
 * reservada cujo `ip_hash` é esta sentinela. Não é hash de IP nenhum, e não
 * pode colidir com um, porque um HMAC em hexadecimal nunca tem ':' nem letra
 * maiúscula. Evita uma tabela só para um contador.
 */
export const IP_HASH_GLOBAL = 'GLOBAL:teto-diario'

export const usoApi = pgTable('uso_api', {
  id: uuid('id').primaryKey().defaultRandom(),
  ipHash: text('ip_hash').notNull(),               // HMAC com sal, nunca o IP
  dia: date('dia').notNull(),
  chamadas: integer('chamadas').notNull().default(0)
}, (t) => [
  uniqueIndex('un_uso_ip_dia').on(t.ipHash, t.dia)
])

// ---------------------------------------------------------------------------
// §3.2 — as tabelas da semana do Comer Fora
//
// Todas guardam **agregado**. Nenhuma tem coluna de cliente: nem nome, nem
// e-mail, nem telefone, nem identificador de pessoa. A varredura de nomes de
// coluna (barreira 5, §8.2) lê o schema inteiro, e por isso cobre estas
// tabelas sem precisar de mudança.
// ---------------------------------------------------------------------------

export const tipoBeneficioEnum = pgEnum('tipo_beneficio',
  ['cupom', 'cashback', 'cartela', 'item_gratis', 'cortesia', 'leve2pague1'])
export const periodoEnum   = pgEnum('periodo', ['almoco', 'jantar', 'dia_todo'])
export const decisaoEnum   = pgEnum('decisao', ['aprovada', 'ajustada', 'recusada', 'pendente'])
export const frenteEnum    = pgEnum('frente', ['cartela', 'horario_vazio', 'salao', 'retorno'])
export const autonomiaEnum = pgEnum('autonomia', ['ia_sozinha', 'dono_decide'])

/** 6. beneficio: o que está ligado ou proposto na casa. */
export const beneficio = pgTable('beneficio', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  tipo: tipoBeneficioEnum('tipo').notNull(),
  valor: numeric('valor', { precision: 10, scale: 2, mode: 'number' }),  // R$, ou percentual no cashback
  minimoPedido: numeric('minimo_pedido', { precision: 10, scale: 2, mode: 'number' }),
  diasSemana: jsonb('dias_semana').$type<number[]>().notNull(),          // 0=domingo
  periodo: periodoEnum('periodo').notNull(),
  validadeDias: integer('validade_dias'),
  tetoResgatesSemana: integer('teto_resgates_semana').notNull(),
  totalSelos: integer('total_selos'),                                    // só cartela
  selosBoasVindas: integer('selos_boas_vindas').default(0),              // só cartela
  custoUnitario: numeric('custo_unitario', { precision: 10, scale: 2, mode: 'number' }).notNull(),
  recompensa: text('recompensa'),                                        // só cartela: o prêmio, em palavras do dono
  ativo: boolean('ativo').notNull(),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  // Sem teto não há pior caso para mostrar antes do botão de aprovar (§7.2).
  check('ck_teto', sql`${t.tetoResgatesSemana} > 0`),
  check('ck_cartela', sql`(${t.tipo} = 'cartela') = (${t.totalSelos} is not null)`),
  // O selo de boas-vindas dá progresso, nunca o prêmio.
  check('ck_boas_vindas',
    sql`${t.totalSelos} is null or ${t.selosBoasVindas} < ${t.totalSelos}`)
])

/** 7. selos_distribuicao: quantos clientes estão em cada selo, por semana. */
export const selosDistribuicao = pgTable('selos_distribuicao', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  selos: integer('selos').notNull(),                                     // 1..total-1
  clientes: integer('clientes').notNull(),                               // contagem, nunca lista
  vencendoEm7Dias: integer('vencendo_em_7_dias').notNull().default(0)
}, (t) => [
  uniqueIndex('un_selos_grao').on(t.restauranteId, t.semanaIso, t.selos)
])

/** 8. checkin_turno: o mapa de horários. Check-in não é ocupação (§4.3). */
export const checkinTurno = pgTable('checkin_turno', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  diaSemana: integer('dia_semana').notNull(),
  periodo: periodoEnum('periodo').notNull(),                             // almoco ou jantar
  checkins: integer('checkins').notNull()
}, (t) => [
  uniqueIndex('un_checkin_grao')
    .on(t.restauranteId, t.semanaIso, t.diaSemana, t.periodo)
])

/** 9. acao: o que a semana propôs, e o que o dono decidiu. */
export const acao = pgTable('acao', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  ordem: integer('ordem').notNull(),                                     // 1..3
  frente: frenteEnum('frente').notNull(),
  autonomia: autonomiaEnum('autonomia').notNull(),                       // do motor, nunca do LLM
  beneficioProposto: jsonb('beneficio_proposto').$type<BeneficioCfg>(),
  // O benefício que a ação ligou. É dele que a tela de Resultados tira o c e o
  // g; o benefício varia por casa e por semana, então mora como componente.
  beneficioId: uuid('beneficio_id').references(() => beneficio.id, { onDelete: 'set null' }),
  fraseAbertura: text('frase_abertura').notNull(),
  fichasCitadas: jsonb('fichas_citadas').$type<string[]>().notNull(),
  numerosCitados: jsonb('numeros_citados').$type<string[]>().notNull(),  // nomes, não valores
  numeros: jsonb('numeros').$type<Record<string, NumeroNomeado>>().notNull(),
  fonteTexto: fonteTextoEnum('fonte_texto').notNull(),
  versaoPrompt: text('versao_prompt').notNull(),
  // Bloco N6. As três são nulas porque as linhas antigas não as têm, e porque
  // `modelo` é nulo justamente quando o texto é reserva. O título e o
  // diagnóstico passaram pelas mesmas travas da frase; a regra do motor não
  // mora aqui, é texto fixo por frente, em `lib/agente/regras.ts`.
  titulo: text('titulo'),
  diagnostico: text('diagnostico'),
  modelo: text('modelo'),                                                // MODELO_AGENTE da rodada, nunca literal
  // Bloco N6, proveniência (0003). A variante diz qual das situações da
  // frente o motor viu; a versão do motor e o hash da entrada deixam refazer
  // o cartão a partir do mesmo dado. Nulas nas linhas antigas.
  variante: text('variante'),
  versaoMotor: text('versao_motor'),
  hashEntrada: text('hash_entrada'),
  decisao: decisaoEnum('decisao').notNull().default('pendente'),
  ajusteDoDono: jsonb('ajuste_do_dono').$type<Partial<BeneficioCfg> | Record<string, unknown>>(),  // cartela ou benefício; forma conferida em decisao.ts
  decididaEm: timestamp('decidida_em', { withTimezone: true }),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  uniqueIndex('un_acao_ordem').on(t.restauranteId, t.semanaIso, t.ordem),
  // Pendente não tem data, decidida tem: os dois casos errados barram aqui.
  check('ck_decidida', sql`(${t.decisao} = 'pendente') = (${t.decididaEm} is null)`),
  // §7.1: benefício proposto gasta dinheiro da casa, então quem decide é o dono.
  check('ck_autonomia_beneficio',
    sql`${t.beneficioProposto} is null or ${t.autonomia} = 'dono_decide'`),
  // Texto do modelo diz qual modelo; texto reserva não tem modelo nenhum.
  check('ck_modelo_da_fonte', sql`(${t.fonteTexto} = 'modelo') = (${t.modelo} is not null)`)
])

/** 10. resultado_controle: agregados de tratados e controle, por ação. */
export const resultadoControle = pgTable('resultado_controle', {
  id: uuid('id').primaryKey().defaultRandom(),
  acaoId: uuid('acao_id').notNull().references(() => acao.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  elegiveisTratados: integer('elegiveis_tratados').notNull(),
  visitasTratados: integer('visitas_tratados').notNull(),
  elegiveisControle: integer('elegiveis_controle').notNull(),
  visitasControle: integer('visitas_controle').notNull(),
  resgates: integer('resgates').notNull()
}, (t) => [
  uniqueIndex('un_resultado_grao').on(t.acaoId, t.semanaIso),
  // Sete visitas por elegível na semana é o teto físico: uma por dia.
  check('ck_visitas',
    sql`${t.visitasTratados} <= ${t.elegiveisTratados} * 7
        and ${t.visitasControle} <= ${t.elegiveisControle} * 7`)
])

/** 11. permissao: o aceite de escopo na entrada (§8.1). */
export const permissao = pgTable('permissao', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  escopoVersao: text('escopo_versao').notNull(),                         // 'v1'
  concedidaEm: timestamp('concedida_em', { withTimezone: true }).notNull().defaultNow(),
  revogadaEm: timestamp('revogada_em', { withTimezone: true })
})

/**
 * 12. avaliacao_semana: a resposta do dono a "as sugestões ajudaram?". Guarda
 * só a opção marcada e quando. O texto livre de "o que faltou" não tem coluna
 * (F5): ele não sai da tela. Nem IP, nem nome, nem sessão.
 */
export const utilidadeEnum = pgEnum('utilidade', ['ajudou', 'em_parte', 'nao_ajudou'])

export const avaliacaoSemana = pgTable('avaliacao_semana', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull()
    .references(() => restaurante.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  utilidade: utilidadeEnum('utilidade').notNull(),
  respondidaEm: timestamp('respondida_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  check('ck_avaliacao_semana_iso', sql`${t.semanaIso} ~ '^[0-9]{4}-W[0-9]{2}$'`)
])

// ---------------------------------------------------------------------------
// ai_runs — observabilidade do agente
//
// Uma linha por execução de IA: o escritor da semana (uma por casa e semana,
// somando as tentativas) e o juiz (uma por chamada). Guarda quem rodou, com
// que modelo e prompt, quanto tempo levou e se deu certo, caiu no reserva ou
// errou. Não guarda texto do dono, nem resposta do modelo, nem dado de cliente:
// `detalhe` é só o resumo dos achados das travas e do juiz, cortado.
// ---------------------------------------------------------------------------

export const aiRunAgenteEnum = pgEnum('ai_run_agente', ['escritor', 'juiz'])
export const aiRunStatusEnum = pgEnum('ai_run_status', ['sucesso', 'fallback', 'erro'])
export const aiRunOrigemEnum = pgEnum('ai_run_origem', ['pre_calculo', 'avaliacao', 'cadastro'])

export const aiRuns = pgTable('ai_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  agente: aiRunAgenteEnum('agente').notNull(),
  /** `null` quando o escritor nem chamou modelo (só o reserva). */
  modelo: text('modelo'),
  versaoPrompt: text('versao_prompt').notNull(),
  latenciaMs: integer('latencia_ms').notNull(),
  status: aiRunStatusEnum('status').notNull(),
  origem: aiRunOrigemEnum('origem').notNull(),
  restauranteId: uuid('restaurante_id')
    .references(() => restaurante.id, { onDelete: 'set null' }),
  semanaIso: text('semana_iso'),
  /** Chamadas ao modelo nesta execução: 0 a 3 no escritor, 1 no juiz. */
  chamadas: integer('chamadas').notNull(),
  /** A média do juiz, de 0 a 10. Só no juiz que respondeu. */
  notaMedia: numeric('nota_media', { precision: 3, scale: 1, mode: 'number' }),
  detalhe: text('detalhe'),
  /** O hash da entrada do motor, o mesmo de `acao.hash_entrada`: liga a execução à semana. */
  hashEntrada: text('hash_entrada'),
  /** Tokens que a API contou, somados nas tentativas. Vazio quando não houve chamada. */
  tokensEntrada: integer('tokens_entrada'),
  tokensSaida: integer('tokens_saida'),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  check('ck_ai_runs_latencia', sql`${t.latenciaMs} >= 0`),
  check('ck_ai_runs_chamadas', sql`${t.chamadas} between 0 and 3`),
  check('ck_ai_runs_semana_iso', sql`${t.semanaIso} is null or ${t.semanaIso} ~ '^[0-9]{4}-W[0-9]{2}$'`),
  check('ck_ai_runs_detalhe', sql`${t.detalhe} is null or length(${t.detalhe}) <= 500`),
  check('ck_ai_runs_tokens', sql`coalesce(${t.tokensEntrada}, 0) >= 0 and coalesce(${t.tokensSaida}, 0) >= 0`),
  index('ix_ai_runs_criado_em').on(t.criadoEm)
])
