import { Selo } from '../../base'
import { RodapeDadosSinteticos } from '../../compostos/RodapeDadosSinteticos'
import type { TelaLimitesProps } from './tipos'
export function TelaLimites({limites}:TelaLimitesProps) {return <><div className="pagina-topo"><div><h1>O que este produto não sabe</h1><p>Uma leitura honesta também mostra onde ela termina.</p></div><Selo>Os limites do case</Selo></div><div className="formulario">{limites.map(limite => <section className="limite" key={limite.titulo}><h2>{limite.titulo}</h2><p>{limite.texto}</p></section>)}</div><RodapeDadosSinteticos/></>}

