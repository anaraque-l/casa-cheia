/**
 * A checagem de partida, agora ligada.
 *
 * `lib/ambiente.ts` existe desde o bloco 0 e diz, no proprio comentario, que
 * esta ali para o app nao subir mudo com variavel faltando. A auditoria de
 * 07/12/2026 mediu que `lerAmbiente` nao era chamada em lugar nenhum do app:
 * so nos testes. O schema estava certo e nunca rodava.
 *
 * `register` e o unico lugar do Next que roda uma vez por instancia do
 * servidor e termina antes de o servidor atender o primeiro pedido
 * (`node_modules/next/dist/docs/app/api-reference/file-conventions/instrumentation.md`).
 * E por isso que a conferencia mora aqui e nao num layout: no layout ela
 * rodaria por pedido, e um pedido que nao chega a tela nenhuma passaria.
 *
 * Deixar o erro subir e deliberado. Faltando o sal, toda escrita publica era
 * barrada com `fora_do_ar` e o link ficava navegavel com os botoes mudos;
 * faltando a chave do provedor, a casa nova nascia no texto reserva e nada
 * dizia. Falhar alto na partida troca um defeito calado por uma mensagem que
 * nomeia a variavel.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return

  const { lerAmbiente } = await import('./lib/ambiente')
  lerAmbiente()
}
