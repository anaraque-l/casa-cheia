import type { NumeroNomeado } from '../../../lib/motor/tipos'
import type { CartaoDaSemana, FichaNaTela } from '../../../contratos/semana'
import { Evidencias } from '../Evidencias/Evidencias'
import {
  rotuloDaDecisao,
  type EstadoDaDecisao,
} from '../../../logica/decisao-da-acao'
import { fraseDoAjuste } from '../../../logica/ajuste-gravado'

export type CartaoDaAcaoProps = {
  cartao: CartaoDaSemana
  /** Já resolvidas contra a base do agente por `fichasDoCartao`. */
  fichas: readonly FichaNaTela[]
  numeros: Record<string, NumeroNomeado>
  estado: EstadoDaDecisao
  casaId: string
  aoAprovar: () => void
  aoAjustar: () => void
  aoRecusar: () => void
  aoDesfazer: () => void
}

/**
 * Um dos três cartões da semana (tela 2 da proposta).
 *
 * Três coisas aqui são exigência da spec, e não escolha de desenho:
 *
 * 1. **"Por que estou vendo isso"** (§7.3) traz a frente, a regra do motor que
 *    a elegeu — texto fixo, nunca escrito pela IA — e cada ficha com fonte e
 *    limite. Limite junto da afirmação, e não escondido: a ficha serve de
 *    ponto de partida, nunca de previsão para a casa.
 * 2. **O pior caso `−T·c` aparece ANTES do botão de aprovar** (§7.2). Antes,
 *    não ao lado e não depois: quem decide tem que ter lido o pior caso para
 *    chegar no botão.
 * 3. **Desfazer** (§7.3): a decisão volta para pendente enquanto nada saiu
 *    pelo Comer Fora.
 *
 * O componente não formata número: ele lê `numeros[chave].formatado`, que veio
 * de `formatarPtBr` no motor.
 */
export function CartaoDaAcao({
  cartao,
  fichas,
  numeros,
  estado,
  casaId,
  aoAprovar,
  aoAjustar,
  aoRecusar,
  aoDesfazer,
}: CartaoDaAcaoProps) {
  const idTitulo = `acao-${cartao.ordem}`
  const piorCaso = cartao.chavePiorCaso ? numeros[cartao.chavePiorCaso] : undefined
  const citados = cartao.numerosCitados
    .map((chave) => numeros[chave])
    .filter((n): n is NumeroNomeado => Boolean(n))
  const decidida = estado.decisao !== 'pendente'
  // Ajuste gravado: o cartão mostra o que o dono montou, e o pior caso passa a
  // ser o dele. Ao desfazer, volta a proposta da IA.
  const ajuste = estado.decisao === 'ajustada' ? (cartao.ajusteGravado ?? null) : null
  const piorCasoNaTela = ajuste ? (cartao.piorCasoDoAjuste ?? null) : (piorCaso?.formatado ?? null)

  return (
    <div className="cc-moldura">
      <section className="cc-cartao" aria-labelledby={idTitulo}>
        <span className="cc-etiqueta cc-etiqueta--rosa">{cartao.etiqueta}</span>
        <h3 id={idTitulo}>{cartao.tituloDoCartao}</h3>
        <p>{cartao.fraseAbertura}</p>
        <span className="cc-ia">
          {cartao.autonomia === 'ia_sozinha'
            ? 'Sugestão da Casinha, a IA do Casa Cheia · revise antes de usar'
            : 'Sugestão da Casinha, a IA do Casa Cheia · números da sua casa · a decisão é sua'}
        </span>

        <details className="cc-detalhe">
          <summary>Por que estou vendo isso</summary>
          <p>
            <b>Por que esta ação apareceu:</b> {cartao.regraDoMotor}
          </p>
          {citados.length > 0 ? (
            <ul>
              {citados.map((n) => (
                <li key={n.nome}>
                  <b>{n.formatado}</b> {n.rotulo}
                </li>
              ))}
            </ul>
          ) : null}
          <Evidencias fichas={fichas} />
        </details>

        <a className="cc-link-texto" href={`/casa/${casaId}/acao/${cartao.ordem}`}>
          Entender esta ação
        </a>

        {ajuste ? (
          <p className="cc-conta">
            <span>
              <b>{fraseDoAjuste(ajuste)}</b>
            </span>
          </p>
        ) : null}

        {piorCasoNaTela ? (
          <p className="cc-conta">
            <span>
              <b>Se der errado: {piorCasoNaTela} na semana.</b> É quanto custa se todos
              os cupons forem usados por quem viria de qualquer jeito. É conta, não previsão.
            </span>
          </p>
        ) : null}

        {estado.esperandoConfirmacao ? (
          <p className="cc-conta" role="alert">
            <span>
              Este benefício custa mais que a parte do ticket que você definiu como
              confortável. Clique em aprovar de novo para confirmar.
            </span>
          </p>
        ) : null}

        {decidida ? (
          <p className="cc-etiqueta cc-etiqueta--verde">{rotuloDaDecisao(estado.decisao)}</p>
        ) : null}

        <div className="cc-linha-botoes">
          {decidida ? (
            <button className="cc-btn cc-btn--leve" type="button" onClick={aoDesfazer}>
              Desfazer
            </button>
          ) : (
            <>
              <button className="cc-btn cc-btn--cheio" type="button" onClick={aoAprovar}>
                {estado.esperandoConfirmacao ? 'Confirmar e aprovar' : 'Aprovar'}
              </button>
              {cartao.destinoDoAjuste ? (
                <a
                  className="cc-btn cc-btn--vazio"
                  href={`/casa/${casaId}/${cartao.destinoDoAjuste}?acao=${cartao.ordem}`}
                  onClick={aoAjustar}
                >
                  Ajustar
                </a>
              ) : null}
              <button className="cc-btn cc-btn--leve" type="button" onClick={aoRecusar}>
                Agora não
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
