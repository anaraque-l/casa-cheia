import type { NumeroNomeado } from '../../../lib/motor/tipos'
import type { Oportunidade } from '../../../lib/agente/oportunidade'
import type { CartaoDaSemana, FichaNaTela } from '../../../contratos/semana'
import { DEGRAU_PARA_O_DONO } from '../../../logica/oportunidade-do-cartao'
import { Evidencias } from '../../semana/Evidencias/Evidencias'
import { Indicador } from '../../semana/Indicador/Indicador'

export type SaibaMaisProps = {
  casaId: string
  cartao: CartaoDaSemana
  /** As seis respostas, de `oportunidadeDaAcao`. */
  oportunidade: Oportunidade
  /** Já resolvidas e no texto do dono, por `fichasDoCartao`. */
  fichas: readonly FichaNaTela[]
  /** O pior caso que o cartão mostra antes do botão, quando ele existe. */
  piorCaso: NumeroNomeado | undefined
}

/** Quantos números grandes o primeiro passo mostra. O resto vira lista. */
const NUMEROS_EM_DESTAQUE = 3

/**
 * O "Entender esta ação": seis passos numerados, cada um com uma frase e, quando
 * houver, um número grande. É o formato das peças do iFood, pensado para o
 * dono do restaurante, não para quem audita o sistema.
 *
 * Duas ordens aqui são exigência, e não desenho:
 *
 * 1. **A força da evidência vem antes do número do impacto.** Quem lê tem que
 *    saber quanto aquele número pesa antes de ler o número. Por isso os
 *    números de impacto não aparecem no passo 1, só no 5, depois da força.
 * 2. **O pior caso vem antes de qualquer outro número de impacto.**
 *
 * Nenhum número é escrito aqui: tudo é `formatado`, do motor. Aprovar,
 * ajustar e recusar continuam no cartão, na tela da semana.
 */
export function SaibaMais({ casaId, cartao, oportunidade, fichas, piorCaso }: SaibaMaisProps) {
  const { oQueVimos, dados, porQueImporta, acao, impacto, comoMedir } = oportunidade

  const outrosDoImpacto = impacto.numeros.filter((n) => n.nome !== piorCaso?.nome)
  const nomesDoImpacto = new Set([
    ...impacto.numeros.map((n) => n.nome),
    ...(piorCaso ? [piorCaso.nome] : []),
  ])
  const dadosDaCasa = dados.filter((d) => !nomesDoImpacto.has(d.nome))
  const emDestaque = dadosDaCasa.slice(0, NUMEROS_EM_DESTAQUE)
  const restantes = dadosDaCasa.slice(NUMEROS_EM_DESTAQUE)
  const semNumeroDeImpacto = !piorCaso && outrosDoImpacto.length === 0
  const semana = `/casa/${casaId}`

  return (
    <main className="cc-envelope cc-corpo">
      <p>
        <a className="cc-link-texto" href={semana}>
          Voltar para a sua semana
        </a>
      </p>

      <div className="cc-titulo-da-tela">
        <span className="cc-etiqueta cc-etiqueta--rosa">{cartao.etiqueta}</span>
        <h2 id="saiba-mais">Entender esta ação</h2>
        <p className="cc-sub">
          Em seis passos: o que vimos na sua casa, por que isso importa, o que fazer e como
          você vai saber se deu certo.
        </p>
      </div>

      <div className="cc-moldura">
        <section className="cc-cartao" aria-labelledby="saiba-mais">
          <ol className="cc-trilha">
            <li className="cc-etapa">
              <span className="cc-etapa-n" aria-hidden="true">1</span>
              <div className="cc-etapa-corpo">
                <h3>O que vimos</h3>
                {oQueVimos.titulo ? <p><b>{oQueVimos.titulo}</b></p> : null}
                <p>{oQueVimos.frase}</p>
                {emDestaque.length > 0 ? (
                  <div className="cc-indicadores">
                    {emDestaque.map((d) => (
                      <Indicador key={d.nome} numero={d} />
                    ))}
                  </div>
                ) : null}
                {restantes.length > 0 ? (
                  <ul className="cc-lista-limpa">
                    {restantes.map((d) => (
                      <li key={d.nome}>
                        <b>{d.formatado}</b> {d.rotulo}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="cc-sub">
                  Sugestão da Casinha, a IA do Casa Cheia, com números calculados a partir de dados simulados de
                  uma casa de exemplo.
                </p>
              </div>
            </li>

            <li className="cc-etapa">
              <span className="cc-etapa-n" aria-hidden="true">2</span>
              <div className="cc-etapa-corpo">
                <h3>Por que importa</h3>
                <p>{porQueImporta}</p>
              </div>
            </li>

            <li className="cc-etapa">
              <span className="cc-etapa-n" aria-hidden="true">3</span>
              <div className="cc-etapa-corpo">
                <h3>De onde vem essa sugestão</h3>
                <p>{cartao.regraDoMotor}</p>
                <Evidencias fichas={fichas} />
              </div>
            </li>

            <li className="cc-etapa">
              <span className="cc-etapa-n" aria-hidden="true">4</span>
              <div className="cc-etapa-corpo">
                <h3>O que fazer</h3>
                <p>{acao.texto}</p>
                <p>{acao.quemDecide}</p>
                <p>
                  <a className="cc-link-texto" href={semana}>
                    Decidir na sua semana
                  </a>
                </p>
              </div>
            </li>

            <li className="cc-etapa">
              <span className="cc-etapa-n" aria-hidden="true">5</span>
              <div className="cc-etapa-corpo">
                <h3>O que esperar</h3>
                <p>
                  <span className="cc-degrau">Força da evidência</span>{' '}
                  {DEGRAU_PARA_O_DONO[impacto.degrau]}
                </p>
                {piorCaso || outrosDoImpacto.length > 0 ? (
                  <div className="cc-indicadores">
                    {piorCaso ? (
                      <Indicador
                        numero={piorCaso}
                        leitura="Se nenhum cliente a mais vier, é o máximo que a semana custa."
                        alerta
                      />
                    ) : null}
                    {outrosDoImpacto.map((n) => (
                      <Indicador key={n.nome} numero={n} />
                    ))}
                  </div>
                ) : null}
                {semNumeroDeImpacto ? (
                  <p>
                    Ainda não há número de resultado para a sua casa. O Casa Cheia prefere dizer
                    isso a prometer o que nenhuma medida sustenta.
                  </p>
                ) : (
                  <p className="cc-sub">São contas, não previsão.</p>
                )}
              </div>
            </li>

            <li className="cc-etapa">
              <span className="cc-etapa-n" aria-hidden="true">6</span>
              <div className="cc-etapa-corpo">
                <h3>Como você vai saber</h3>
                <p>
                  <b>O que olhar:</b> {comoMedir.metrica}.
                </p>
                <p>
                  <b>Quando:</b> {comoMedir.quando}.
                </p>
                <p>
                  <a className="cc-link-texto" href={`${semana}/resultados`}>
                    Ver em Resultados
                  </a>
                </p>
              </div>
            </li>
          </ol>
        </section>
      </div>
    </main>
  )
}
