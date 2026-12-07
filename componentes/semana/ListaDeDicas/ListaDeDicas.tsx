import type { Dica } from '@/logica/dicas-da-casa'

/**
 * As dicas da casa, num cartão só. A dica extra leva a etiqueta "Extra" para
 * não parecer a mesma coisa que a geral: uma vale para qualquer casa, a outra
 * nasce da leitura desta. Sem dica, não desenha nada.
 */
export function ListaDeDicas({ dicas }: { dicas: readonly Dica[] }) {
  if (dicas.length === 0) return null
  return (
    <div className="cc-moldura">
      <section className="cc-cartao" aria-labelledby="dicas">
        <h3 id="dicas">{dicas.length === 1 ? 'Dica para esta semana' : 'Dicas para esta semana'}</h3>
        <ul className="cc-lista-limpa">
          {dicas.map((dica) => (
            <li key={dica.id}>
              {dica.escopo === 'extra' ? (
                <span className="cc-etiqueta cc-etiqueta--cinza">Extra</span>
              ) : null}
              <p>
                <b>{dica.titulo}.</b> {dica.texto}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
