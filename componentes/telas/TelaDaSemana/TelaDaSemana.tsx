'use client'

import { useState } from 'react'
import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { CartaoDaAcao } from '@/componentes/semana/CartaoDaAcao'
import { Indicador } from '@/componentes/semana/Indicador'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { fichasDoCartao } from '@/logica/fichas-do-cartao'
import type { CasaDeExemplo } from '@/contratos/semana'
import {
  DECISAO_INICIAL,
  clicarAjustar,
  clicarAprovar,
  clicarRecusar,
  desfazer,
  precisaDeSegundaConfirmacao,
  type EstadoDaDecisao,
} from '@/logica/decisao-da-acao'

/**
 * Tela 2: a semana da casa (spec §9).
 *
 * A decisão vive nesta tela e não em banco: no MVP o laço é "decidir e ver a
 * decisão gravada", e gravar de verdade é do bloco do banco. O contrato de
 * `logica/decisao-da-acao.ts` é o mesmo nos dois casos, então trocar a fonte
 * depois não mexe em componente nenhum.
 */
export function TelaDaSemana({ casa }: { casa: CasaDeExemplo }) {
  const [decisoes, setDecisoes] = useState<Record<number, EstadoDaDecisao>>({})

  const estadoDe = (ordem: number) => decisoes[ordem] ?? DECISAO_INICIAL
  const gravar = (ordem: number, estado: EstadoDaDecisao) =>
    setDecisoes((atual) => ({ ...atual, [ordem]: estado }))

  // Destaque cuja chave não está nos números some da faixa, em vez de virar
  // bloco vazio: a faixa é resumo, e o detalhe continua nas abas.
  const destaques = (casa.destaques ?? []).flatMap((destaque) => {
    const numero = casa.numeros[destaque.chave]
    if (!numero) return []
    const contra = destaque.contra ? casa.numeros[destaque.contra] : undefined
    return [{ destaque, numero, contra }]
  })

  const ticket = casa.numeros['beneficio_ticket']?.valor ?? 0
  const custo = casa.numeros['beneficio_custo_por_resgate']?.valor ?? 0

  return (
    <div className="cc-tela">
      <CabecaDaCasa
        casaId={casa.id}
        onde={`${casa.nome} · ${casa.semanaRotulo}`}
        ativa="semana"
      />
      <main className="cc-envelope cc-corpo">
        <div>
          <h2>
            {casa.cartoes.length === 0
              ? 'Nada pra mexer nesta semana'
              : casa.cartoes.length === 3
                ? 'Três ações pra esta semana'
                : 'As ações possíveis nesta semana'}
          </h2>
          <p className="cc-sub">
            Nada sai sem o seu ok. Cupom e mensagem você manda pelo próprio Comer Fora.
          </p>
        </div>

        <div className="cc-moldura">
          <section className="cc-cartao" aria-labelledby="diagnostico">
            <h3 id="diagnostico">O que a sua casa mostrou esta semana</h3>
            <p>{casa.diagnostico}</p>
            {destaques.length > 0 ? (
              <div className="cc-indicadores">
                {destaques.map(({ destaque, numero, contra }) => (
                  <Indicador
                    key={destaque.chave}
                    numero={numero}
                    contra={contra}
                    leitura={destaque.leitura}
                    alerta={destaque.alerta}
                  />
                ))}
              </div>
            ) : null}
            <span className="cc-ia">Leitura escrita por IA · números calculados com os dados da casa</span>
          </section>
        </div>

        {casa.aindaNaoSei.length > 0 ? (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="nao-sei">
              <span className="cc-etiqueta cc-etiqueta--cinza">Ainda não sei</span>
              <h3 id="nao-sei">O que esta casa ainda não me deixa dizer</h3>
              <ul className="cc-lista-limpa">
                {casa.aindaNaoSei.map((lacuna) => {
                  const faltam = lacuna.chaveSemanasFaltantes
                    ? casa.numeros[lacuna.chaveSemanasFaltantes]
                    : undefined
                  return (
                    <li key={lacuna.oQueFalta}>
                      {lacuna.oQueFalta}
                      {faltam ? (
                        <>
                          {' '}
                          <b>
                            Faltam {faltam.formatado} {faltam.rotulo}.
                          </b>
                        </>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              <p className="cc-sub">
                Enquanto isso, a tela não mostra veredito. Dado curto não vira conclusão.
              </p>
            </section>
          </div>
        ) : null}

        {casa.cartoes.length === 0 ? (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="sem-frente">
              <span className="cc-etiqueta cc-etiqueta--cinza">Ainda não sei</span>
              <h3 id="sem-frente">Nenhuma ação para esta semana</h3>
              <p>
                Nenhuma das contas desta semana ficou acima do mínimo que o Casa Cheia exige para
                propor mexer na casa. Semana sem ação é resultado, não falha: o Casa Cheia
                prefere ficar quieto a inventar uma ação. A casa segue como está e o
                Comer Fora continua ligado.
              </p>
              <p className="cc-sub">
                O Casa Cheia só sugere uma ação quando os números da casa sustentam.
              </p>
            </section>
          </div>
        ) : null}

        <div className={casa.cartoes.length >= 3 ? 'cc-grade3' : 'cc-grade2'}>
          {casa.cartoes.map((cartao) => {
            const exigeSegunda =
              cartao.chavePiorCaso !== null &&
              precisaDeSegundaConfirmacao(custo, ticket)
            return (
              <CartaoDaAcao
                key={cartao.ordem}
                cartao={cartao}
                fichas={fichasDoCartao(cartao.frente, cartao.fichasCitadas)}
                numeros={casa.numeros}
                casaId={casa.id}
                estado={estadoDe(cartao.ordem)}
                aoAprovar={() =>
                  gravar(cartao.ordem, clicarAprovar(estadoDe(cartao.ordem), exigeSegunda))
                }
                aoAjustar={() => gravar(cartao.ordem, clicarAjustar())}
                aoRecusar={() => gravar(cartao.ordem, clicarRecusar())}
                aoDesfazer={() => gravar(cartao.ordem, desfazer())}
              />
            )
          })}
        </div>
      </main>
      <RodapeDoCase />
    </div>
  )
}
