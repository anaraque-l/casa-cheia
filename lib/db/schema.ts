// lib/db/schema.ts
//
// Fonte da verdade: docs/spec-implementacao-casa-cheia.md §2.2 e §2.3.
// Cinco tabelas de domínio + uma operacional. A §9 do escopo, que listava dez
// tabelas, foi superada em 05/12/2026 e não vale aqui.
//
// O que este arquivo acrescenta à §2.2 da spec, e por quê, está registrado em
// BACKEND_DESIGN_REVIEW.md §1.3 (lacunas F1..F5) e §8 (riscos C1..C8, R1..R4).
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
 * Fecha a lacuna C3 do BACKEND_DESIGN_REVIEW: a regra da cartela e o custo do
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
  seedGerador: integer('seed_gerador'),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => [
  check('ck_fator',
    sql`${t.pessoasPorComanda} > 0 and ${t.pessoasPorComanda} <= 20`),
  check('ck_cmv',
    sql`${t.cmvPadrao} is null or (${t.cmvPadrao} > 0 and ${t.cmvPadrao} < 1)`),
  check('ck_ticket_unidade',
    sql`(${t.ticketMedio} is null) = (${t.ticketUnidade} is null)`)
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
