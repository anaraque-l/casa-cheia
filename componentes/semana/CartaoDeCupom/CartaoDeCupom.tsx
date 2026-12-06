export type CartaoDeCupomProps = {
  /** "Desconto de", "Cashback de", "Leve 2, pague 1". */
  tipo: string
  /** Já formatado pelo motor (`formatarPtBr`). O componente nunca formata número. */
  valorFormatado: string
  casa: string
  /** Iniciais da casa, para o lugar do logotipo. */
  iniciais: string
  regra: string
  dias: string
}

/**
 * O cartão de cupom no desenho do app (tela 5 da proposta).
 *
 * Recebe texto pronto, nunca número cru: a regra da §4 da spec é que nenhum
 * número chega à tela fora do dicionário de números nomeados do motor. Este
 * componente é só a moldura visual desse texto.
 */
export function CartaoDeCupom({
  tipo,
  valorFormatado,
  casa,
  iniciais,
  regra,
  dias,
}: CartaoDeCupomProps) {
  return (
    <div className="cc-cupom">
      <div className="cc-cupom-topo">
        <span style={{ fontWeight: 800 }}>Casa Cheia</span>
        <span className="cc-cupom-tipo">
          {tipo}
          <strong className="cc-cupom-valor">{valorFormatado}</strong>
        </span>
      </div>
      <div className="cc-cupom-meio">
        <span className="cc-cupom-logo" aria-hidden="true">
          {iniciais}
        </span>
        <span>
          <b>{casa}</b>
          <small>{regra}</small>
        </span>
      </div>
      <p className="cc-cupom-pe">Pra comer fora · {dias}</p>
    </div>
  )
}
