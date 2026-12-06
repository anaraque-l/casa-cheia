import Link from 'next/link'

export type AbaAtiva = 'semana' | 'cartela' | 'horarios' | 'beneficio' | 'resultados'

export type CabecaDaCasaProps = {
  casaId: string
  /** "Cantina do Bairro · semana de 07/12". Texto, nunca número do motor. */
  onde: string
  ativa: AbaAtiva
}

const ABAS = [
  { chave: 'semana', rotulo: 'Sua semana', sufixo: '' },
  { chave: 'cartela', rotulo: 'Cartela', sufixo: '/cartela' },
  { chave: 'horarios', rotulo: 'Horários', sufixo: '/horarios' },
  { chave: 'beneficio', rotulo: 'Benefício', sufixo: '/beneficio' },
  { chave: 'resultados', rotulo: 'Resultados', sufixo: '/resultados' },
] as const

/**
 * O cabeçalho e as abas das telas da casa (telas 2 a 7 da proposta).
 *
 * O "Login simulado neste case" fica no cabeçalho, e não só na tela de entrada:
 * quem abrir o link direto numa tela interna precisa ver que isso é simulação.
 */
export function CabecaDaCasa({ casaId, onde, ativa }: CabecaDaCasaProps) {
  return (
    <>
      <div className="cc-cabeca">
        <span className="cc-marca">Casa Cheia</span>
        <span className="cc-onde">{onde}</span>
        <span className="cc-simulado">Login simulado neste case</span>
      </div>
      <nav>
        <ul className="cc-abas" aria-label="Seções do Casa Cheia">
          {ABAS.map((aba) => (
            <li key={aba.chave}>
              <Link
                href={`/casa/${casaId}${aba.sufixo}`}
                aria-current={aba.chave === ativa ? 'page' : undefined}
              >
                {aba.rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
