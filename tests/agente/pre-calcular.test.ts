// tests/agente/pre-calcular.test.ts — o pré-cálculo da semana, no PGlite
//
// Roda as três casas do seed. Por padrão é só reserva, sem chamada ao modelo;
// com um cliente falso, grava o texto do modelo e o id do modelo. Rodar de novo
// não duplica (un_acao_ordem) e não mexe em cartão que o dono já decidiu.
// Aqui também ficam as travas que o banco barra (0002) e a parada do Bistrô
// lida do histórico: um PGlite só para os dois arquivos.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { preCalcular } from '../../scripts/pre-calcular'
import { VERSAO_MOTOR, VERSAO_PROMPT } from '../../lib/agente/config'
import { hashDaEntrada } from '../../lib/agente/agente'
import { REGRA_DO_MOTOR } from '../../lib/agente/regras'
import { revogarPermissao } from '../../lib/db/permissao'
import { casaPorSlug, lerAcoesDaSemana } from '../../lib/db/leitura'
import { lerDadosDaCasa, montarSemana } from '../../lib/agente/semana-da-casa'
import { SEMANAS_ABAIXO_PARA_PARAR } from '../../lib/motor/semana'
import { casasDeExemplo, HOJE } from './semana-de-exemplo'
import { MODELO_DE_TESTE, respostaBoa, type ClienteGravado } from './clientes-falsos'
import type { EntradaDoAgente } from '../../lib/agente/prompt'
import type { PedidoAoModelo } from '../../lib/agente/cliente'

type Linha = {
  slug: string
  ordem: number
  frente: string
  titulo: string | null
  diagnostico: string | null
  modelo: string | null
  fonte_texto: string
  versao_prompt: string
  decisao: string
  frase_abertura: string
}

let db: PGlite

async function acoes(): Promise<Linha[]> {
  const r = await db.query<Linha>(
    `select replace(r.id_portal, 'portal-', '') as slug, a.ordem, a.frente, a.titulo, a.diagnostico,
            a.modelo, a.fonte_texto, a.versao_prompt, a.decisao, a.frase_abertura
       from acao a join restaurante r on r.id = a.restaurante_id
      where a.semana_iso = $1
      order by slug, a.ordem`,
    [SEMANA_DO_SEED]
  )
  return r.rows
}

/**
 * Um cliente que responde bem a qualquer casa: lê a entrada de volta do pedido
 * e devolve a resposta boa para ela. Não precisa saber de que casa é.
 */
function clienteQueRespondeBem(): ClienteGravado {
  const pedidos: PedidoAoModelo[] = []
  const porAssinatura = new Map<string, EntradaDoAgente>()
  for (const dados of Object.values(casasDeExemplo())) {
    const { entrada } = montarSemana(dados, HOJE)
    porAssinatura.set(JSON.stringify(entrada.cartoes.map((c) => [c.ordem, c.variante])), entrada)
  }
  return {
    modelo: MODELO_DE_TESTE,
    pedidos,
    async responder(p) {
      pedidos.push(p)
      const corpo = JSON.parse(p.mensagens[0].texto) as { cartoes: { ordem: number; variante: string }[] }
      const entrada = porAssinatura.get(JSON.stringify(corpo.cartoes.map((c) => [c.ordem, c.variante])))
      if (!entrada) throw new Error('o cliente falso não reconheceu a semana')
      return respostaBoa(entrada)
    },
  }
}

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
})
afterAll(async () => {
  await db.close()
})

describe('travas no banco', () => {

  async function inserir(campos: { autonomia: string; beneficio: string | null; fonte: string; modelo: string | null }) {
    const casa = await casaPorSlug(db, 'cantina-do-bairro')
    return db.query(
      `insert into acao (restaurante_id, semana_iso, ordem, frente, autonomia, beneficio_proposto,
                         frase_abertura, fichas_citadas, numeros_citados, numeros, fonte_texto, versao_prompt, modelo)
       values ($1, '2030-W01', 1, 'cartela', $2, $3::jsonb, 'frase', '[]', '[]', '{}', $4, 'teste', $5)`,
      [casa!.id, campos.autonomia, campos.beneficio, campos.fonte, campos.modelo]
    )
  }

  it('benefício proposto em cartão da IA é barrado pelo banco', async () => {
    await expect(
      inserir({ autonomia: 'ia_sozinha', beneficio: '{"tipo":"cartela"}', fonte: 'reserva', modelo: null })
    ).rejects.toThrow(/ck_autonomia_beneficio/)
  })

  it('texto do modelo sem modelo, ou reserva com modelo, é barrado pelo banco', async () => {
    await expect(inserir({ autonomia: 'dono_decide', beneficio: null, fonte: 'modelo', modelo: null })).rejects.toThrow(
      /ck_modelo_da_fonte/
    )
    await expect(
      inserir({ autonomia: 'dono_decide', beneficio: null, fonte: 'reserva', modelo: 'modelo-de-teste' })
    ).rejects.toThrow(/ck_modelo_da_fonte/)
  })

  it('o Bistrô, abaixo do equilíbrio no histórico do banco, para a frente e vai para o retorno', async () => {
    const casa = (await casaPorSlug(db, 'bistro-da-vila'))!
    const dados = await lerDadosDaCasa(db, casa, SEMANA_DO_SEED)
    const { leitura, eleitas } = montarSemana(dados, HOJE)
    const medido = leitura.beneficios.find((b) => b.semanasAbaixoDoEquilibrio >= SEMANAS_ABAIXO_PARA_PARAR)
    expect(medido).toBeDefined()
    expect(eleitas.map((e) => e.frente)).toContain('retorno')
    // E o mesmo vale lendo do gerador, sem banco.
    expect(montarSemana(casasDeExemplo().bistro, HOJE).eleitas.map((e) => e.frente)).toEqual(eleitas.map((e) => e.frente))
  })
})

describe('preCalcular', () => {
  it('por padrão, só reserva: nenhuma chamada e nenhum modelo gravado', async () => {
    const rel = await preCalcular(db, { hoje: HOJE })
    expect(rel.map((r) => r.slug).sort()).toEqual(['bistro-da-vila', 'cafe-da-praca', 'cantina-do-bairro', 'pizzaria-do-largo'])
    for (const r of rel) expect(r.saida?.chamadasAoModelo ?? 0).toBe(0)

    const linhas = await acoes()
    expect(linhas.length).toBeGreaterThan(0)
    for (const l of linhas) {
      expect(l.fonte_texto).toBe('reserva')
      expect(l.modelo).toBeNull()
      expect(l.versao_prompt).toBe(VERSAO_PROMPT)
      expect(l.titulo).toBeTruthy()
      expect(l.diagnostico).toBeTruthy()
      expect(l.frase_abertura).not.toMatch(/\{\{/)
    }
  })

  it('grava as mesmas frentes que o motor elege lendo do gerador', async () => {
    const linhas = await acoes()
    const casas = casasDeExemplo()
    const esperado: Record<string, string[]> = {
      'cantina-do-bairro': montarSemana(casas.cantina, HOJE).eleitas.map((e) => e.frente),
      'cafe-da-praca': montarSemana(casas.cafe, HOJE).eleitas.map((e) => e.frente),
      'bistro-da-vila': montarSemana(casas.bistro, HOJE).eleitas.map((e) => e.frente),
    }
    for (const [slug, frentes] of Object.entries(esperado)) {
      expect(linhas.filter((l) => l.slug === slug).map((l) => l.frente)).toEqual(frentes)
    }
  })

  it('grava a proveniência: variante, versão do motor e hash que se refaz do banco', async () => {
    const r = await db.query<{ slug: string; variante: string; versao_motor: string; hash_entrada: string }>(
      `select replace(r.id_portal, 'portal-', '') as slug, a.variante, a.versao_motor, a.hash_entrada
         from acao a join restaurante r on r.id = a.restaurante_id
        where a.semana_iso = $1`,
      [SEMANA_DO_SEED]
    )
    expect(r.rows.length).toBeGreaterThan(0)
    for (const l of r.rows) {
      expect(l.variante).toMatch(/^(perto_do_premio|troca|horario_vazio|salao|retorno)$/)
      expect(l.versao_motor).toBe(VERSAO_MOTOR)
      expect(l.hash_entrada).toMatch(/^[0-9a-f]{64}$/)
      // Refazer a semana a partir do banco dá o mesmo hash: o cartão se reproduz.
      const casa = (await casaPorSlug(db, l.slug))!
      const { entrada } = montarSemana(await lerDadosDaCasa(db, casa, SEMANA_DO_SEED), HOJE)
      expect(hashDaEntrada(entrada)).toBe(l.hash_entrada)
    }
  })

  it('a leitura devolve título, diagnóstico e proveniência do que foi gravado', async () => {
    const casa = (await casaPorSlug(db, 'cantina-do-bairro'))!
    const acoes = await lerAcoesDaSemana(db, casa.id, SEMANA_DO_SEED)
    expect(acoes.length).toBeGreaterThan(0)
    for (const a of acoes) {
      expect(a.titulo).toEqual(expect.any(String))
      expect(a.diagnostico).toEqual(expect.any(String))
      expect(a.variante).toEqual(expect.any(String))
      expect(a.versaoMotor).toBe(VERSAO_MOTOR)
      expect(a.hashEntrada).toMatch(/^[0-9a-f]{64}$/)
      expect(a.modelo).toBeNull() // texto reserva
    }
  })

  it('rodar de novo não duplica', async () => {
    const antes = await acoes()
    await preCalcular(db, { hoje: HOJE })
    await preCalcular(db, { hoje: HOJE })
    expect(await acoes()).toEqual(antes)
  })

  it('sem escrever, nada muda no banco', async () => {
    const antes = await acoes()
    const rel = await preCalcular(db, { hoje: HOJE, escrever: false })
    expect(rel.every((r) => r.gravacao === null)).toBe(true)
    expect(await acoes()).toEqual(antes)
  })

  it('com cliente, grava o texto do modelo e o id do modelo', async () => {
    const cliente = clienteQueRespondeBem()
    const rel = await preCalcular(db, { hoje: HOJE, cliente })
    const comCartao = rel.filter((r) => r.saida)
    expect(cliente.pedidos).toHaveLength(comCartao.length)
    for (const l of await acoes()) {
      expect(l.fonte_texto).toBe('modelo')
      expect(l.modelo).toBe(MODELO_DE_TESTE)
      expect(l.titulo).toMatch(/^Escrito pelo modelo/)
    }
    // A regra do motor não vai ao banco: é texto fixo do código, por frente.
    for (const r of comCartao) {
      for (const c of r.saida!.cartoes) expect(c.regraDoMotor).toBe(REGRA_DO_MOTOR[c.frente])
    }
  })

  it('registra cada execução em ai_runs, sem texto, e nada quando não escreve', async () => {
    await db.query('delete from ai_runs')
    await preCalcular(db, { hoje: HOJE, cliente: clienteQueRespondeBem() })
    const linhas = await db.query<{ agente: string; modelo: string; versao_prompt: string; status: string; origem: string; chamadas: number; latencia_ms: number; restaurante_id: string | null }>(
      'select agente, modelo, versao_prompt, status, origem, chamadas, latencia_ms, restaurante_id from ai_runs'
    )
    expect(linhas.rows.length).toBeGreaterThan(0)
    for (const l of linhas.rows) {
      expect(l).toMatchObject({ agente: 'escritor', modelo: MODELO_DE_TESTE, versao_prompt: VERSAO_PROMPT, status: 'sucesso', origem: 'pre_calculo', chamadas: 1 })
      expect(l.latencia_ms).toBeGreaterThanOrEqual(0)
      expect(l.restaurante_id).not.toBeNull()
    }
    const antes = linhas.rows.length
    await preCalcular(db, { hoje: HOJE, escrever: false })
    const depois = await db.query<{ n: number }>('select count(*)::int as n from ai_runs')
    expect(depois.rows[0].n).toBe(antes)
  })

  it('não reescreve cartão que o dono já decidiu', async () => {
    await db.query(
      `update acao set decisao = 'aprovada', decidida_em = now()
        where semana_iso = $1 and ordem = 1
          and restaurante_id = (select id from restaurante where id_portal = 'portal-cantina-do-bairro')`,
      [SEMANA_DO_SEED]
    )
    const rel = await preCalcular(db, { hoje: HOJE })
    expect(rel.find((r) => r.slug === 'cantina-do-bairro')!.gravacao!.preservadas).toEqual([1])

    const cantina = (await acoes()).filter((l) => l.slug === 'cantina-do-bairro')
    expect(cantina[0]).toMatchObject({ ordem: 1, decisao: 'aprovada', fonte_texto: 'modelo', modelo: MODELO_DE_TESTE })
    for (const l of cantina.slice(1)) expect(l).toMatchObject({ fonte_texto: 'reserva', modelo: null })
  })

  it('casa sem permissão não é lida nem escrita', async () => {
    const cafe = await casaPorSlug(db, 'cafe-da-praca')
    await revogarPermissao(db, cafe!.id)
    const rel = await preCalcular(db, { hoje: HOJE })
    expect(rel.map((r) => r.slug)).not.toContain('cafe-da-praca')
  })
})

describe('preCalcular só de uma casa', () => {
  it('com slugs, só a casa pedida entra no relatório', async () => {
    const rel = await preCalcular(db, { hoje: HOJE, escrever: false, slugs: ['pizzaria-do-largo'] })
    expect(rel.map((r) => r.slug)).toEqual(['pizzaria-do-largo'])
  })
})
