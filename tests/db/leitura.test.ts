// tests/db/leitura.test.ts — a camada de leitura, contra o banco de verdade
//
// O PGlite roda as migrations de `drizzle/` e o seed das três casas. A prova
// que importa não é "a consulta devolve linhas": é que **o motor dá o mesmo
// resultado lendo do banco e lendo do gerador**. Se a leitura somasse a semana
// errada, perdesse o número de semanas ou trocasse o dia, o motor discordaria.

import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { aplicarMigrations, semearCasas, SEMANA_DO_SEED } from '../../scripts/seed'
import { gerarCasas } from '../../scripts/gerar-casas'
import { revogarPermissao } from '../../lib/db/permissao'
import {
  casaPorSlug,
  idPortalDoSlug,
  lerAcoesDaSemana,
  lerCartelaDaCasa,
  lerHorariosDaCasa,
  lerResultadosDaCasa,
  listarCasas,
  slugDaCasa
} from '../../lib/db/leitura'
import { lerCartela } from '../../lib/motor/cartela'
import { lerHorarios } from '../../lib/motor/horarios'
import { estimarF } from '../../lib/motor/controle'

let db: PGlite
const [cantina, cafe, bistro] = gerarCasas()

async function idDe(slug: string): Promise<string> {
  const casa = await casaPorSlug(db, slug)
  if (!casa) throw new Error(`casa não semeada: ${slug}`)
  return casa.id
}

beforeAll(async () => {
  db = new PGlite()
  await aplicarMigrations(db)
  await semearCasas(db)
})

afterAll(async () => {
  await db.close()
})

describe('a casa', () => {
  it('o slug da rota é o id do Portal sem o prefixo, e volta', () => {
    expect(slugDaCasa('portal-cantina-do-bairro')).toBe('cantina-do-bairro')
    expect(idPortalDoSlug('cantina-do-bairro')).toBe('portal-cantina-do-bairro')
  })

  it('lista as quatro casas, com margem e ticket em número, não em texto', async () => {
    const casas = await listarCasas(db)
    expect(casas.map((c) => c.slug)).toEqual(['bistro-da-vila', 'cafe-da-praca', 'cantina-do-bairro', 'pizzaria-do-largo'])
    const c = casas.find((x) => x.slug === 'cantina-do-bairro')!
    expect(c.margem).toBe(cantina.margem)
    expect(c.ticketMedio).toBe(cantina.ticketPorPessoa)
    expect(c.ticketUnidade).toBe('pessoa')
    expect(c.permissaoAtiva).toBe(true)
  })

  it('slug que não é de casa nenhuma devolve null, não erro', async () => {
    expect(await casaPorSlug(db, 'casa-que-nao-existe')).toBeNull()
  })
})

describe('cartela, lida do banco', () => {
  it('a Cantina devolve 61/38/22/15/12, e o motor lê 148 ativos e 12 a um do prêmio', async () => {
    const c = await lerCartelaDaCasa(db, await idDe('cantina-do-bairro'), SEMANA_DO_SEED)
    expect(c).not.toBeNull()
    expect(c!.distribuicao.map((x) => x.clientes)).toEqual([61, 38, 22, 15, 12])
    expect(c!.totalSelos).toBe(6)
    const r = lerCartela(c!.distribuicao, c!.totalSelos)
    expect(r.ativos).toBe(148)
    expect(r.aUmDoPremio).toBe(12)
  })

  it('o Bistrô devolve a cartela de 6, o padrão do Comer Fora, com selo de boas-vindas', async () => {
    const c = await lerCartelaDaCasa(db, await idDe('bistro-da-vila'), SEMANA_DO_SEED)
    expect(c!.totalSelos).toBe(6)
    expect(c!.recompensa).toBe('entrada da casa')
    expect(c!.validadeDias).toBe(90)
    expect(c!.selosBoasVindas).toBeGreaterThan(0)
    expect(c!.distribuicao).toEqual(bistro.distribuicao)
  })

  it('semana sem retrato devolve a cartela com distribuição vazia', async () => {
    const c = await lerCartelaDaCasa(db, await idDe('cantina-do-bairro'), '2026-W01')
    expect(c!.distribuicao).toEqual([])
  })
})

describe('horários, lidos do banco', () => {
  it('a Cantina soma as seis semanas e o motor acha os mesmos vazios do gerador', async () => {
    const h = await lerHorariosDaCasa(db, await idDe('cantina-do-bairro'), SEMANA_DO_SEED)
    expect(h.semanas).toBe(cantina.semanasDeUso)
    const doBanco = lerHorarios(h.mapa, h.semanas)
    const doGerador = lerHorarios(cantina.mapa, cantina.semanasDeUso)
    expect(doBanco.vazios).toEqual(doGerador.vazios)
    expect(doBanco.cheios).toEqual(doGerador.cheios)
    expect(doBanco.numeros.horarios_mediana_checkins.valor).toBe(18.5)
  })

  it('os vazios da Cantina são segunda, terça e quarta no jantar, como na proposta', async () => {
    const h = await lerHorariosDaCasa(db, await idDe('cantina-do-bairro'), SEMANA_DO_SEED)
    expect(lerHorarios(h.mapa, h.semanas).vazios).toEqual([
      { diaSemana: 1, periodo: 'jantar' },
      { diaSemana: 2, periodo: 'jantar' },
      { diaSemana: 3, periodo: 'jantar' }
    ])
  })

  it('o Café tem uma semana só, e o motor diz que faltam duas', async () => {
    const h = await lerHorariosDaCasa(db, await idDe('cafe-da-praca'), SEMANA_DO_SEED)
    expect(h.semanas).toBe(cafe.semanasDeUso)
    const r = lerHorarios(h.mapa, h.semanas)
    expect(r.vazios).toEqual([])
    expect(r.numeros.horarios_semanas_faltantes.valor).toBe(2)
  })

  it('ler até uma semana antes corta as semanas seguintes', async () => {
    const h = await lerHorariosDaCasa(db, await idDe('cantina-do-bairro'), '2026-W46')
    expect(h.semanas).toBe(3) // W44, W45 e W46, das seis que terminam na W49
  })
})

describe('ações e resultados, lidos do banco', () => {
  it('as ações da semana vêm na ordem do motor, com os campos da trava', async () => {
    const acoes = await lerAcoesDaSemana(db, await idDe('cantina-do-bairro'), SEMANA_DO_SEED)
    expect(acoes.map((a) => a.ordem)).toEqual([...acoes.map((a) => a.ordem)].sort())
    for (const a of acoes) {
      expect(Array.isArray(a.fichasCitadas)).toBe(true)
      expect(Array.isArray(a.numerosCitados)).toBe(true)
    }
  })

  it('o controle somado das semanas devolve ao motor o mesmo f do gerador', async () => {
    for (const [slug, casa] of [['cantina-do-bairro', cantina], ['bistro-da-vila', bistro]] as const) {
      const r = await lerResultadosDaCasa(db, await idDe(slug))
      expect(r).toHaveLength(1)
      expect(r[0].controle).toEqual(casa.controle)
      expect(estimarF(r[0].controle).f).toEqual(estimarF(casa.controle!).f)
    }
  })

  it('cada ação medida traz o benefício como componente, e a conta em reais fecha', async () => {
    const [cupom] = await lerResultadosDaCasa(db, await idDe('cantina-do-bairro'))
    expect(cupom.acao.frente).toBe('horario_vazio')
    expect(cupom.beneficio).toMatchObject({
      tipo: 'cupom', valor: 15, minimoPedido: 60, diasSemana: [2, 3], periodo: 'jantar',
      tetoResgatesSemana: 30, custoUnitario: 15
    })

    const bistroLido = (await casaPorSlug(db, 'bistro-da-vila'))!
    const [cashback] = await lerResultadosDaCasa(db, bistroLido.id)
    expect(cashback.acao.frente).toBe('retorno')
    expect(cashback.beneficio).toMatchObject({ tipo: 'cashback', valor: 10, custoUnitario: 9.5 })
    // c ÷ g = 9,5 ÷ (95 × 0,28) = 0,357, o equilíbrio do teste do gerador
    const g = bistroLido.ticketMedio! * bistroLido.margem!
    expect(cashback.beneficio!.custoUnitario / g).toBeCloseTo(0.357, 3)
  })

  it('a ação medida é da semana em que o controle começou, e não aparece como proposta da semana', async () => {
    const id = await idDe('bistro-da-vila')
    const [medida] = await lerResultadosDaCasa(db, id)
    expect(medida.acao.semanaIso).toBe('2026-W42') // oito semanas que terminam na W49
    expect(medida.acao.decisao).toBe('aprovada')
    expect(await lerAcoesDaSemana(db, id, SEMANA_DO_SEED)).toEqual([])
  })

  it('o Café, sem controle, não tem resultado a mostrar', async () => {
    expect(await lerResultadosDaCasa(db, await idDe('cafe-da-praca'))).toEqual([])
  })
})

describe('revogação', () => {
  it('depois de revogar, a casa continua listada mas sem permissão e sem dado', async () => {
    const limpo = new PGlite()
    await aplicarMigrations(limpo)
    await semearCasas(limpo)
    const casa = (await casaPorSlug(limpo, 'cantina-do-bairro'))!
    await revogarPermissao(limpo, casa.id)

    const depois = (await casaPorSlug(limpo, 'cantina-do-bairro'))!
    expect(depois.permissaoAtiva).toBe(false)
    expect((await lerCartelaDaCasa(limpo, casa.id, SEMANA_DO_SEED))!.distribuicao).toEqual([])
    expect((await lerHorariosDaCasa(limpo, casa.id, SEMANA_DO_SEED)).semanas).toBe(0)
    expect(await lerResultadosDaCasa(limpo, casa.id)).toEqual([])
    await limpo.close()
  })
})
