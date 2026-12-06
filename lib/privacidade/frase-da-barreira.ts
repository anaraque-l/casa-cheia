// lib/privacidade/frase-da-barreira.ts — o que a tela diz quando a escrita foi barrada
//
// Fica fora de `guarda-escrita.ts` porque a tela (componente de cliente) importa
// isto, e o guarda puxa o `node:crypto` do contador.

export type MotivoDaBarreira = 'muitas_tentativas' | 'fora_do_ar'

export function fraseDaBarreira(motivo: MotivoDaBarreira): string {
  return motivo === 'muitas_tentativas'
    ? 'Muitas tentativas agora. Tente de novo mais tarde.'
    : 'Não deu para salvar agora. Tente de novo mais tarde.'
}
