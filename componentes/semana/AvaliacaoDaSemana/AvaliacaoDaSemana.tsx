'use client'

import { useState, useTransition } from 'react'
import { responderAvaliacao, type RespostaDaDecisao } from '../../../app/acoes-do-dono'
import { fraseDaBarreira } from '../../../lib/privacidade/frase-da-barreira'
import {
  OPCOES_DE_UTILIDADE,
  pedeDetalhe,
  respostaAoDono,
  type Utilidade,
} from '../../../logica/avaliacao-da-semana'

/**
 * "As sugestões da semana passada ajudaram?" Três respostas e, para quem não
 * achou útil, um campo opcional. A opção marcada é gravada no banco e a tela
 * confirma; o texto do campo não sai da tela, e a tela diz isso antes do botão.
 */
export function AvaliacaoDaSemana({ casaId, pergunta }: { casaId: string; pergunta: string }) {
  const [utilidade, setUtilidade] = useState<Utilidade | null>(null)
  const [detalhe, setDetalhe] = useState('')
  const [enviada, setEnviada] = useState(false)
  const [salvo, setSalvo] = useState<boolean | null>(null)
  const [barreira, setBarreira] = useState<string | null>(null)
  const [pendente, iniciar] = useTransition()
  const nome = `utilidade-${casaId}`

  if (enviada && utilidade) {
    return (
      <div className="cc-avaliacao">
        <h3 id="avaliacao">{pergunta}</h3>
        <p role="status" className="cc-conta">
          {respostaAoDono(utilidade)}
        </p>
        {salvo ? (
          <p className="cc-etiqueta cc-etiqueta--verde">✓ Resposta salva</p>
        ) : (
          <p className="cc-sub">
            {barreira ?? 'A resposta ficou só nesta aba: não deu para salvar agora.'}
          </p>
        )}
      </div>
    )
  }

  return (
    <form
      className="cc-avaliacao"
      aria-labelledby="avaliacao"
      onSubmit={(e) => {
        e.preventDefault()
        if (!utilidade) return
        iniciar(async () => {
          const r: RespostaDaDecisao = await responderAvaliacao(casaId, utilidade).catch(
            () => ({ gravou: false, motivo: 'nao_gravou' }) as const
          )
          setSalvo(r.gravou)
          setBarreira(
            !r.gravou && (r.motivo === 'muitas_tentativas' || r.motivo === 'fora_do_ar')
              ? fraseDaBarreira(r.motivo)
              : null
          )
          setEnviada(true)
        })
      }}
    >
      <h3 id="avaliacao">{pergunta}</h3>
      <fieldset className="cc-opcoes">
        <legend className="cc-sub">
          Sua resposta ajuda o Casa Cheia a sugerir melhor nas próximas semanas.
        </legend>
        {OPCOES_DE_UTILIDADE.map((o) => (
          <label key={o.valor} className="cc-opcao">
            <input
              type="radio"
              name={nome}
              value={o.valor}
              checked={utilidade === o.valor}
              onChange={() => setUtilidade(o.valor)}
            />
            {o.rotulo}
          </label>
        ))}
      </fieldset>
      {pedeDetalhe(utilidade) ? (
        <label className="cc-campo">
          O que faltou? (opcional)
          <textarea
            rows={3}
            maxLength={280}
            value={detalhe}
            onChange={(e) => setDetalhe(e.target.value)}
          />
          <small>Não escreva nome nem telefone de cliente.</small>
        </label>
      ) : null}
      <p className="cc-sub">Salvamos só a opção marcada. O texto do campo não é guardado.</p>
      <div className="cc-linha-botoes" style={{ marginTop: 0 }}>
        <button className="cc-btn cc-btn--cheio" type="submit" disabled={!utilidade || pendente}>
          {pendente ? 'Salvando…' : 'Responder'}
        </button>
      </div>
    </form>
  )
}
