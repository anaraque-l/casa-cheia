// logica/casa-criada.ts — o que a tela e o banco combinam sobre a casa criada na entrada
//
// Fica fora de `lib/db/cadastro.ts` porque a tela, no navegador, também
// precisa destes dois nomes, e o cadastro puxa o banco e o agente.

/** Começo do slug de toda casa criada na tela de entrada. As de exemplo não o têm. */
export const PREFIXO_DA_CASA_CRIADA = 'nova-'

/** Onde a aba guarda o atalho para a casa que a pessoa criou. */
export const CHAVE_MINHA_CASA = 'casa-cheia:minha-casa'
