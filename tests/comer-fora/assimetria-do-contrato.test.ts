// A assimetria entre as duas portas do simulador, escrita onde não se perde.
//
// Medido em produção em 07/12/2026 (`docs/e2e-producao-2026-12-07.md` §3.3):
// `/eventos` confere HMAC de entrada e `/acoes` não confere nada. A spec explica
// por que o **id** sai de HMAC (§6) — para não ser adivinhável a partir do slug —
// e isso protege leitura. Sobre proteger **escrita** não há linha nenhuma.
//
// Por que a assimetria existe de verdade, e não é descuido: o segredo aqui é
// compartilhado entre os dois lados do mesmo simulador. `/acoes` conferindo
// assinatura provaria apenas que quem chamou leu o mesmo `.env` — autenticação
// de integração é o que um simulador não consegue encenar com credencial que ele
// mesmo distribui. Numa integração real quem autentica é a plataforma, com
// credencial que ela emite e que o Casa Cheia nunca escolhe.
//
// O alcance, por isso, é contido: um `Map` em memória que morre com o processo,
// sem dado pessoal, sem escrita no banco e sem chamada de saída (spec §10). A
// escrita do produto é outra porta, a server action com `comLimiteDoLink`.
//
// **O segundo bloco é caracterização, não obrigação.** Ele registra um limite de
// escopo. Quem fechar a porta — mesmo `conferirAssinatura` e mesmo cabeçalho de
// `/eventos`, antes do parse — deve APAGAR aquele bloco e atualizar o §3.3 do
// laudo, não fazer o código caber nele.

import { describe, expect, it } from 'vitest'

import { assinarCorpo } from '../../lib/comer-fora/assinatura'
import { receberEventos } from '../../lib/comer-fora/eventos'
import { publicarAcao } from '../../lib/comer-fora/publicar'
import { repositorioEmMemoria } from '../../lib/comer-fora/repositorio'

const SEGREDO = 'segredo-de-teste-do-comer-fora'
const AGORA = new Date('2026-12-07T12:00:00.000Z')

function contexto() {
  return { repositorio: repositorioEmMemoria(), segredo: SEGREDO, agora: AGORA }
}

const CUPOM = {
  slug: 'casa-cheia-exemplo',
  ordem: 1,
  tipo: 'cupom_em_horario',
  parametros: {
    tipo: 'cupom',
    valor: 12,
    minimoPedido: 40,
    tetoResgatesSemana: 60,
    validadeDias: 14,
    periodo: 'jantar',
    diasSemana: [2, 3],
  },
  chaveDeIdempotencia: 'assimetria-do-contrato-01',
}

describe('/eventos: a porta que a assinatura guarda', () => {
  it('recusa pacote sem assinatura', async () => {
    const r = await receberEventos({
      ...contexto(),
      corpoCru: JSON.stringify({ acaoId: 'acao_000000000000', dias: [] }),
      assinatura: null,
    })

    expect(r.ok).toBe(false)
    expect(r).toMatchObject({ erro: 'assinatura_invalida' })
  })

  it('recusa pacote com assinatura de outro segredo', async () => {
    const corpoCru = JSON.stringify({ acaoId: 'acao_000000000000', dias: [] })
    const r = await receberEventos({
      ...contexto(),
      corpoCru,
      assinatura: assinarCorpo('outro-segredo-qualquer-16', corpoCru),
    })

    expect(r.ok).toBe(false)
    expect(r).toMatchObject({ erro: 'assinatura_invalida' })
  })

  it('confere a assinatura ANTES de ler o corpo', async () => {
    // Esta é a garantia que vale: corpo que nem é JSON, sem assinatura, sai como
    // assinatura inválida — nunca como corpo inválido. Quem não assina não chega
    // a fazer o servidor parsear nada. Medido em produção: dá 401, não 400.
    const r = await receberEventos({
      ...contexto(),
      corpoCru: 'isto-nao-e-json{{{',
      assinatura: null,
    })

    expect(r).toMatchObject({ erro: 'assinatura_invalida' })
    expect(r).not.toMatchObject({ erro: 'pacote_invalido' })
  })
})

describe('/acoes: o limite de escopo, registrado (caracterização)', () => {
  it('publica sem receber assinatura nenhuma de quem chama', async () => {
    // `publicarAcao` não tem parâmetro de assinatura: não há o que conferir.
    // O segredo entra só para derivar o id, não para autorizar a chamada.
    const r = await publicarAcao(contexto(), CUPOM)

    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.acao.id).toMatch(/^acao_[0-9a-f]{12}$/)
  })

  it('guarda o que foi publicado, então a escrita sem porteiro tem efeito', async () => {
    // O efeito é real dentro do armazém — não é um no-op silencioso. É por isso
    // que o limite fica escrito em vez de subentendido.
    const ctx = contexto()
    const r = await publicarAcao(ctx, CUPOM)
    expect(r.ok).toBe(true)
    if (!r.ok) return

    await expect(ctx.repositorio.porId(r.acao.id)).resolves.toMatchObject({ id: r.acao.id })
  })

  it('o alcance morre com o armazém: outro repositório não enxerga nada', async () => {
    // A contenção, provada e não afirmada: o estado é do `Map`, e um armazém novo
    // nasce vazio. Nada atravessa para o banco do produto.
    const r = await publicarAcao(contexto(), CUPOM)
    expect(r.ok).toBe(true)
    if (!r.ok) return

    await expect(repositorioEmMemoria().porId(r.acao.id)).resolves.toBeNull()
  })
})
