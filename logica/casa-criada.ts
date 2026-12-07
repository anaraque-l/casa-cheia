// logica/casa-criada.ts — o que a tela e o banco combinam sobre a casa criada na entrada
//
// Fica fora de `lib/db/cadastro.ts` porque a tela, no navegador, também
// precisa destes nomes, e o cadastro puxa o banco e o agente.

/** Começo do slug de toda casa criada na tela de entrada. As de exemplo não o têm. */
export const PREFIXO_DA_CASA_CRIADA = 'nova-'

/**
 * O cookie que diz qual casa criada é deste navegador. Só ele abre as telas
 * dela: quem tem o link e não tem o cookie não vê a casa de outra pessoa.
 */
export const COOKIE_MINHA_CASA = 'casa-cheia-minha-casa'

/** Uma semana. O "recomeçar" e o "Apagar meus dados" apagam a casa e o cookie antes disso. */
export const VALIDADE_DO_COOKIE_EM_SEGUNDOS = 7 * 24 * 60 * 60

export function ehCasaCriada(slug: string): boolean {
  return slug.startsWith(PREFIXO_DA_CASA_CRIADA)
}
