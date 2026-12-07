'use client'

import { useState } from 'react'
import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { DecisaoDoAjuste, type AcaoDoAjuste } from '@/componentes/semana/DecisaoDoAjuste'
import { lerCartela, selosAposTroca, trocarCartela } from '@/lib/motor/cartela'
import { formatarPtBr } from '@/lib/motor/numeros'
import { TEXTO_DA_CONTAGEM_PEQUENA } from '@/lib/dados/protecao'
import type { CasaDeExemplo } from '@/contratos/semana'
import type { CartelaDaCasa } from '@/mocks/cartelas'

/**
 * Tela 3: a cartela (spec §9).
 *
 * Quem lê a distribuição é `lerCartela`, e quem propõe a troca é
 * `trocarCartela`: a tela não soma, não divide e não arredonda nada. Os
 * números saem do dicionário do motor, já formatados.
 *
 * A proposta A (8 selos com 2 de boas-vindas) e a proposta B (5 selos) ficam
 * lado a lado porque a §12 declara o risco: se o Comer Fora não deixar dar
 * selo na entrada, a A não existe, e a B custa mais por visita. A tela não
 * esconde esse "se".
 */
export function TelaDaCartela({
  casa,
  cartela,
  acao = null,
}: {
  casa: CasaDeExemplo
  cartela: CartelaDaCasa
  /** A ação da semana que trouxe o dono até aqui pelo "Ajustar". */
  acao?: AcaoDoAjuste | null
}) {
  // Com ajuste gravado, a tela reabre na proposta que o dono aprovou.
  const gravado = acao?.decisao === 'ajustada' && acao.ajuste?.editor === 'cartela' ? acao.ajuste : null
  const [proposta, setProposta] = useState<'oito' | 'cinco'>(gravado?.metaCartela === 5 ? 'cinco' : 'oito')
  const temDado = cartela.distribuicao.length > 0
  const totalNovo = proposta === 'oito' ? 8 : 5
  const selosDeBoasVindas = proposta === 'oito' ? 2 : 0

  const leitura = temDado ? lerCartela(cartela.distribuicao, cartela.totalSelos) : null
  const troca = temDado
    ? trocarCartela(cartela.distribuicao, cartela.totalSelos, totalNovo)
    : null

  const maior = temDado
    ? Math.max(...cartela.distribuicao.map((linha) => linha.clientes))
    : 0

  // As duas propostas e a decisão valem com ou sem cartela começada: a casa
  // nova também pode montar a cartela já com selo de presente.
  const escolha = (
    <>
      <div className="cc-linha-botoes" style={{ marginTop: 0 }}>
        <button
          type="button"
          className={`cc-btn ${proposta === 'oito' ? 'cc-btn--cheio' : 'cc-btn--vazio'}`}
          aria-pressed={proposta === 'oito'}
          onClick={() => setProposta('oito')}
        >
          {proposta === 'oito' ? '✓ ' : '× '}A: 8 selos, 2 de presente
        </button>
        <button
          type="button"
          className={`cc-btn ${proposta === 'cinco' ? 'cc-btn--cheio' : 'cc-btn--vazio'}`}
          aria-pressed={proposta === 'cinco'}
          onClick={() => setProposta('cinco')}
        >
          {proposta === 'cinco' ? '✓ ' : '× '}B: baixar pra 5 selos
        </button>
      </div>

      <div
        className="cc-cartela-vis"
        aria-label={`Cartela de ${formatarPtBr(totalNovo, 0)} selos, ${formatarPtBr(selosDeBoasVindas, 0)} já marcados`}
      >
        {Array.from({ length: totalNovo }, (_, i) => (
          <span key={i} className={i < selosDeBoasVindas ? 'cc-dado' : ''}>
            {i < selosDeBoasVindas ? '✓' : ''}
          </span>
        ))}
      </div>
      <p className="cc-sub">
        {proposta === 'oito'
          ? 'São as mesmas 6 visitas da cartela de hoje, mas o cliente começa com progresso. Se o Comer Fora não deixar dar selo de presente, esta proposta não existe e fica a B.'
          : 'O prêmio sai a cada 5 visitas, não a cada 6: custa mais por visita. É o plano B, para o caso de o selo de presente não ser configurável.'}
      </p>
    </>
  )
  const decidir = (
    <DecisaoDoAjuste
      casaId={casa.id}
      acao={acao}
      exigeSegunda={false}
      rotuloAprovar={`Aprovar a proposta ${proposta === 'oito' ? 'A' : 'B'}`}
      montarAjuste={() => ({ metaCartela: totalNovo, seloInicial: selosDeBoasVindas })}
    />
  )

  return (
    <div className="cc-tela">
      <CabecaDaCasa
        casaId={casa.id}
        onde={`${casa.nome} · ${casa.semanaRotulo}`}
        ativa="cartela"
      />
      <main className="cc-envelope cc-corpo">
        <div>
          <h2>Onde o cliente para na cartela</h2>
          <p className="cc-sub">
            Contagem de cartelas por número de selos. Nenhum cliente aparece aqui: o Casa
            Cheia só lê quantidade.
          </p>
        </div>

        {!temDado ? (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="sem-cartela">
              <span className="cc-etiqueta cc-etiqueta--cinza">Ainda não sei</span>
              <h3 id="sem-cartela">Esta casa ainda não tem cartela começada</h3>
              <p>
                Sem cartela em andamento não há distribuição para ler, e o Casa Cheia não
                desenha gráfico vazio como se fosse leitura. O que dá para fazer agora é
                montar a cartela já com selo de presente, logo abaixo.
              </p>
            </section>
          </div>
        ) : null}

        {!temDado ? (
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="montar">
              <h3 id="montar">Duas saídas para começar a cartela</h3>
              {escolha}
              <div className="cc-conta">
                <span>
                  Ninguém tem cartela começada, então a troca não muda o selo de nenhum
                  cliente. O aviso aos clientes sai pelo Comer Fora.
                </span>
              </div>
              {decidir}
            </section>
          </div>
        ) : (
          <div className="cc-grade2">
            <div className="cc-moldura">
              <section className="cc-cartao" aria-labelledby="distribuicao">
                <h3 id="distribuicao">Cartelas ativas por número de selos</h3>
                <p className="cc-sub">
                  {leitura?.numeros['cartela_ativos'].formatado} cartelas · cartela de{' '}
                  {leitura?.numeros['cartela_total_selos'].formatado} selos · prêmio:{' '}
                  {cartela.recompensa} · vence em {formatarPtBr(cartela.venceEmDias, 0)} dias
                </p>
                <div
                  className="cc-selos"
                  style={{
                    gridTemplateColumns: `repeat(${cartela.distribuicao.length}, 1fr)`,
                  }}
                  role="img"
                  aria-label={`Cartelas por selos: ${cartela.distribuicao
                    .map(
                      (linha) =>
                        `${formatarPtBr(linha.selos, 0)} selo com ${linha.protegido ? TEXTO_DA_CONTAGEM_PEQUENA : formatarPtBr(linha.clientes, 0)} cartelas`,
                    )
                    .join(', ')}`}
                >
                  {cartela.distribuicao.map((linha) => (
                    <div
                      key={linha.selos}
                      className={`cc-selo-col ${linha.clientes === maior ? 'cc-destaque' : ''}`}
                    >
                      <b>{linha.protegido ? TEXTO_DA_CONTAGEM_PEQUENA : formatarPtBr(linha.clientes, 0)}</b>
                      <span
                        className="cc-barra"
                        style={{
                          // Faixa protegida tem barra mínima: a altura não pode contar o que o número esconde.
                          height: linha.protegido ? '4%' : `${Math.round((linha.clientes / Math.max(maior, 1)) * 100)}%`,
                        }}
                      />
                      {formatarPtBr(linha.selos, 0)}
                    </div>
                  ))}
                </div>
                <div className="cc-conta">
                  <span>
                    <strong>
                      {leitura?.numeros['cartela_a_um_do_premio'].formatado} clientes estão a um
                      selo do prêmio.
                    </strong>{' '}
                    Ação possível: lembrete pelo Comer Fora antes de a cartela vencer.
                  </span>
                  <small className="cc-sub">
                    Perto do prêmio o cliente já acelera sozinho (Kivetz, Urminsky e Zheng,
                    2006). O lembrete só evita que a cartela vença. O estudo é de café e
                    lava-rápido: dá a direção, não o tamanho do efeito nesta casa.
                  </small>
                </div>
              </section>
            </div>

            <div className="cc-moldura">
              <section className="cc-cartao" aria-labelledby="troca">
                <h3 id="troca">Duas saídas, e o que acontece com quem já tem selo</h3>
                {escolha}

                <table className="cc-tabela-troca">
                  <caption className="cc-sub" style={{ textAlign: 'left', paddingBottom: 6 }}>
                    Quem já tem selo, na troca. Ninguém fica mais longe do prêmio, e ninguém
                    ganha prêmio sem visitar.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Hoje</th>
                      <th scope="col">Depois da troca</th>
                      <th scope="col">Visitas que ainda faltam</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartela.distribuicao.map((linha) => {
                      const novo = selosAposTroca(linha.selos, cartela.totalSelos, totalNovo)
                      return (
                        <tr key={linha.selos}>
                          <td>
                            {formatarPtBr(linha.selos, 0)} de{' '}
                            {formatarPtBr(cartela.totalSelos, 0)}
                          </td>
                          <td>
                            {formatarPtBr(novo, 0)} de {formatarPtBr(totalNovo, 0)}
                          </td>
                          <td>
                            {formatarPtBr(totalNovo - novo, 0)}, contra{' '}
                            {formatarPtBr(cartela.totalSelos - linha.selos, 0)} antes
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                <div className="cc-conta">
                  <strong>Antes de aprovar</strong>
                  <span>
                    {troca?.numeros['cartela_ativos'].formatado} cartelas ativas mudam, e a
                    troca conserva todas: nenhuma fica mais longe do prêmio. O aviso aos
                    clientes sai pelo Comer Fora.
                  </span>
                  <small className="cc-sub">
                    A cartela e o 2 por 1 da primeira visita andam juntos no Comer Fora. O
                    Casa Cheia nunca propõe desligar um sem o outro.
                  </small>
                </div>
                {decidir}
              </section>
            </div>
          </div>
        )}
      </main>
      <RodapeDoCase />
    </div>
  )
}
