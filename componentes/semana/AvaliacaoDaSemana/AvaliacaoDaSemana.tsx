'use client'

import { useState } from 'react'
import {
  OPCOES_DE_UTILIDADE,
  pedeDetalhe,
  respostaAoDono,
  type Utilidade,
} from '../../../logica/avaliacao-da-semana'

/**
 * "As sugestões da semana passada ajudaram?" Três respostas e, para quem não
 * achou útil, um campo opcional. Nada é gravado: a tela diz isso antes do
 * botão, para o dono não achar que mandou algo.
 */
export function AvaliacaoDaSemana({ casaId }: { casaId: string }) {
  const [utilidade, setUtilidade] = useState<Utilidade | null>(null)
  const [detalhe, setDetalhe] = useState('')
  const [enviada, setEnviada] = useState(false)
  const nome = `utilidade-${casaId}`

  if (enviada && utilidade) {
    return (
      <div className="cc-avaliacao">
        <h3 id="avaliacao">As sugestões da semana passada ajudaram?</h3>
        <p role="status" className="cc-conta">
          {respostaAoDono(utilidade)}
        </p>
        <p className="cc-sub">Neste case a resposta fica só nesta aba, e não é gravada.</p>
      </div>
    )
  }

  return (
    <form
      className="cc-avaliacao"
      aria-labelledby="avaliacao"
      onSubmit={(e) => {
        e.preventDefault()
        if (utilidade) setEnviada(true)
      }}
    >
      <h3 id="avaliacao">As sugestões da semana passada ajudaram?</h3>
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
      <p className="cc-sub">Neste case a resposta fica só nesta aba, e não é gravada.</p>
      <div className="cc-linha-botoes" style={{ marginTop: 0 }}>
        <button className="cc-btn cc-btn--cheio" type="submit" disabled={!utilidade}>
          Responder
        </button>
      </div>
    </form>
  )
}
