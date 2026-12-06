import Link from 'next/link'

export type AbaAtiva =
  | 'semana'
  | 'cartela'
  | 'horarios'
  | 'beneficio'
  | 'kit'
  | 'resultados'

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
  { chave: 'kit', rotulo: 'Kit', sufixo: '/kit' },
  { chave: 'resultados', rotulo: 'Resultados', sufixo: '/resultados' },
] as const

/**
 * O cabeçalho e as abas das telas da casa (telas 2 a 7 da proposta).
 *
 * O "Login simulado neste case" fica no cabeçalho, e não só na tela de entrada:
 * quem abrir o link direto numa tela interna precisa ver que isso é simulação.
 */
function iniciaisDe(nome: string): string {
  return nome
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

export function CabecaDaCasa({ casaId, onde, ativa }: CabecaDaCasaProps) {
  // `onde` chega como "Nome da casa · semana de 07/12": o nome vai para o
  // selo da casa conectada, o resto fica ao lado dele.
  const [nome, ...resto] = onde.split(' · ')
  return (
    <>
      <div className="cc-cabeca">
        <span className="cc-marca">Casa Cheia</span>
        <span className="cc-simulado">Login simulado neste case</span>
        {/*
         * A saída fica à vista, e não escondida num menu: quem entrou por um
         * login tem que poder sair por onde entrou. Voltar para `/` derruba a
         * permissão de escopo junto, porque ela vive na tela de entrada.
         */}
        <Link href="/" className="cc-sair">
          Sair
        </Link>
      </div>
      <div className="cc-conectada">
        <span className="cc-conectada-icone" aria-hidden="true">
          {iniciaisDe(nome)}
        </span>
        <span className="cc-conectada-texto">
          <b>{nome}</b>
          <span>
            Conectada pelo Portal do Parceiro{resto.length > 0 ? ` · ${resto.join(' · ')}` : ''}
          </span>
        </span>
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
