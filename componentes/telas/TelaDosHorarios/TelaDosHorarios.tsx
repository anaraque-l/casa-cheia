import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { lerHorarios } from '@/lib/motor/horarios'
import { DIAS, ORDEM_DA_SEMANA, PERIODOS, chaveDoTurno } from '@/mocks/horarios'
import type { CasaDeExemplo } from '@/contratos/semana'
import type { HorariosDaCasa } from '@/mocks/horarios'

/**
 * Tela 4: os horários (spec §9).
 *
 * O rótulo desta tela diz **check-ins**, e nunca "mesas" ou "lotação": o
 * produto só vê quem marcou presença pelo Comer Fora, que é uma fração do
 * salão (§4.3, Inv. 3). Chamar isso de ocupação seria afirmar o que o dado não
 * diz, e é a diferença entre o dono confiar na tela e descobrir sozinho que
 * ela exagera.
 *
 * Quem decide o que é vazio é `lerHorarios`. Com menos de três semanas de
 * mapa ele devolve as duas listas vazias e diz quantas semanas faltam: aí a
 * tela mostra o que já se viu e não dá veredito nenhum.
 */
export function TelaDosHorarios({
  casa,
  horarios,
}: {
  casa: CasaDeExemplo
  horarios: HorariosDaCasa | null
}) {
  if (!horarios) return <SemCheckin casa={casa} />
  const leitura = lerHorarios(horarios.mapa, horarios.semanas)
  const faltam = leitura.numeros['horarios_semanas_faltantes']
  const decide = faltam.valor === 0

  const vazio = new Set(leitura.vazios.map(chaveDoTurno))
  const cheio = new Set(leitura.cheios.map(chaveDoTurno))

  return (
    <div className="cc-tela">
      <CabecaDaCasa
        casaId={casa.id}
        onde={`${casa.nome} · ${casa.semanaRotulo}`}
        ativa="horarios"
      />
      <main className="cc-envelope cc-corpo">
        <div>
          <h2>Onde sobra mesa na sua semana</h2>
          <p className="cc-sub">
            Check-ins do Comer Fora por turno, por semana. O mapa acumulou{' '}
            {horarios.numeros['horarios_semanas_no_mapa'].formatado}{' '}
            {horarios.semanas === 1 ? 'semana' : 'semanas'} até aqui. Isto mostra quem usou o
            Comer Fora, não a ocupação da casa.
          </p>
        </div>

        <div className="cc-moldura">
          <section className="cc-cartao" aria-labelledby="mapa">
            <h3 id="mapa">Check-ins por turno, por semana</h3>
            <div className="cc-rolagem" tabIndex={0} role="region" aria-labelledby="mapa">
              <table className="cc-mapa">
                <caption className="cc-sub" style={{ textAlign: 'left', paddingBottom: 8 }}>
                  {decide
                    ? 'Contorno vermelho: turnos com poucos check-ins. Contorno verde: os turnos que já puxam a casa.'
                    : 'Ainda sem contorno: o mapa precisa de mais semanas para dizer o que é turno fraco.'}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Turno</th>
                    {ORDEM_DA_SEMANA.map((diaSemana) => (
                      <th scope="col" key={diaSemana}>
                        {DIAS[diaSemana]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PERIODOS.map((periodo) => (
                    <tr key={periodo.chave}>
                      <th scope="row">{periodo.rotulo}</th>
                      {ORDEM_DA_SEMANA.map((diaSemana) => {
                        const dia = DIAS[diaSemana]
                        const turno = { diaSemana, periodo: periodo.chave }
                        const chave = chaveDoTurno(turno)
                        const n = horarios.numeros[chave]
                        const estaVazio = vazio.has(chave)
                        const estaCheio = cheio.has(chave)
                        return (
                          <td
                            key={dia}
                            className={
                              estaVazio ? 'cc-turno-vazio' : estaCheio ? 'cc-turno-cheio' : ''
                            }
                          >
                            {n.formatado}
                            {estaVazio ? (
                              <span className="cc-marca-turno" aria-hidden="true">
                                ↓
                              </span>
                            ) : null}
                            <span className="sr-only">
                              {' '}
                              check-ins por semana, {periodo.rotulo} de {dia}
                              {estaVazio ? ', turno fraco' : estaCheio ? ', turno cheio' : ''}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {decide ? (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="regua">
              <h3 id="regua">A régua que separou os turnos</h3>
              <ul className="cc-lista-limpa">
                <li>
                  Mediana da casa:{' '}
                  <b>{leitura.numeros['horarios_mediana_checkins'].formatado} check-ins</b> por
                  turno, por semana. É o meio da sua própria casa, não de outras.
                </li>
                <li>
                  Abaixo de{' '}
                  <b>
                    {leitura.numeros['horarios_limite_vazio_checkins'].formatado} check-ins
                  </b>{' '}
                  o turno conta como fraco — metade da mediana.
                </li>
                <li>
                  Deu{' '}
                  <b>
                    {leitura.numeros['horarios_vazios_contagem'].formatado} turnos fracos
                  </b>
                  . É daí que sai a ação de horário da sua semana.
                </li>
              </ul>
              <p className="cc-sub">
                Check-in conta só quem usou o Comer Fora. A casa pode estar cheia num turno
                que aparece fraco aqui, e por isso a tela nunca chama isso de lotação.
              </p>
            </section>
            {cheio.size > 0 && vazio.size > 0 ? (
              <section className="cc-cartao" aria-labelledby="dica-cheio">
                <h3 id="dica-cheio">Dica: use o movimento dos dias cheios nos dias fracos</h3>
                <p>
                  Os turnos com contorno verde já puxam a casa e não precisam de incentivo.
                  Quem está no salão nesses turnos pode receber uma{' '}
                  <b>promoção presencial para voltar num dia fraco</b>, como um brinde, um
                  desconto ou um selo em dobro no turno de contorno vermelho.
                </p>
              </section>
            ) : null}
          </div>
        ) : (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="curto">
              <span className="cc-etiqueta cc-etiqueta--cinza">Em análise</span>
              <h3 id="curto">Ainda não dá para dizer qual turno está fraco</h3>
              <p>
                O mapa precisa de três semanas de check-ins para separar turno fraco de
                semana atípica.{' '}
                <b>
                  Faltam {faltam.formatado} {faltam.valor === 1 ? 'semana' : 'semanas'} de
                  check-ins.
                </b>{' '}
                Os números
                acima são o que já se viu, não veredito.
              </p>
              <p className="cc-sub">
                Enquanto isso, a sua semana traz as ações que não dependem de histórico.
              </p>
            </section>
          </div>
        )}
      </main>
      <RodapeDoCase />
    </div>
  )
}

/** A casa que ainda não teve check-in: não há mapa para mostrar. */
function SemCheckin({ casa }: { casa: CasaDeExemplo }) {
  return (
    <div className="cc-tela">
      <CabecaDaCasa
        casaId={casa.id}
        onde={`${casa.nome} · ${casa.semanaRotulo}`}
        ativa="horarios"
      />
      <main className="cc-envelope cc-corpo">
        <div>
          <h2>Onde sobra mesa na sua semana</h2>
          <p className="cc-sub">
            Check-ins do Comer Fora por turno, por semana. Isto mostra quem usou o Comer
            Fora, não a ocupação da casa.
          </p>
        </div>
        <div className="cc-moldura">
          <section className="cc-cartao" aria-labelledby="curto">
            <span className="cc-etiqueta cc-etiqueta--cinza">Em análise</span>
            <h3 id="curto">Sua casa ainda não tem check-in no Comer Fora</h3>
            <p>
              O mapa precisa de três semanas de check-ins para separar turno fraco de
              semana atípica. Ele começa a se formar com o primeiro check-in.
            </p>
            <p className="cc-sub">
              Enquanto isso, a sua semana traz as ações que não dependem de histórico.
            </p>
          </section>
        </div>
      </main>
      <RodapeDoCase />
    </div>
  )
}
