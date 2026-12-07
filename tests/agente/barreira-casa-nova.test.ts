// tests/agente/barreira-casa-nova.test.ts — a casa criada no link não sai para o modelo
//
// O teste de `cliente.test.ts` confere a barreira com uma casa de exemplo. Este
// confere o caminho do link: a pessoa digita o nome, a casa nasce no banco com
// slug e id do Portal próprios, e nada disso pode ir no pedido ao escritor nem
// no pedido ao juiz. Os dois clientes são falsos e guardam o que receberam.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas } from '../../scripts/seed'
import { casaPorSlug, idPortalDoSlug } from '../../lib/db/leitura'
import { cadastrarCasa } from '../../lib/db/cadastro'
import { lerDadosDaCasa, montarSemana } from '../../lib/agente/semana-da-casa'
import { executarAgente } from '../../lib/agente/agente'
import { pedidoAoJuiz } from '../../lib/agente/juiz'
import type { PedidoAoModelo } from '../../lib/agente/cliente'
import { clienteFalso, respostaBoa } from './clientes-falsos'

const SEMANA = '2026-W49'
const HOJE = '2026-12-06'
const NOME = 'Bar do Fulano Teste'
let db: PGlite

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
}, 60_000)

afterAll(async () => {
  await db.close()
})

function conferirSemIdentificacao(pedidos: PedidoAoModelo[], proibidos: string[]) {
  expect(pedidos.length).toBeGreaterThan(0)
  for (const p of pedidos) {
    const texto = JSON.stringify(p)
    for (const proibido of proibidos) expect(texto).not.toContain(proibido)
  }
}

describe('barreira do payload na casa nova do link', () => {
  it('o escritor e o juiz não recebem nome, slug, id do Portal nem id da casa', async () => {
    // No cadastro, o escritor falha de propósito: o pedido fica guardado e a
    // casa nasce com o reserva, como no link quando o modelo cai.
    const noCadastro = clienteFalso([new Error('fora do ar')])
    const slug = await cadastrarCasa(db, { nome: NOME, ticket: 48, margemPct: 31 }, SEMANA, HOJE, noCadastro)
    const casa = (await casaPorSlug(db, slug))!
    const proibidos = [NOME, slug, idPortalDoSlug(slug), casa.id, 'portal-nova-']
    conferirSemIdentificacao(noCadastro.pedidos, proibidos)

    // Com o escritor respondendo, o juiz é chamado. Ele falha depois de
    // guardar o pedido, e o agente segue com o texto do escritor.
    const { entrada } = montarSemana(await lerDadosDaCasa(db, casa, SEMANA), HOJE)
    const escritor = clienteFalso([respostaBoa(entrada)])
    const juiz = clienteFalso([new Error('fora do ar')])
    const saida = await executarAgente(entrada, escritor, { juiz })
    conferirSemIdentificacao(escritor.pedidos, proibidos)
    conferirSemIdentificacao(juiz.pedidos, proibidos)

    // O pedido ao juiz, montado direto, também.
    conferirSemIdentificacao([pedidoAoJuiz(entrada, saida)], proibidos)
  })
})
