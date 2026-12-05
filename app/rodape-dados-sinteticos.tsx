/**
 * Rodape obrigatorio em toda tela que mostra numero (§6.2 da spec).
 *
 * Fica num componente proprio porque o teste de componente do bloco 4 cobre as
 * quatro telas por ele, e porque a frase nao pode divergir entre telas.
 */
export function RodapeDadosSinteticos() {
  return (
    <footer className="mt-auto border-t border-black/10 pt-4 text-xs text-black/60 dark:border-white/15 dark:text-white/60">
      Dados sinteticos, gerados com semente fixa para esta demonstracao. Nenhum numero
      aqui vem de restaurante real.
    </footer>
  )
}
