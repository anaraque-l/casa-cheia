import { RodapeDadosSinteticos } from './rodape-dados-sinteticos'

// Pagina de bloco 0: existe para o deploy vazio abrir numa aba anonima, que e o
// criterio de aceitacao do bloco. As quatro telas da §1 da spec entram nos
// blocos 4 a 7, e o front vem do Lovable (veja prompt-lovable-front.md).
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Casa Cheia</h1>
      <p className="text-balance text-lg text-black/70 dark:text-white/70">
        Copiloto de salao para o Comer Fora. Responde quanto de gente nova o beneficio
        trouxe, e mostra o nivel de evidencia ao lado de cada numero.
      </p>
      <p className="text-sm text-black/60 dark:text-white/60">
        Esqueleto no ar. As telas de perfil, grade do dia, resultado e material de salao
        entram nos blocos seguintes.
      </p>
      <RodapeDadosSinteticos />
    </main>
  )
}
