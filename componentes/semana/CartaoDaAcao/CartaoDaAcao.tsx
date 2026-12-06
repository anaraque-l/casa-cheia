import type { NumeroNomeado } from '../../../lib/motor/tipos'
import type { CartaoDaSemana, FichaNaTela } from '../../../contratos/semana'
import {
  rotuloDaDecisao,
  type EstadoDaDecisao,
} from '../../../logica/decisao-da-acao'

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

const NOME_DA_FRENTE: Readonly<Record<CartaoDaSemana['frente'], string>> = {
  cartela: 'cartela',
  horario_vazio: 'horário vazio',
  salao: 'salão',
  retorno: 'retorno de um benefício',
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

  return (
    <div className="cc-moldura">
      <section className="cc-cartao" aria-labelledby={idTitulo}>
        <span className="cc-etiqueta cc-etiqueta--rosa">{cartao.etiqueta}</span>
        <h3 id={idTitulo}>{cartao.tituloDoCartao}</h3>
        <p>{cartao.fraseAbertura}</p>
        <span className="cc-ia">
          {cartao.autonomia === 'ia_sozinha'
            ? 'Sugestão escrita por IA · revise antes de usar'
            : 'Sugestão escrita por IA · números calculados com os dados da casa · a decisão é sua'}
        </span>

        <details className="cc-detalhe">
          <summary>Por que estou vendo isso</summary>
          <p>
            <b>Frente:</b> {NOME_DA_FRENTE[cartao.frente]}.
          </p>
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
          <ul>
            {fichas.map((ficha) => (
              <li key={ficha.id}>
                {/* O degrau vem antes da afirmação, e não como nota de rodapé:
                    quem lê precisa saber o peso antes de ler o conteúdo. */}
                <span className="cc-degrau">{ficha.degrau}</span>{' '}
                <b>{ficha.id}:</b> {ficha.afirmacao}
                <br />
                <b>Fonte:</b> {ficha.fonte}
                <br />
                <b>O que esta evidência não permite afirmar:</b> {ficha.limite}
              </li>
            ))}
          </ul>
        </details>

        <a className="cc-link-texto" href={`/casa/${casaId}/acao/${cartao.ordem}`}>
          Entender esta ação
        </a>

        {piorCaso ? (
          <p className="cc-conta">
            <span>
              <b>Pior caso desta semana: {piorCaso.formatado}</b> — é o teto de resgates
              vezes o custo de cada um, se nenhum resgate for visita a mais. A faixa e o
              cenário são conta, não previsão.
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
                  href={`/casa/${casaId}/${cartao.destinoDoAjuste}`}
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
