'use client'

import { useState, useTransition } from 'react'
import {
  ajustarNoBanco,
  decidirNoBanco,
  desfazerNoBanco,
  type RespostaDaDecisao,
} from '@/app/acoes-do-dono'
import type { AjusteGravado } from '@/contratos/semana'
import { fraseDaBarreira } from '@/lib/privacidade/frase-da-barreira'
import { fraseDoComerFora } from '@/logica/frase-do-comer-fora'
import {
  DECISAO_INICIAL,
  clicarAprovar,
  clicarAjustar,
  clicarRecusar,
  desfazer,
  rotuloDaDecisao,
  type Decisao,
  type EstadoDaDecisao,
} from '@/logica/decisao-da-acao'

/** A ação da semana que trouxe o dono até o editor, pelo botão "Ajustar". */
export type AcaoDoAjuste = {
  ordem: number
  decisao: Decisao
  /** O que o dono gravou da última vez, para o editor reabrir com isso. */
  ajuste?: AjusteGravado | null
}

/**
 * Os botões de decisão dos editores (benefício e cartela).
 *
 * Quando o dono chega pelo "Ajustar" de um cartão, `acao` diz qual ação da
 * semana ele está ajustando, e aprovar grava a ação como "ajustada", com o
 * que ele montou na tela. Sem `acao` (o editor aberto direto pelo menu), a
 * decisão fica só na tela, como antes: não há ação para gravar.
 *
 * Igual à tela da semana, o estado que vale é o do banco. O que fica na tela
 * é só o clique em andamento, ou a decisão quando não há banco.
 */
export function DecisaoDoAjuste({
  casaId,
  acao,
  exigeSegunda,
  montarAjuste,
  rotuloAprovar = 'Aprovar',
}: {
  casaId: string
  acao: AcaoDoAjuste | null
  exigeSegunda: boolean
  /** O ajuste como o banco guarda, montado na hora do clique. */
  montarAjuste: () => unknown
  rotuloAprovar?: string
}) {
  const [local, setLocal] = useState<EstadoDaDecisao | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [gravando, iniciar] = useTransition()

  const doBanco: EstadoDaDecisao = acao
    ? { decisao: acao.decisao, esperandoConfirmacao: false }
    : DECISAO_INICIAL
  const estado = local ?? doBanco
  const decidida = estado.decisao !== 'pendente'

  const gravar = (novo: EstadoDaDecisao, noBanco: (ordem: number) => Promise<RespostaDaDecisao>) => {
    setLocal(novo)
    setAviso(null)
    if (!acao) return
    iniciar(async () => {
      const r = await noBanco(acao.ordem)
      if (!r.gravou && r.motivo === 'sem_banco') return
      setLocal(null)
      if (r.gravou) {
        // O ajuste aprovado é o que de fato chega à plataforma hoje: é aqui
        // que a frase aparece na maior parte das vezes.
        if (r.comerFora) setAviso(fraseDoComerFora(r.comerFora))
        return
      }
      if (r.motivo === 'muitas_tentativas' || r.motivo === 'fora_do_ar') {
        setAviso(fraseDaBarreira(r.motivo))
      } else if (r.motivo === 'nao_gravou') {
        setAviso('Não deu para gravar este ajuste. Confira os campos, ou volte para a semana e veja o que está gravado.')
      } else {
        setAviso('Não deu para gravar agora. Tente de novo em instantes.')
      }
    })
  }

  const aprovar = () => {
    const novo = clicarAprovar(estado, exigeSegunda)
    // O primeiro clique acima do limite só arma a confirmação.
    if (novo.decisao !== 'aprovada') return setLocal(novo)
    if (!acao) return setLocal(novo)
    gravar(clicarAjustar(), (ordem) => ajustarNoBanco(casaId, ordem, montarAjuste()))
  }

  return (
    <>
      {acao && !decidida ? (
        <p className="cc-sub">
          Você veio da ação {acao.ordem} da sua semana. Aprovar grava esta ação com o que você
          montou aqui.
        </p>
      ) : null}
      {estado.esperandoConfirmacao ? (
        <p className="cc-conta" role="alert">
          <span>
            Este benefício custa mais que a parte do ticket que você definiu como confortável.
            Clique em aprovar de novo para confirmar.
          </span>
        </p>
      ) : null}
      {decidida ? (
        <p className="cc-etiqueta cc-etiqueta--verde">{rotuloDaDecisao(estado.decisao)}</p>
      ) : null}
      {aviso ? (
        <p className="cc-sub" role="alert">
          {aviso}
        </p>
      ) : null}
      <div className="cc-linha-botoes">
        {decidida ? (
          <>
            <button
              className="cc-btn cc-btn--leve"
              type="button"
              disabled={gravando}
              onClick={() => gravar(desfazer(), (ordem) => desfazerNoBanco(casaId, ordem))}
            >
              Desfazer
            </button>
            {acao ? (
              <a className="cc-btn cc-btn--vazio" href={`/casa/${casaId}`}>
                Voltar para a semana
              </a>
            ) : null}
          </>
        ) : (
          <>
            <button className="cc-btn cc-btn--cheio" type="button" disabled={gravando} onClick={aprovar}>
              {estado.esperandoConfirmacao ? 'Confirmar e aprovar' : rotuloAprovar}
            </button>
            <button
              className="cc-btn cc-btn--leve"
              type="button"
              disabled={gravando}
              onClick={() =>
                gravar(clicarRecusar(), (ordem) => decidirNoBanco(casaId, ordem, 'recusada'))
              }
            >
              Agora não
            </button>
          </>
        )}
      </div>
    </>
  )
}
