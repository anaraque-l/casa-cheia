// lib/db/cadastro.ts
//
// A casa que a pessoa da banca cria na tela de entrada.
//
// Pede só três coisas: o nome do restaurante, o ticket médio por pessoa e a
// margem. Nada de e-mail, telefone, CNPJ ou endereço — e o nome passa pelo
// mesmo filtro do texto livre, para não entrar dado pessoal por ali. A casa
// nasce marcada como sintética, com a permissão registrada e uma cartela
// ligada sem selo nenhum: é uma casa no primeiro dia de uso.
//
// A primeira semana sai na hora: escrita pelo modelo quando a Server Action
// passa um cliente, e no reserva quando não passa ou quando o modelo falha.
//
// O id da casa no Portal leva o prefixo `PREFIXO_DA_CASA_CRIADA`, e é por ele
// que `apagarCasasCriadas` encontra o que a banca criou e as três casas de
// exemplo ficam intactas.

import { randomBytes } from 'node:crypto'
import type { ExecutorLeitura } from './leitura'
import { casaPorSlug, idPortalDoSlug } from './leitura'
import { filtrarTextoLivre } from '../privacidade/texto-livre'
import { executarAgente } from '../agente/agente'
import type { ClienteLlm } from '../agente/cliente'
import { gravarSemana } from '../agente/gravar'
import { gravarExecucoes } from './ai-runs'
import { lerDadosDaCasa, montarSemana } from '../agente/semana-da-casa'
import { PREFIXO_DA_CASA_CRIADA } from '../../logica/casa-criada'

export { PREFIXO_DA_CASA_CRIADA }

export type DadosDoCadastro = {
  nome: string
  /** Ticket médio por pessoa, em reais. */
  ticket: number
  /** Margem em pontos percentuais, de 1 a 100. */
  margemPct: number
}

/** Erro do que a pessoa digitou. A mensagem é para a tela. */
export class ErroDeCadastro extends Error {}

/** Confere e limpa o que a pessoa digitou. @throws {ErroDeCadastro} */
export function conferirCadastro(d: DadosDoCadastro): DadosDoCadastro {
  const nome = (d.nome ?? '').trim().replace(/\s+/g, ' ')
  if (nome.length < 2 || nome.length > 60) {
    throw new ErroDeCadastro('O nome do restaurante precisa ter entre 2 e 60 letras.')
  }
  if (filtrarTextoLivre(nome).achados.length > 0) {
    throw new ErroDeCadastro('Use só o nome do restaurante, sem telefone, e-mail ou documento.')
  }
  if (!Number.isFinite(d.ticket) || d.ticket < 1 || d.ticket > 1000) {
    throw new ErroDeCadastro('O ticket médio precisa ficar entre R$ 1 e R$ 1.000.')
  }
  if (!Number.isFinite(d.margemPct) || d.margemPct < 1 || d.margemPct > 100) {
    throw new ErroDeCadastro('A margem precisa ficar entre 1% e 100%.')
  }
  return { nome, ticket: Math.round(d.ticket * 100) / 100, margemPct: Math.round(d.margemPct) }
}

/**
 * Cria a casa e grava a primeira semana dela. Devolve o slug.
 *
 * @throws {ErroDeCadastro} quando o que a pessoa digitou não passa.
 */
export async function cadastrarCasa(
  db: ExecutorLeitura,
  dados: DadosDoCadastro,
  semanaIso: string,
  hoje: string,
  cliente: ClienteLlm | null = null
): Promise<string> {
  const d = conferirCadastro(dados)
  const slug = `${PREFIXO_DA_CASA_CRIADA}${randomBytes(4).toString('hex')}`

  const r = await db.query<{ id: string }>(
    `insert into restaurante
       (nome, bairro, cozinha, inicio_comer_fora, dias_beneficio, turnos,
        unidade_contagem, pessoas_por_comanda, origem_fator, ticket_medio,
        ticket_unidade, sintetico, id_portal, margem)
     values ($1, 'Centro', 'brasileira', $2, '[1,2,3,4,5]'::jsonb, '[]'::jsonb,
             'pessoa', 2, 'padrao_categoria', $3, 'pessoa', true, $4, $5)
     returning id`,
    [d.nome, hoje, d.ticket, idPortalDoSlug(slug), d.margemPct / 100]
  )
  const id = r.rows[0].id

  await db.query(`insert into permissao (restaurante_id, escopo_versao) values ($1, 'v1')`, [id])
  await db.query(
    `insert into beneficio
       (restaurante_id, tipo, dias_semana, periodo, teto_resgates_semana,
        total_selos, selos_boas_vindas, custo_unitario, validade_dias, ativo)
     values ($1, 'cartela', '[0,1,2,3,4,5,6]'::jsonb, 'dia_todo', 40, 6, 0, 0, 90, true)`,
    [id]
  )

  const casa = await casaPorSlug(db, slug)
  if (!casa) throw new Error(`casa ${slug} não foi lida depois de criada`)
  const { entrada } = montarSemana(await lerDadosDaCasa(db, casa, semanaIso), hoje)
  if (entrada.cartoes.length > 0) {
    // Com cliente, o modelo escreve a primeira semana com os números que a
    // pessoa digitou, e passa pelas mesmas travas. Sem cliente, ou se o modelo
    // falhar, demorar ou for barrado, fica o reserva. Nos dois casos a
    // execução vai para `ai_runs` com origem `cadastro`. O teto de quantas
    // casas o link cria por dia (`LIMITES_DE_ESCRITA.cadastro`) é também o
    // teto de chamadas ao modelo por este caminho.
    const saida = await executarAgente(entrada, cliente)
    await gravarSemana(db, id, semanaIso, saida)
    await gravarExecucoes(db, saida.execucoes, { origem: 'cadastro', restauranteId: id, semanaIso })
  }
  return slug
}

/**
 * "Apagar meus dados": apaga uma casa criada, com tudo o que é dela (as
 * chaves apagam em cascata). Casa de exemplo não se apaga por aqui.
 */
export async function apagarCasaCriada(db: ExecutorLeitura, slug: string): Promise<boolean> {
  if (!slug.startsWith(PREFIXO_DA_CASA_CRIADA) || !/^[a-z0-9-]{1,60}$/.test(slug)) return false
  const r = await db.query<{ id: string }>(
    `delete from restaurante where id_portal = $1 and sintetico returning id`,
    [idPortalDoSlug(slug)]
  )
  return r.rows.length > 0
}

/**
 * Apaga as casas criadas na tela de entrada, com tudo o que é delas (as
 * chaves apagam em cascata). As casas de exemplo não têm o prefixo e ficam.
 */
export async function apagarCasasCriadas(db: ExecutorLeitura): Promise<number> {
  const r = await db.query<{ id: string }>(
    `delete from restaurante where id_portal like $1 and sintetico returning id`,
    [`${idPortalDoSlug(PREFIXO_DA_CASA_CRIADA)}%`]
  )
  return r.rows.length
}
