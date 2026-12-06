import type { FichaNaTela } from '../../../contratos/semana'

/**
 * A lista de evidências de uma ação, no texto do dono. A mesma no cartão
 * ("Por que estou vendo isso") e no "Entender esta ação".
 *
 * O peso vem antes da afirmação, e não como nota de rodapé: quem lê precisa
 * saber se é estudo, regra do programa ou hipótese antes de ler o conteúdo. E
 * o que a evidência não garante fica junto dela, nunca escondido.
 */
export function Evidencias({ fichas }: { fichas: readonly FichaNaTela[] }) {
  if (fichas.length === 0) return null
  return (
    <ul className="cc-lista-limpa cc-evidencias">
      {fichas.map((ficha) => (
        <li key={ficha.id}>
          <span className="cc-degrau">{ficha.degrau}</span>
          <p>{ficha.afirmacao}</p>
          <p className="cc-sub">
            <b>O que isso não garante:</b> {ficha.limite}
          </p>
          {ficha.fonte ? <p className="cc-sub">Fonte: {ficha.fonte}</p> : null}
        </li>
      ))}
    </ul>
  )
}
