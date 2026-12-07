/**
 * F4 — o teto diário global e o limite por IP, no mesmo contador.
 *
 * A auditoria tinha isto como lacuna: `uso_api` contava por IP, e o teto
 * **global** do link público não morava em lugar nenhum. A sentinela
 * `IP_HASH_GLOBAL` já estava no schema; faltava quem a usasse.
 *
 * Duas regras que este arquivo guarda:
 *
 * 1. **O que é guardado é hash, nunca o IP** (§8.2, barreira extra). HMAC com
 *    sal: sem o sal, a tabela não permite voltar ao endereço, e um sal vazio é
 *    erro de configuração, não um hash fraco que passa despercebido.
 * 2. **Chamada barrada não conta.** O contador mede consumo real; somar a
 *    tentativa barrada deixaria um robô empurrar o teto global para baixo e
 *    derrubar o link para todo mundo.
 *
 * Passar do teto **não é erro**: o app mostra a recomendação de reserva com o
 * aviso de modo demonstração (§5.2 da stack). Por isso a função devolve um
 * veredito, e não lança.
 */

import { createHmac } from 'node:crypto'
import { and, eq, lt, sql } from 'drizzle-orm'
import type { TablesRelationalConfig } from 'drizzle-orm'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'

import { usoApi, IP_HASH_GLOBAL } from '../db/schema'

export class ErroLimite extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroLimite'
  }
}

/**
 * §5.2 da stack recomendada: cerca de 10 recomendações por dia por IP, e um
 * teto global de 150 chamadas no dia. São escolhas de proteção do link, não
 * números do briefing nem limite da API.
 */
export const TETO_DIARIO_POR_IP = 10
export const TETO_DIARIO_GLOBAL = 150

export type Tetos = { porIp: number; global: number }

const TETOS_PADRAO: Tetos = {
  porIp: TETO_DIARIO_POR_IP,
  global: TETO_DIARIO_GLOBAL
}

export type Origem = {
  /** O endereço de quem chamou. Só passa por aqui; nada o guarda. */
  ip: string
  /** O dia, AAAA-MM-DD. Vem de quem chama, porque esta camada não tem relógio. */
  dia: string
  /** O sal do HMAC, da variável de ambiente. */
  sal: string
  /**
   * Que contador usar. Sem escopo, é o contador das recomendações, como sempre
   * foi. Com escopo (`'decisao'`, `'cadastro'`...), cada tipo de escrita conta
   * à parte, na mesma tabela: o hash do visitante muda com o escopo, e o teto
   * global ganha uma linha própria. Assim um clique a mais em "aprovar" não
   * come a cota de quem quer criar uma casa, e vice-versa.
   */
  escopo?: string
}

export type MotivoLimite = 'ok' | 'teto_do_ip' | 'teto_global'

export type Veredito = {
  permitida: boolean
  motivo: MotivoLimite
  chamadasDoIp: number
  chamadasGlobais: number
}

/**
 * Qualquer banco Drizzle de Postgres: o Neon em produção, o PGlite no teste.
 * Fica largo de propósito — o schema e as relações variam com o driver, e
 * prender um deles aqui amarraria o módulo ao banco do teste.
 */
export type Banco = PgDatabase<PgQueryResultHKT, Record<string, unknown>, TablesRelationalConfig>

/**
 * HMAC-SHA256 do IP com o sal, em hexadecimal minúsculo.
 *
 * O formato importa além da criptografia: hexadecimal minúsculo nunca tem ':'
 * nem letra maiúscula, então jamais colide com `IP_HASH_GLOBAL`, e a linha do
 * teto global pode dividir a tabela com as linhas de IP sem risco de confusão.
 */
export function hashDeIp(ip: string, sal: string): string {
  if (ip.trim() === '') {
    throw new ErroLimite('IP vazio: contar chamada sem origem esconderia o robô')
  }
  if (sal.trim() === '') {
    throw new ErroLimite('sal vazio: o hash do IP exige sal, e sal vazio é erro de configuração')
  }
  return createHmac('sha256', sal).update(ip).digest('hex')
}

/**
 * As duas chaves do contador: a do visitante e a do teto global, no escopo.
 *
 * O **dia entra dentro do HMAC**: o mesmo visitante tem um hash diferente a
 * cada dia, então a tabela não permite ligar as visitas da mesma pessoa de um
 * dia para o outro. Os dias passados são apagados (`limparUsoAntigo`).
 */
function chaves(origem: Origem): { doIp: string; global: string } {
  const escopo = origem.escopo?.trim()
  if (origem.escopo !== undefined && !/^[a-z_]{1,30}$/.test(escopo ?? '')) {
    throw new ErroLimite('escopo inválido: só letras minúsculas e sublinhado')
  }
  const separador = '\n'
  if (!escopo) {
    return { doIp: hashDeIp([origem.dia, origem.ip].join(separador), origem.sal), global: IP_HASH_GLOBAL }
  }
  // O escopo e o dia entram **dentro** do HMAC: o valor guardado continua
  // hexadecimal puro, e o mesmo visitante tem um hash diferente em cada escopo
  // e em cada dia. A linha global herda o ':' e a maiúscula da sentinela, e
  // por isso também não colide com hash nenhum.
  return {
    doIp: hashDeIp([escopo, origem.dia, origem.ip].join(separador), origem.sal),
    global: `${IP_HASH_GLOBAL}:${escopo}`
  }
}

/** Apaga as linhas de dias que já passaram: o hash de um dia velho não serve a nada. */
export async function limparUsoAntigo(db: Banco, hoje: string): Promise<void> {
  await db.delete(usoApi).where(lt(usoApi.dia, hoje))
}

async function contar(db: Banco, ipHash: string, dia: string): Promise<number> {
  const linhas = await db
    .select({ chamadas: usoApi.chamadas })
    .from(usoApi)
    .where(and(eq(usoApi.ipHash, ipHash), eq(usoApi.dia, dia)))
  return linhas[0]?.chamadas ?? 0
}

async function somarUma(db: Banco, ipHash: string, dia: string): Promise<number> {
  const [linha] = await db
    .insert(usoApi)
    .values({ ipHash, dia, chamadas: 1 })
    .onConflictDoUpdate({
      target: [usoApi.ipHash, usoApi.dia],
      set: { chamadas: sql`${usoApi.chamadas} + 1` }
    })
    .returning({ chamadas: usoApi.chamadas })
  return linha.chamadas
}

/**
 * Lê as duas contagens do dia sem gastar chamada. A tela usa isto para dizer
 * quanto sobrou antes de o dono clicar.
 */
export async function lerUso(
  db: Banco,
  origem: Origem
): Promise<{ chamadasDoIp: number; chamadasGlobais: number }> {
  const chave = chaves(origem)
  return {
    chamadasDoIp: await contar(db, chave.doIp, origem.dia),
    chamadasGlobais: await contar(db, chave.global, origem.dia)
  }
}

/**
 * Confere os dois tetos e, só quando os dois passam, conta a chamada dos dois
 * lados.
 *
 * O teto do IP é conferido **antes** do global de propósito: quem bateu a
 * própria cota precisa ouvir isso, e não que o dia do mundo acabou. O motivo
 * vai para a tela e para o log.
 */
export async function registrarChamada(
  db: Banco,
  origem: Origem,
  tetos: Tetos = TETOS_PADRAO
): Promise<Veredito> {
  const chave = chaves(origem)
  await limparUsoAntigo(db, origem.dia)
  const doIp = await contar(db, chave.doIp, origem.dia)
  const globais = await contar(db, chave.global, origem.dia)

  if (doIp >= tetos.porIp) {
    return { permitida: false, motivo: 'teto_do_ip', chamadasDoIp: doIp, chamadasGlobais: globais }
  }
  if (globais >= tetos.global) {
    return { permitida: false, motivo: 'teto_global', chamadasDoIp: doIp, chamadasGlobais: globais }
  }

  return {
    permitida: true,
    motivo: 'ok',
    chamadasDoIp: await somarUma(db, chave.doIp, origem.dia),
    chamadasGlobais: await somarUma(db, chave.global, origem.dia)
  }
}
