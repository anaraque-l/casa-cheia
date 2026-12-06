// lib/db/casa-conectada.ts
//
// "Conectar minha casa": o dono traz os números da própria casa, fora dos
// cases de demonstração. O que entra é agregado da casa (nome, ticket médio,
// margem, dias do benefício) e o aceite. Nada de e-mail, telefone, CPF ou
// dado de cliente: o nome passa pelo mesmo filtro do texto livre.
//
// A casa conectada não tem `id_portal`, então não entra na lista pública da
// entrada nem nas rotas dos cases. Quem a vê é só o navegador que a criou,
// pelo id que a aplicação guarda num cookie. Apagar remove a casa e, em
// cascata, a permissão e as respostas dela.

import { z } from 'zod'
import { filtrarTextoLivre } from '../privacidade/texto-livre'
import type { ExecutorLeitura } from './leitura'

export const ESCOPO_DA_CONEXAO = 'v1'

export const PedidoDeConexao = z.strictObject({
  nome: z.string().trim().min(2).max(60),
  ticket: z.number().min(5).max(2000),
  /** Margem de 0 a 1: 0,35 é 35%. */
  margem: z.number().gt(0).lt(1),
  /** Dias do benefício, 0 = domingo. */
  dias: z.array(z.number().int().min(0).max(6)).min(1).max(7)
    .refine((d) => new Set(d).size === d.length, 'dia repetido'),
  aceite: z.literal(true),
})
export type PedidoDeConexao = z.infer<typeof PedidoDeConexao>

export type ResultadoDaConexao =
  | { gravou: true; restauranteId: string }
  | { gravou: false; motivo: 'pedido_invalido' | 'dado_pessoal' }

export type CasaConectada = {
  nome: string
  ticket: number
  margem: number
  dias: number[]
  conectadaEm: string
}

export async function conectarCasa(db: ExecutorLeitura, pedido: unknown): Promise<ResultadoDaConexao> {
  const p = PedidoDeConexao.safeParse(pedido)
  if (!p.success) return { gravou: false, motivo: 'pedido_invalido' }
  if (!filtrarTextoLivre(p.data.nome).limpo) return { gravou: false, motivo: 'dado_pessoal' }
  const { nome, ticket, margem, dias } = p.data

  const r = await db.query<{ id: string }>(
    `insert into restaurante
       (nome, bairro, cozinha, inicio_comer_fora, dias_beneficio, turnos,
        unidade_contagem, pessoas_por_comanda, origem_fator,
        ticket_medio, ticket_unidade, margem, sintetico)
     values ($1, 'não informado', 'não informada', current_date, $2::jsonb, '[]'::jsonb,
             'pessoa', 1, 'dono', $3, 'pessoa', $4, false)
     returning id`,
    [nome, JSON.stringify([...dias].sort()), ticket, margem]
  )
  const id = r.rows[0].id
  await db.query(`insert into permissao (restaurante_id, escopo_versao) values ($1, $2)`, [id, ESCOPO_DA_CONEXAO])
  return { gravou: true, restauranteId: id }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** A casa conectada como o banco guardou, ou `null` se não existe mais. */
export async function lerCasaConectada(db: ExecutorLeitura, id: string): Promise<CasaConectada | null> {
  if (!UUID.test(id)) return null
  const r = await db.query<{
    nome: string; ticket_medio: string | number; margem: string | number; dias_beneficio: number[]; concedida_em: string | Date
  }>(
    `select r.nome, r.ticket_medio, r.margem, r.dias_beneficio, p.concedida_em
       from restaurante r
       join permissao p on p.restaurante_id = r.id and p.revogada_em is null
      where r.id = $1 and r.sintetico = false and r.id_portal is null`,
    [id]
  )
  const l = r.rows[0]
  if (!l) return null
  return {
    nome: l.nome,
    ticket: Number(l.ticket_medio),
    margem: Number(l.margem),
    dias: l.dias_beneficio,
    conectadaEm: new Date(l.concedida_em).toISOString(),
  }
}

/** Apaga a casa conectada e tudo o que pende dela. Nunca toca uma casa de demonstração. */
export async function apagarCasaConectada(db: ExecutorLeitura, id: string): Promise<boolean> {
  if (!UUID.test(id)) return false
  const r = await db.query<{ id: string }>(
    `delete from restaurante where id = $1 and sintetico = false and id_portal is null returning id`,
    [id]
  )
  return r.rows.length === 1
}
