import Link from 'next/link'
import { Moldura } from '../../semana/Moldura'
import { PRAZO_DA_CASA_CRIADA_EM_DIAS } from '../../../lib/db/cadastro'

/**
 * A tela de "não encontrado", em português e na casca das outras telas.
 *
 * Sem ela o Next mostra a página padrão, em inglês, e a pessoa chega nela por
 * um caminho normal: apagou a casa, ou a casa venceu no prazo. Então o texto
 * explica esse caso sem assustar e leva de volta à entrada. O prazo vem da
 * mesma constante que apaga a casa, não de um número escrito aqui.
 */
export function TelaNaoEncontrada({ daCasa = false }: { daCasa?: boolean }) {
  return (
    <div className="cc-tela">
      <div className="cc-cabeca">
        <span className="cc-marca">Casa Cheia</span>
        <span className="cc-onde">no seu Comer Fora</span>
      </div>

      <main className="cc-envelope cc-corpo">
        <Moldura rotuladoPor="nao-encontrada">
          <h1 id="nao-encontrada">
            {daCasa ? 'Não achamos esta casa' : 'Não achamos esta página'}
          </h1>
          {daCasa ? (
            <p className="cc-sub">
              Pode ser que você tenha apagado a casa, ou que ela tenha passado do prazo:
              a casa que você cadastra fica guardada por {PRAZO_DA_CASA_CRIADA_EM_DIAS} dias
              e depois é apagada. Para ver a sua semana de novo, cadastre outra casa ou
              entre numa casa de exemplo.
            </p>
          ) : (
            <p className="cc-sub">
              O endereço pode estar errado, ou a página não existe mais. Volte para a
              entrada para cadastrar a sua casa ou entrar numa casa de exemplo.
            </p>
          )}
          <div className="cc-linha-botoes">
            <Link className="cc-btn cc-btn--cheio" href="/">
              Voltar para a entrada
            </Link>
          </div>
        </Moldura>
      </main>
    </div>
  )
}
