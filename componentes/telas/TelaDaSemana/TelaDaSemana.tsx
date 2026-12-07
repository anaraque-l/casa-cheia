'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { CartaoDaAcao } from '@/componentes/semana/CartaoDaAcao'
import { Indicador } from '@/componentes/semana/Indicador'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { fichasDoCartao } from '@/logica/fichas-do-cartao'
import type { CasaDeExemplo } from '@/contratos/semana'
import { ehCasaCriada } from '@/logica/casa-criada'
import {
  decidirNoBanco,
  desfazerNoBanco,
  recomecarNoBanco,
  type RespostaDaDecisao,
} from '@/app/acoes-do-dono'
import {
  DECISAO_INICIAL,
  clicarAprovar,
  clicarRecusar,
  desfazer,
  precisaDeSegundaConfirmacao,
  type EstadoDaDecisao,
} from '@/logica/decisao-da-acao'
import { fraseDaBarreira } from '@/lib/privacidade/frase-da-barreira'
import { fraseDoComerFora } from '@/logica/frase-do-comer-fora'

/**
 * Tela 2: a semana da casa (spec §9).
 *
 * A decisão é gravada no banco pelas Server Actions de `app/acoes-do-dono.ts`.
 * A tela mostra o clique na hora e, quando o banco responde, volta a ler a
 * decisão da própria casa (`cartao.decisao`). Sem banco ligado, a decisão fica
 * só nesta tela, como no MVP. As travas de clique (segunda confirmação) moram
 * em `logica/decisao-da-acao.ts`, as de gravação em `lib/db/decisao.ts`.
 *
 * "Recomeçar demonstração" devolve a semana para pendente: o link é público,
 * e quem abre depois não deve encontrar a decisão de quem clicou antes.
 */
export function TelaDaSemana({ casa }: { casa: CasaDeExemplo }) {
  const router = useRouter()
  // Só o que ainda não veio do banco: o clique em andamento, a confirmação
  // armada, ou a decisão guardada na tela quando não há banco.
  const [locais, setLocais] = useState<Record<number, EstadoDaDecisao>>({})
  const [aviso, setAviso] = useState<string | null>(null)
  const [gravando, iniciar] = useTransition()

  const estadoDe = (ordem: number): EstadoDaDecisao => {
    if (locais[ordem]) return locais[ordem]
    const gravada = casa.cartoes.find((c) => c.ordem === ordem)?.decisao
    return gravada ? { decisao: gravada, esperandoConfirmacao: false } : DECISAO_INICIAL
  }
  const marcar = (ordem: number, estado: EstadoDaDecisao | null) =>
    setLocais((atual) => {
      const novo = { ...atual }
      if (estado) novo[ordem] = estado
      else delete novo[ordem]
      return novo
    })

  /** Mostra o clique, grava, e devolve a tela ao que o banco disser. */
  const gravar = (ordem: number, estado: EstadoDaDecisao, noBanco: () => Promise<RespostaDaDecisao>) => {
    marcar(ordem, estado)
    setAviso(null)
    iniciar(async () => {
      const r = await noBanco()
      if (!r.gravou && r.motivo === 'sem_banco') return
      marcar(ordem, null)
      if (r.gravou) {
        // A aprovação saiu da tela e virou ação na plataforma: o dono vê isso
        // em uma linha. Sem publicação, nada é dito.
        if (r.comerFora) setAviso(fraseDoComerFora(r.comerFora))
        return
      }
      if (r.motivo === 'muitas_tentativas' || r.motivo === 'fora_do_ar') {
        setAviso(fraseDaBarreira(r.motivo))
      } else {
        setAviso('Esta ação mudou enquanto a tela estava aberta. A tela mostra agora o que está gravado.')
      }
    })
  }

  const recomecar = () => {
    setAviso(null)
    iniciar(async () => {
      const r = await recomecarNoBanco()
      if (!r.gravou && (r.motivo === 'muitas_tentativas' || r.motivo === 'fora_do_ar')) {
        setAviso(fraseDaBarreira(r.motivo))
        return
      }
      setLocais({})
      // A casa criada na entrada some com o recomeço: quem estava nela volta
      // para a entrada.
      if (ehCasaCriada(casa.id)) router.push('/')
    })
  }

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
          {ehCasaCriada(casa.id) ? (
            <p className="cc-etiqueta cc-etiqueta--verde" style={{ marginTop: 10 }}>
              ✓ Sua casa e as suas decisões ficam guardadas no Casa Cheia.{' '}
              <Link href="/#minha-casa">Apagar meus dados</Link>
            </p>
          ) : null}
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
            <span className="cc-ia">Números calculados com os dados da casa</span>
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
                            {faltam.valor === 1 ? 'Falta' : 'Faltam'} {faltam.formatado}{' '}
                            {faltam.valor === 1 ? 'semana' : 'semanas'} de check-in.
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
                aoAprovar={() => {
                  const novo = clicarAprovar(estadoDe(cartao.ordem), exigeSegunda)
                  // O primeiro clique acima do limite só arma a confirmação.
                  if (novo.decisao !== 'aprovada') return marcar(cartao.ordem, novo)
                  gravar(cartao.ordem, novo, () => decidirNoBanco(casa.id, cartao.ordem, 'aprovada'))
                }}
                // Ajustar só leva ao editor: marcar "ajustada" aqui diria
                // "decisão gravada" sem nada gravado.
                aoAjustar={() => undefined}
                aoRecusar={() =>
                  gravar(cartao.ordem, clicarRecusar(), () =>
                    decidirNoBanco(casa.id, cartao.ordem, 'recusada'),
                  )
                }
                aoDesfazer={() =>
                  gravar(cartao.ordem, desfazer(), () => desfazerNoBanco(casa.id, cartao.ordem))
                }
              />
            )
          })}
        </div>

        {aviso ? (
          <p className="cc-conta" role="status">
            <span>{aviso}</span>
          </p>
        ) : null}

        {casa.cartoes.length > 0 ? (
          <div className="cc-linha-botoes">
            <button className="cc-btn cc-btn--leve" type="button" onClick={recomecar} disabled={gravando}>
              Recomeçar demonstração
            </button>
            <span className="cc-sub">
              Volta as ações desta semana para “sem decisão”, para quem abrir o link depois,
              e apaga a casa que você criou neste navegador.
            </span>
          </div>
        ) : null}
      </main>
      <RodapeDoCase />
    </div>
  )
}
