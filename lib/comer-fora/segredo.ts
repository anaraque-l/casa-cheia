// lib/comer-fora/segredo.ts
//
// De onde as rotas tiram o segredo do HMAC. Fonte da verdade:
// docs/spec-api-conexao-comer-fora.md §9.
//
// `SEGREDO_COMER_FORA` **não** entra em `lib/ambiente.ts` de propósito:
// faltando, as três rotas respondem 503 e nada mais acontece, mas o resto da
// aplicação sobe igual. Esta API é um anexo da demonstração, não uma
// dependência das telas — fazer a partida falhar por causa dela seria derrubar
// o link por um anexo.

/** O mesmo mínimo de `SAL_LIMITE_USO`: segredo curto devolve HMAC fraco que passa despercebido. */
export const MINIMO_DO_SEGREDO = 16

export type Segredo = { tem: true; valor: string } | { tem: false; motivo: string }

export function segredoDoAmbiente(bruto: Record<string, string | undefined>): Segredo {
  const valor = bruto.SEGREDO_COMER_FORA?.trim()
  if (!valor) {
    return { tem: false, motivo: 'o simulador do Comer Fora precisa de SEGREDO_COMER_FORA para assinar' }
  }
  if (valor.length < MINIMO_DO_SEGREDO) {
    return {
      tem: false,
      motivo: `SEGREDO_COMER_FORA precisa de pelo menos ${MINIMO_DO_SEGREDO} caracteres`,
    }
  }
  return { tem: true, valor }
}
