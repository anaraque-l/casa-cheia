// lib/comer-fora/repositorio.ts
//
// Onde o estado da conexão simulada mora. Fonte da verdade:
// docs/spec-api-conexao-comer-fora.md §8.
//
// A interface tem quatro métodos de propósito: ela é pequena o bastante para
// ser reimplementada contra a Neon sem tocar nas rotas, no dia em que houver
// migration para isso. **Hoje não há, e não se cria migration neste
// repositório sem o "pode" da Ana** — por isso a única implementação é em
// memória.
//
// O custo está declarado na spec: o estado morre com o processo, e em
// ambiente serverless cada instância tem o seu.

import type { AcaoPublicada, LinhaDeEvento } from './tipos'

export type Repositorio = {
  porId(id: string): Promise<AcaoPublicada | null>
  /** A chave de idempotência é por casa: a mesma palavra em casas diferentes é outra intenção. */
  porChave(slug: string, chave: string): Promise<AcaoPublicada | null>
  guardar(acao: AcaoPublicada): Promise<void>
  guardarEventos(acaoId: string, dias: LinhaDeEvento[]): Promise<void>
}

/**
 * Implementação em memória. Cada chamada cria um armazém novo — nos testes é
 * o que garante que um caso não enxergue a ação do outro.
 */
export function repositorioEmMemoria(): Repositorio {
  const acoes = new Map<string, AcaoPublicada>()
  const porChave = new Map<string, string>()
  const eventos = new Map<string, LinhaDeEvento[]>()

  return {
    async porId(id) {
      return acoes.get(id) ?? null
    },
    async porChave(slug, chave) {
      const id = porChave.get(`${slug}|${chave}`)
      return id ? (acoes.get(id) ?? null) : null
    },
    async guardar(acao) {
      acoes.set(acao.id, acao)
      porChave.set(`${acao.slug}|${acao.chaveDeIdempotencia}`, acao.id)
    },
    async guardarEventos(acaoId, dias) {
      // Substitui, não soma: o pacote é o estado da semana inteira, e um
      // reenvio do mesmo pacote não pode dobrar as contagens.
      eventos.set(acaoId, dias)
    },
  }
}

/**
 * O armazém que as rotas usam, um por processo. Fica aqui, e não dentro de
 * cada rota, porque as três rotas precisam enxergar as mesmas ações.
 */
let compartilhado: Repositorio | null = null

export function repositorioDoProcesso(): Repositorio {
  compartilhado ??= repositorioEmMemoria()
  return compartilhado
}
