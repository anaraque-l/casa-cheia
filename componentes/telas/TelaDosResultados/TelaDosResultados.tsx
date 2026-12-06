import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { AvaliacaoDaSemana } from '@/componentes/semana/AvaliacaoDaSemana'
import { Moldura } from '@/componentes/semana/Moldura'
import { temSemanaPassada } from '@/logica/avaliacao-da-semana'
import { contaDoBeneficio } from '@/lib/motor/beneficio'
import { estimarF, valorFinal, veredito } from '@/lib/motor/controle'
import { COMO_FOI_MEDIDO } from '@/mocks/resultados'
import type { CasaDeExemplo } from '@/contratos/semana'
import type { AcaoMedida } from '@/mocks/resultados'

const ROTULO_DA_FORCA = {
  forte: 'Prova forte',
  media: 'Prova média',
  fraca: 'Prova fraca',
} as const

/**
 * Tela 7: os resultados (spec §9 e §4.5).
 *
 * Esta é a única tela que pode dizer "aconteceu". As outras mostram conta: a
 * faixa do benefício é aritmética sobre premissa, e o que de fato voltou só se
 * sabe comparando quem recebeu com quem não recebeu.
 *
 * Por isso o veredito aqui é do motor, e ele diz **"ainda não sei"** sempre
 * que o intervalo de 90% atravessa o equilíbrio ou o grupo de fora é pequeno
 * demais. Uma tela que ordenasse ações por um número sem intervalo venderia
 * ruído como resultado, e é exatamente o que o dono não tem como conferir
 * sozinho.
 */
export function TelaDosResultados({
  casa,
  acoes,
}: {
  casa: CasaDeExemplo
  acoes: AcaoMedida[]
}) {
  const lidas = acoes.map((acao) => {
    const conta = contaDoBeneficio(acao.beneficio)
    const controle = estimarF(acao.controle)
    const julgamento = veredito(controle.f, conta.equilibrioF)
    const g = conta.numeros['beneficio_ganho_por_visita']
    const c = conta.numeros['beneficio_custo_por_resgate']
    const final = valorFinal(
      controle.visitasAMais,
      g.valor,
      acao.controle.resgates,
      c.valor
    )
    return { acao, conta, controle, julgamento, g, c, final }
  })

  return (
    <div className="cc-tela">
      <CabecaDaCasa
        casaId={casa.id}
        onde={`${casa.nome} · ${casa.semanaRotulo}`}
        ativa="resultados"
      />
      <main className="cc-envelope cc-corpo">
        <div>
          <h2>O que deu certo na sua casa</h2>
          <p className="cc-sub">
            Aqui aparece o valor final: quanto a ação deu em reais, medido contra quem não
            recebeu. Onde a medida ainda não decide, a tela diz isso em vez de dar um número
            sozinho.
          </p>
        </div>

        {lidas.length === 0 ? (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="sem-acao">
              <span className="cc-etiqueta cc-etiqueta--cinza">Ainda não sei</span>
              <h3 id="sem-acao">Nenhuma ação desta casa terminou ainda</h3>
              <p>
                Resultado medido precisa de ação aprovada, tempo de rodar e um grupo que não
                recebeu. Nada disso existe na primeira semana, e inventar um número aqui
                seria o pior começo possível.
              </p>
            </section>
          </div>
        ) : (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="medidas">
              <h3 id="medidas">Ações das últimas semanas</h3>
              <ul className="cc-lista-limpa">
                {lidas.map(({ acao, conta, controle, julgamento, g, c, final }) => {
                  const fBaixo = controle.numeros['controle_f_baixo']
                  const fAlto = controle.numeros['controle_f_alto']
                  const equilibrio = conta.numeros['beneficio_equilibrio_em_10']
                  return (
                    <li key={acao.id} className="cc-resultado">
                      <div className="cc-resultado-topo">
                        <b>{acao.titulo}</b>
                        <span
                          className={
                            julgamento === 'acima_do_equilibrio'
                              ? 'cc-etiqueta cc-etiqueta--verde'
                              : julgamento === 'abaixo_do_equilibrio'
                                ? 'cc-etiqueta'
                                : 'cc-etiqueta cc-etiqueta--cinza'
                          }
                        >
                          {julgamento === 'acima_do_equilibrio'
                            ? '✓ Pagou o que custou'
                            : julgamento === 'abaixo_do_equilibrio'
                              ? '× Não pagou o que custou'
                              : 'Ainda não sei'}
                        </span>
                      </div>

                      {julgamento === 'ainda_nao_sei' ? (
                        <p>
                          Era {acao.oQueEra}. A medida ainda não decide:{' '}
                          {controle.f === null
                            ? 'o grupo que não recebeu é pequeno demais para separar efeito de acaso'
                            : 'a faixa de 90% ainda atravessa o ponto de equilíbrio'}
                          . Faltam semanas, não uma conta melhor.
                        </p>
                      ) : (
                        <>
                          <p>
                            Era {acao.oQueEra}. A fração dos resgates que foi visita a mais
                            ficou entre <b>{fBaixo?.formatado}</b> e{' '}
                            <b>{fAlto?.formatado}</b> na faixa de 90% — e o benefício
                            precisava de {equilibrio?.formatado} de cada 10 resgates para se
                            pagar. A faixa inteira ficou do mesmo lado dessa régua, e é só
                            por isso que a tela dá um veredito.
                          </p>
                          <p className="cc-conta">
                            <span>
                              <strong>
                                Resultado: {final.numeros['resultado_valor_final'].formatado}
                              </strong>{' '}
                              em {controle.numeros['controle_semanas_acumuladas'].formatado}{' '}
                              semanas — {controle.numeros['controle_visitas_a_mais'].formatado}{' '}
                              visitas a mais a {g.formatado} cada, menos o custo de{' '}
                              {c.formatado} por resgate.
                            </span>
                          </p>
                        </>
                      )}

                      <details>
                        <summary>Como isso foi medido</summary>
                        <p>
                          <b>{ROTULO_DA_FORCA[acao.forca]}.</b> {COMO_FOI_MEDIDO[acao.forca]}
                        </p>
                        <p>{acao.comoSorteou}</p>
                        <p className="cc-sub">
                          O que esta medida não permite afirmar: ela vale para esta casa e
                          para esta janela. O sorteio roda dentro do Comer Fora e você nunca
                          vê quem ficou de fora — aqui só chegam contagens somadas.
                        </p>
                      </details>
                    </li>
                  )
                })}
              </ul>
              <p className="cc-sub">
                Toda semana o Casa Cheia lê esta tabela: repete o que funcionou, troca o que
                não funcionou e diz quando ainda não dá para saber. Benefício abaixo do
                equilíbrio aparece junto com a alternativa — trocar ou desligar é decisão
                sua.
              </p>
            </section>
          </div>
        )}

        {temSemanaPassada(casa.numeros) ? (
          <Moldura rotuladoPor="avaliacao">
            <AvaliacaoDaSemana casaId={casa.id} />
          </Moldura>
        ) : null}
      </main>
      <RodapeDoCase />
    </div>
  )
}
