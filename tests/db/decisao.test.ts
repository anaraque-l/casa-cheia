// tests/db/decisao.test.ts — a decisão do dono e o "recomeçar demonstração"
//
// O PGlite roda as migrations, semeia as três casas e pré-calcula a semana do
// seed só com o texto reserva, sem rede. Depois o dono decide em cima das
// ações pendentes, como faria na tela.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { preCalcular } from '../../scripts/pre-calcular'
import { casaPorSlug, lerAcoesDaSemana } from '../../lib/db/leitura'
import { revogarPermissao } from '../../lib/db/permissao'
import { decidirAcao, desfazerDecisao, recomecarDemonstracao } from '../../lib/db/decisao'
import { HOJE } from '../agente/semana-de-exemplo'

let db: PGlite

type Linha = {
  id: string
  restaurante_id: string
  semana_iso: string
  ordem: number
  autonomia: string
  decisao: string
  ajuste_do_dono: unknown
  decidida_em: Date | null
  beneficio_proposto: unknown
}

async function todasAsAcoes(): Promise<Linha[]> {
  const r = await db.query<Linha>(
    `select id, restaurante_id, semana_iso, ordem, autonomia, decisao, ajuste_do_dono,
            decidida_em, beneficio_proposto
       from acao order by restaurante_id, semana_iso, ordem`
  )
  return r.rows
}

async function idDe(slug: string): Promise<string> {
  const casa = await casaPorSlug(db, slug)
  if (!casa) throw new Error(`casa não semeada: ${slug}`)
  return casa.id
}

async function acao(restauranteId: string, ordem: number) {
  const a = (await lerAcoesDaSemana(db, restauranteId, SEMANA_DO_SEED)).find((x) => x.ordem === ordem)
  if (!a) throw new Error(`sem ação ${ordem}`)
  return a
}

let cantina: string
let cafe: string

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
  await preCalcular(db, { hoje: HOJE })
  cantina = await idDe('cantina-do-bairro')
  cafe = await idDe('cafe-da-praca')
})

afterAll(async () => {
  await db.close()
})

describe('o seed tem o que a decisão precisa', () => {
  it('a semana do seed tem ações pendentes, e há ações aprovadas de semanas anteriores', async () => {
    const linhas = await todasAsAcoes()
    const daSemana = linhas.filter((l) => l.semana_iso === SEMANA_DO_SEED)
    expect(daSemana.length).toBeGreaterThan(0)
    expect(daSemana.every((l) => l.decisao === 'pendente')).toBe(true)
    const antigas = linhas.filter((l) => l.semana_iso < SEMANA_DO_SEED)
    expect(antigas.length).toBeGreaterThan(0)
    expect(antigas.every((l) => l.decisao === 'aprovada' && l.decidida_em !== null)).toBe(true)
    // E a Cantina tem pelo menos duas ações na semana, para os casos abaixo.
    expect((await lerAcoesDaSemana(db, cantina, SEMANA_DO_SEED)).length).toBeGreaterThanOrEqual(2)
  })
})

describe('decidirAcao', () => {
  it('aprovar grava a decisão e a data, sem ajuste', async () => {
    const r = await decidirAcao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'aprovada' })
    expect(r.gravou).toBe(true)
    const l = (await todasAsAcoes()).find((x) => x.restaurante_id === cantina && x.semana_iso === SEMANA_DO_SEED && x.ordem === 1)!
    expect(l.decisao).toBe('aprovada')
    expect(l.decidida_em).not.toBeNull()
    expect(l.ajuste_do_dono).toBeNull()
    if (r.gravou) expect(r.acaoId).toBe(l.id)
  })

  it('decidir duas vezes não sobrescreve a primeira decisão', async () => {
    const antes = (await todasAsAcoes()).find((x) => x.restaurante_id === cantina && x.semana_iso === SEMANA_DO_SEED && x.ordem === 1)!
    const r = await decidirAcao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'recusada' })
    expect(r).toEqual({ gravou: false, motivo: 'ja_decidida' })
    const depois = (await todasAsAcoes()).find((x) => x.id === antes.id)!
    expect(depois.decisao).toBe('aprovada')
    expect(depois.decidida_em).toEqual(antes.decidida_em)
  })

  it('ajustar com ajuste válido grava o ajuste', async () => {
    const ajuste = { metaCartela: 8, seloInicial: 1 }
    const r = await decidirAcao(db, {
      restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 2, decisao: 'ajustada', ajuste
    })
    expect(r.gravou).toBe(true)
    const a = await acao(cantina, 2)
    expect(a.decisao).toBe('ajustada')
    const l = (await todasAsAcoes()).find((x) => x.id === a.id)!
    expect(l.ajuste_do_dono).toEqual(ajuste)
    expect(l.decidida_em).not.toBeNull()
  })

  it('ajuste inválido é barrado antes do banco, e a ação continua pendente', async () => {
    const invalidos: unknown[] = [
      undefined,                                  // ajustada sem ajuste
      {},                                         // ajuste vazio
      { metaCartela: 0 },                         // fora da faixa
      { metaCartela: 6.5 },                       // não inteiro
      { limiteCanibalizacao: 1.5 },               // fora de 0..1
      { custoDoisPorUmPorVisita: -3 },            // custo negativo
      { metaCartela: 5, seloInicial: 5 },         // selo inicial fecha a cartela
      { metaCartela: 8, desconto: 50 },           // campo que o BeneficioCfg não tem
      { metaCartela: '8' },                       // texto no lugar de número
      { pratoRecompensaId: 'Zé 21 98765-4321' },  // texto livre no lugar do id do prato
      { pratoRecompensaId: '' },                  // id vazio
      'metaCartela=8'
    ]
    for (const ajuste of invalidos) {
      const r = await decidirAcao(db, {
        restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'ajustada', ajuste
      })
      expect(r.gravou, JSON.stringify(ajuste)).toBe(false)
      if (!r.gravou) expect(r.motivo).toBe('ajuste_invalido')
    }
    // Ajuste junto com aprovação também é barrado: não fica ajuste em ação aprovada.
    const r = await decidirAcao(db, {
      restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'aprovada', ajuste: { metaCartela: 8 }
    })
    expect(r).toMatchObject({ gravou: false, motivo: 'ajuste_invalido' })
    expect((await acao(cafe, 1)).decisao).toBe('pendente')
  })

  it('o benefício inteiro do editor também é um ajuste, conferido campo a campo', async () => {
    const cupom = {
      tipo: 'cupom', valor: 15, minimoPedido: 60, tetoResgatesSemana: 30,
      validadeDias: 28, periodo: 'jantar', diasSemana: [2, 3]
    }
    const invalidos: unknown[] = [
      { ...cupom, tipo: 'cartela' },              // cartela tem o seu próprio ajuste
      { ...cupom, valor: 0 },                     // benefício de graça não é benefício
      { ...cupom, diasSemana: [] },               // nenhum dia
      { ...cupom, diasSemana: [2, 2] },           // dia repetido
      { ...cupom, diasSemana: [7] },              // dia que não existe
      { ...cupom, periodo: 'madrugada' },
      { ...cupom, tetoResgatesSemana: 2.5 },
      { ...cupom, metaCartela: 8 },               // cartela e cupom misturados
      { tipo: 'cupom', valor: 15 }                // benefício pela metade
    ]
    for (const ajuste of invalidos) {
      const r = await decidirAcao(db, {
        restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'ajustada', ajuste
      })
      expect(r.gravou, JSON.stringify(ajuste)).toBe(false)
    }
    expect((await acao(cafe, 1)).decisao).toBe('pendente')

    const r = await decidirAcao(db, {
      restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'ajustada', ajuste: cupom
    })
    expect(r.gravou).toBe(true)
    const a = await acao(cafe, 1)
    expect(a.decisao).toBe('ajustada')
    expect((await todasAsAcoes()).find((x) => x.id === a.id)!.ajuste_do_dono).toEqual(cupom)
    // A leitura da semana traz o ajuste de volta, para o cartão e o editor mostrarem.
    const lida = (await lerAcoesDaSemana(db, cafe, SEMANA_DO_SEED)).find((x) => x.ordem === 1)!
    expect(lida.ajusteDoDono).toEqual(cupom)

    // Volta a pendente, para os testes seguintes encontrarem o Café como estava.
    expect(await desfazerDecisao(db, { restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 1 })).toBe(true)
  })

  it('pedido malformado ou ação que não existe não grava nada', async () => {
    const antes = await todasAsAcoes()
    expect(
      await decidirAcao(db, { restauranteId: cafe, semanaIso: '2026-49', ordem: 1, decisao: 'aprovada' })
    ).toMatchObject({ gravou: false, motivo: 'pedido_invalido' })
    expect(
      await decidirAcao(db, { restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 4, decisao: 'aprovada' })
    ).toMatchObject({ gravou: false, motivo: 'pedido_invalido' })
    expect(
      await decidirAcao(db, { restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'pendente' as never })
    ).toMatchObject({ gravou: false, motivo: 'pedido_invalido' })
    expect(
      await decidirAcao(db, { restauranteId: cafe, semanaIso: '2030-W01', ordem: 1, decisao: 'aprovada' })
    ).toEqual({ gravou: false, motivo: 'acao_inexistente' })
    expect(await todasAsAcoes()).toEqual(antes)
  })

  it('decidir não tira o cartão da IA da trava do benefício, e as checks do banco continuam valendo', async () => {
    const linhas = (await todasAsAcoes()).filter((l) => l.semana_iso === SEMANA_DO_SEED)
    // Decide tudo o que ainda está pendente, recusando.
    for (const l of linhas.filter((x) => x.decisao === 'pendente')) {
      const r = await decidirAcao(db, { restauranteId: l.restaurante_id, semanaIso: l.semana_iso, ordem: l.ordem, decisao: 'recusada' })
      expect(r.gravou).toBe(true)
    }
    const depois = (await todasAsAcoes()).filter((l) => l.semana_iso === SEMANA_DO_SEED)
    // A decisão não mexe em autonomia nem em benefício proposto.
    for (const l of linhas) {
      const d = depois.find((x) => x.id === l.id)!
      expect(d.autonomia).toBe(l.autonomia)
      expect(d.beneficio_proposto).toEqual(l.beneficio_proposto)
      expect(d.decisao).not.toBe('pendente')
    }
    const alvo = depois[0]
    // ck_autonomia_beneficio: cartão da IA não ganha benefício nem depois de decidido.
    await expect(
      db.query(
        `update acao set autonomia = 'ia_sozinha', beneficio_proposto = '{"metaCartela":8}'::jsonb where id = $1`,
        [alvo.id]
      )
    ).rejects.toThrow(/ck_autonomia_beneficio/)
    // ck_decidida: decidida sem data, ou pendente com data, o banco barra.
    await expect(db.query(`update acao set decidida_em = null where id = $1`, [alvo.id])).rejects.toThrow(/ck_decidida/)
    await expect(
      db.query(`update acao set decisao = 'pendente' where id = $1`, [alvo.id])
    ).rejects.toThrow(/ck_decidida/)
  })
})

describe('recomecarDemonstracao', () => {
  it('volta a semana pedida para pendente, sem ajuste nem data, e não toca outra semana', async () => {
    const antes = await todasAsAcoes()
    const antigasAntes = antes.filter((l) => l.semana_iso !== SEMANA_DO_SEED)
    const decididas = antes.filter((l) => l.semana_iso === SEMANA_DO_SEED && l.decisao !== 'pendente')
    expect(decididas.length).toBeGreaterThan(0)

    expect(await recomecarDemonstracao(db, SEMANA_DO_SEED)).toBe(decididas.length)

    const depois = await todasAsAcoes()
    for (const l of depois.filter((x) => x.semana_iso === SEMANA_DO_SEED)) {
      expect(l.decisao).toBe('pendente')
      expect(l.ajuste_do_dono).toBeNull()
      expect(l.decidida_em).toBeNull()
    }
    // As aprovadas de semanas anteriores, que a tela de Resultados lê, ficam como estavam.
    expect(depois.filter((l) => l.semana_iso !== SEMANA_DO_SEED)).toEqual(antigasAntes)

    // Recomeçar de novo não tem o que voltar.
    expect(await recomecarDemonstracao(db, SEMANA_DO_SEED)).toBe(0)
    // E depois de recomeçar, o dono decide de novo.
    expect(
      (await decidirAcao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'aprovada' })).gravou
    ).toBe(true)
    await recomecarDemonstracao(db, SEMANA_DO_SEED)
  })

  it('ação com resultado medido não volta, nem pedindo a semana dela', async () => {
    const antes = await todasAsAcoes()
    for (const semana of new Set(antes.filter((l) => l.semana_iso !== SEMANA_DO_SEED).map((l) => l.semana_iso))) {
      expect(await recomecarDemonstracao(db, semana)).toBe(0)
    }
    expect(await todasAsAcoes()).toEqual(antes)
  })

  it('semana ISO malformada é recusada antes do banco', async () => {
    await expect(recomecarDemonstracao(db, "2026-W49' or true --")).rejects.toThrow(/semana ISO inválida/)
  })
})

describe('desfazerDecisao', () => {
  it('volta uma ação decidida para pendente, e só ela', async () => {
    await recomecarDemonstracao(db, SEMANA_DO_SEED)
    await decidirAcao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'aprovada' })
    await decidirAcao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 2, decisao: 'ajustada', ajuste: { metaCartela: 8 } })
    expect(await desfazerDecisao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 2 })).toBe(true)
    const l = (await todasAsAcoes()).find((x) => x.restaurante_id === cantina && x.semana_iso === SEMANA_DO_SEED && x.ordem === 2)!
    expect([l.decisao, l.ajuste_do_dono, l.decidida_em]).toEqual(['pendente', null, null])
    expect((await acao(cantina, 1)).decisao).toBe('aprovada')
    // Pendente não tem o que desfazer; pedido malformado também não.
    expect(await desfazerDecisao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 2 })).toBe(false)
    expect(await desfazerDecisao(db, { restauranteId: cantina, semanaIso: 'W49', ordem: 1 })).toBe(false)
  })

  it('ação com resultado medido não se desfaz', async () => {
    const antes = await todasAsAcoes()
    for (const l of antes.filter((x) => x.semana_iso !== SEMANA_DO_SEED)) {
      expect(await desfazerDecisao(db, { restauranteId: l.restaurante_id, semanaIso: l.semana_iso, ordem: l.ordem })).toBe(false)
    }
    expect(await todasAsAcoes()).toEqual(antes)
    await recomecarDemonstracao(db, SEMANA_DO_SEED)
  })
})

describe('casa sem permissão', () => {
  it('permissão revogada sem apagar: a ação que sobrou não é escrita, nem pelo recomeçar', async () => {
    // Simula o pior caso: a permissão caiu e uma ação ficou para trás.
    await db.query(`update permissao set revogada_em = now() where restaurante_id = $1`, [cafe])
    const r = await decidirAcao(db, { restauranteId: cafe, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'aprovada' })
    expect(r).toEqual({ gravou: false, motivo: 'sem_permissao' })
    expect((await acao(cafe, 1)).decisao).toBe('pendente')

    // Decidida antes de cair, ela também não volta no recomeçar.
    await db.query(
      `update acao set decisao = 'recusada', decidida_em = now()
        where restaurante_id = $1 and semana_iso = $2 and ordem = 1`,
      [cafe, SEMANA_DO_SEED]
    )
    await recomecarDemonstracao(db, SEMANA_DO_SEED)
    expect((await acao(cafe, 1)).decisao).toBe('recusada')
  })

  it('revogada pelo caminho de verdade: as ações saem, e decidir diz que não há permissão', async () => {
    await revogarPermissao(db, cantina)
    expect(await lerAcoesDaSemana(db, cantina, SEMANA_DO_SEED)).toEqual([])
    const r = await decidirAcao(db, { restauranteId: cantina, semanaIso: SEMANA_DO_SEED, ordem: 1, decisao: 'aprovada' })
    expect(r).toEqual({ gravou: false, motivo: 'sem_permissao' })
  })
})
