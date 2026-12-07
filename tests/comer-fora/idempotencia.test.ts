// A idempotência: publicar duas vezes significaria dois cupons para a mesma
// semana, e isso é dinheiro do restaurante.

import { describe, expect, it } from 'vitest'

import { identificadorDaAcao } from '../../lib/comer-fora/assinatura'
import { publicarAcao } from '../../lib/comer-fora/publicar'
import { repositorioEmMemoria } from '../../lib/comer-fora/repositorio'

const SEGREDO = 'segredo-de-teste-do-comer-fora'
const AGORA = new Date('2026-12-07T12:00:00.000Z')

const CUPOM = {
  slug: 'casa-cheia-exemplo',
  ordem: 1,
  tipo: 'cupom_em_horario' as const,
  parametros: { tipo: 'cupom' as const, valor: 12, minimoPedido: 40, tetoResgatesSemana: 60, validadeDias: 14, periodo: 'jantar' as const, diasSemana: [2, 3] },
  chaveDeIdempotencia: 'casa-cheia-exemplo-2026-W49-1',
}

describe('a mesma chave não cria duas ações', () => {
  it('devolve a mesma ação, com repetida: true', async () => {
    const ctx = { repositorio: repositorioEmMemoria(), segredo: SEGREDO, agora: AGORA }

    const primeira = await publicarAcao(ctx, CUPOM)
    const segunda = await publicarAcao(
      { ...ctx, agora: new Date('2026-12-07T18:00:00.000Z') },
      CUPOM
    )

    if (!primeira.ok || !segunda.ok) throw new Error('as duas publicações deveriam dar certo')
    expect(primeira.repetida).toBe(false)
    expect(segunda.repetida).toBe(true)
    expect(segunda.acao.id).toBe(primeira.acao.id)
    // A janela é a da primeira publicação, não a do relógio da segunda.
    expect(segunda.acao.janela).toEqual(primeira.acao.janela)
  })

  it('recusa com chave_ja_usada quando os parâmetros mudam', async () => {
    const ctx = { repositorio: repositorioEmMemoria(), segredo: SEGREDO, agora: AGORA }
    await publicarAcao(ctx, CUPOM)

    const outra = await publicarAcao(ctx, {
      ...CUPOM,
      parametros: { ...CUPOM.parametros, valor: 25 },
    })
    expect(outra.ok).toBe(false)
    if (!outra.ok) expect(outra.erro).toBe('chave_ja_usada')
  })

  it('separa a mesma chave em casas diferentes', async () => {
    const ctx = { repositorio: repositorioEmMemoria(), segredo: SEGREDO, agora: AGORA }
    const uma = await publicarAcao(ctx, CUPOM)
    const outra = await publicarAcao(ctx, { ...CUPOM, slug: 'outra-casa' })
    if (!uma.ok || !outra.ok) throw new Error('as duas publicações deveriam dar certo')
    expect(outra.acao.id).not.toBe(uma.acao.id)
  })
})

describe('o identificador da ação', () => {
  it('é derivado do pedido, não sorteado', () => {
    expect(identificadorDaAcao(SEGREDO, CUPOM)).toBe(identificadorDaAcao(SEGREDO, CUPOM))
  })

  it('não carrega o slug em claro', () => {
    const id = identificadorDaAcao(SEGREDO, CUPOM)
    expect(id).toMatch(/^acao_[0-9a-f]{12}$/)
    expect(id).not.toContain(CUPOM.slug)
  })

  it('muda com o segredo, para não ser adivinhável a partir do slug', () => {
    expect(identificadorDaAcao('outro-segredo-de-teste', CUPOM)).not.toBe(
      identificadorDaAcao(SEGREDO, CUPOM)
    )
  })
})
