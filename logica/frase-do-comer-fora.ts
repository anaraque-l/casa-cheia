// logica/frase-do-comer-fora.ts — o que a tela diz depois que a ação foi ao Comer Fora
//
// Fica aqui, e não em `lib/comer-fora/`, porque quem importa isto é componente
// de cliente: o resto do `lib/comer-fora/` puxa `node:crypto` da assinatura, e
// nada disso tem o que fazer no navegador.
//
// A frase só existe para o dono ver que a aprovação dele saiu da tela e virou
// ação na plataforma. Quando não houve publicação nenhuma — sem segredo
// configurado, cartão sem parâmetro, decisão que não publica — a tela não diz
// nada: silêncio, não erro.
//
// Sem número na frase: o limite da plataforma é valor do simulador, e número em
// tela do dono só entra com a origem junto.

// Só o tipo entra daqui: `import type` some na compilação, então o
// `node:crypto` da assinatura não vai parar no navegador.
import type { RelatoDaPublicacao } from '@/lib/comer-fora/fio'

export type PublicacaoNaTela =
  | 'publicada'
  | 'repetida'
  | 'beneficio_acima_do_teto'
  | 'cartela_longa_demais'
  | 'tiragem_acima_do_teto'

/**
 * O que o relato do fio vira na tela. `null` é silêncio: não houve publicação
 * nenhuma, e o dono não tem o que saber — a decisão dele está gravada igual.
 */
export function estadoDaPublicacao(relato: RelatoDaPublicacao): PublicacaoNaTela | null {
  if (!relato.publicou) return null
  // A recusa da plataforma vem antes da repetição: é o que muda a vida do dono.
  if (relato.recusa) return relato.recusa
  return relato.repetida ? 'repetida' : 'publicada'
}

export function fraseDoComerFora(estado: PublicacaoNaTela): string {
  switch (estado) {
    case 'publicada':
      return 'Pronto: esta ação já está valendo no Comer Fora.'
    case 'repetida':
      return 'Esta ação já estava valendo no Comer Fora.'
    case 'beneficio_acima_do_teto':
      return 'O Comer Fora não publicou esta ação: o benefício está acima do limite.'
    case 'cartela_longa_demais':
      return 'O Comer Fora não publicou esta ação: a cartela está mais longa que o limite.'
    case 'tiragem_acima_do_teto':
      return 'O Comer Fora não publicou esta ação: a tiragem está acima do limite.'
  }
}
