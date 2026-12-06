import type { NumeroNomeado } from '../../../lib/motor/tipos'
import type { Oportunidade } from '../../../lib/agente/oportunidade'
import type { CartaoDaSemana, FichaNaTela } from '../../../contratos/semana'

export type SaibaMaisProps = {
  casaId: string
  cartao: CartaoDaSemana
  /** As seis respostas, de `oportunidadeDaAcao`. */
  oportunidade: Oportunidade
  /** Já resolvidas contra a base do agente por `fichasDoCartao`. */
  fichas: readonly FichaNaTela[]
  /** O pior caso que o cartão mostra antes do botão, quando ele existe. */
  piorCaso: NumeroNomeado | undefined
}

/**
 * O "saiba mais" de uma ação da semana: as seis perguntas, na ordem em que o
 * Casa Cheia as respondeu antes de mostrar o cartão.
 *
 * Duas ordens aqui são exigência, e não desenho:
 *
 * 1. **O degrau da evidência vem antes do número do impacto.** Quem lê tem que
 *    saber quanto aquele número pesa antes de ler o número. Por isso os
 *    números de impacto não aparecem na seção 2: aparecem só na 5, depois do
 *    degrau.
 * 2. **O pior caso vem antes de qualquer melhor caso.** O contrato já ordena o
 *    impacto assim; o pior caso do cartão, quando existe, vem primeiro mesmo
 *    que o degrau não tenha outros números.
 *
 * Nenhum número é escrito aqui: tudo é `formatado`, do motor. Nenhum texto é
 * do modelo além do título e da frase do cartão, que já passaram nas travas.
 * Aprovar, ajustar e recusar continuam no cartão, na tela da semana.
 */
export function SaibaMais({ casaId, cartao, oportunidade, fichas, piorCaso }: SaibaMaisProps) {
  const { oQueVimos, dados, comoConcluimos, porQueImporta, acao, impacto, comoMedir } =
    oportunidade

  const impactoSemPiorCaso = impacto.numeros.filter((n) => n.nome !== piorCaso?.nome)
  const nomesDoImpacto = new Set([
    ...impacto.numeros.map((n) => n.nome),
    ...(piorCaso ? [piorCaso.nome] : []),
  ])
  const dadosDaCasa = dados.filter((d) => !nomesDoImpacto.has(d.nome))
  const semNumeroDeImpacto = !piorCaso && impactoSemPiorCaso.length === 0
  const semana = `/casa/${casaId}`

  return (
    <main className="cc-envelope cc-corpo">
      <p>
        <a className="cc-link-texto" href={semana}>
          Voltar para a sua semana
        </a>
      </p>

      <div>
        <span className="cc-etiqueta cc-etiqueta--rosa">{cartao.etiqueta}</span>
        <h2 id="saiba-mais">Entender esta ação</h2>
        <p className="cc-sub">
          Seis perguntas, na ordem em que o Casa Cheia respondeu antes de mostrar o cartão:
          o que viu, em que dados se apoiou, por que isso importa, o que fazer e como saber
          se deu certo.
        </p>
      </div>

      <div className="cc-moldura">
        <section className="cc-cartao" aria-labelledby="sm-vimos">
          <h3 id="sm-vimos">1. O que vimos</h3>
          {oQueVimos.titulo ? (
            <p>
              <b>{oQueVimos.titulo}</b>
            </p>
          ) : null}
          <p>{oQueVimos.frase}</p>
          <span className="cc-ia">Resumo escrito por IA · números calculados com os dados da casa</span>
        </section>
      </div>

      <div className="cc-moldura">
        <section className="cc-cartao" aria-labelledby="sm-dados">
          <h3 id="sm-dados">2. O que os dados mostram</h3>
          {dadosDaCasa.length > 0 ? (
            <ul className="cc-lista-limpa">
              {dadosDaCasa.map((d) => (
                <li key={d.nome}>
                  <b>{d.formatado}</b> {d.rotulo}
                  {d.citado ? <span className="cc-sub"> · citado no cartão</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Esta ação não depende de um número da sua casa. Ela se apoia no critério que escolheu esta ação e
              nas evidências da próxima seção, e a medida da casa vem com o acompanhamento.
            </p>
          )}
          <p className="cc-sub">
            Números de uma casa de exemplo, calculados a partir de dados simulados.
          </p>
        </section>
      </div>

      <div className="cc-moldura">
        <section className="cc-cartao" aria-labelledby="sm-como">
          <h3 id="sm-como">3. Como chegamos lá</h3>
          <p>
            <b>Por que esta ação apareceu:</b> {comoConcluimos.regraDoMotor}
          </p>
          {fichas.length > 0 ? (
            <ul className="cc-lista-limpa">
              {fichas.map((ficha) => (
                <li key={ficha.id}>
                  {/* O degrau antes da afirmação: o peso antes do conteúdo. */}
                  <span className="cc-degrau">{ficha.degrau}</span>{' '}
                  <b>{ficha.id}:</b> {ficha.afirmacao}
                  <br />
                  <b>Fonte:</b> {ficha.fonte}
                  <br />
                  <b>O que esta evidência não permite afirmar:</b> {ficha.limite}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </div>

      <div className="cc-moldura">
        <section className="cc-cartao" aria-labelledby="sm-importa">
          <h3 id="sm-importa">4. Por que importa</h3>
          <p>{porQueImporta}</p>
        </section>
      </div>

      <div className="cc-moldura">
        <section className="cc-cartao" aria-labelledby="sm-fazer">
          <h3 id="sm-fazer">5. O que fazer</h3>
          <p>{acao.texto}</p>
          <p>
            <b>Quem decide:</b> {acao.quemDecide}
          </p>

          <h4 id="sm-impacto">Que impacto esperar</h4>
          <p>
            <span className="cc-degrau">Força da evidência</span> {impacto.rotulo}
          </p>
          {piorCaso ? (
            <p className="cc-conta">
              <span>
                <b>Pior caso desta semana: {piorCaso.formatado}</b> — é o teto de resgates vezes
                o custo de cada um, se nenhum resgate for visita a mais.
              </span>
            </p>
          ) : null}
          {impactoSemPiorCaso.length > 0 ? (
            <ul className="cc-lista-limpa">
              {impactoSemPiorCaso.map((n) => (
                <li key={n.nome}>
                  <b>{n.formatado}</b> {n.rotulo}
                </li>
              ))}
            </ul>
          ) : null}
          {semNumeroDeImpacto ? (
            <p>
              Sem número de impacto para a sua casa ainda. O Casa Cheia prefere dizer isso a
              prometer um resultado que nenhuma medida da casa sustenta.
            </p>
          ) : (
            <p className="cc-sub">São contas, não previsão.</p>
          )}

          <p>
            <a className="cc-link-texto" href={semana}>
              Decidir esta ação na sua semana
            </a>
          </p>
        </section>
      </div>

      <div className="cc-moldura">
        <section className="cc-cartao" aria-labelledby="sm-medir">
          <h3 id="sm-medir">6. Como acompanhar</h3>
          <dl className="cc-lista-limpa">
            <div>
              <dt>
                <b>O que olhar</b>
              </dt>
              <dd>{comoMedir.metrica}</dd>
            </div>
            <div>
              <dt>
                <b>Como comparar</b>
              </dt>
              <dd>{comoMedir.metodo}</dd>
            </div>
            <div>
              <dt>
                <b>Quando</b>
              </dt>
              <dd>{comoMedir.quando}</dd>
            </div>
          </dl>
          <p>
            <a className="cc-link-texto" href={`${semana}/resultados`}>
              Ver em Resultados
            </a>
          </p>
        </section>
      </div>
    </main>
  )
}
