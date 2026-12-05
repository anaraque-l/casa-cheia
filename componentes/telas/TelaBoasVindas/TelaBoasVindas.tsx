import Link from 'next/link'
import { DoorOpen, Utensils, ChartNoAxesCombined, FlaskConical, ArrowRight } from 'lucide-react'
import { RodapeDadosSinteticos } from '@/componentes/compostos/RodapeDadosSinteticos'

// A porta de entrada. Ela existe porque sem ela as telas não se ligam: quem abre
// o link caía direto no resultado de um restaurante que nunca descreveu.
//
// Esta é a única tela sem o chassi do aplicativo (menu lateral e cabeçalho). O
// menu só aparece depois que a pessoa escolhe uma porta — antes disso ele
// ofereceria os destinos duas vezes e a escolha perderia o sentido.
//
// Partição da paleta: tudo aqui é marca, não dado. O vermelho pode pintar a ação
// principal porque não há número nenhum nesta tela para ele confundir.

const portas = [
  {
    destino: '/perfil',
    icone: Utensils,
    titulo: 'Começar pela minha casa',
    texto:
      'Conte como é o seu salão. É uma vez só — depois o produto pede um número por dia, e só.',
    principal: true,
  },
  {
    destino: '/resultado',
    icone: ChartNoAxesCombined,
    titulo: 'Ver a solução funcionando',
    texto:
      'Um restaurante de demonstração com a leitura pronta: gente a mais, custo, margem e o nível de evidência ao lado de cada número.',
    principal: false,
  },
  {
    destino: '/exemplos',
    icone: FlaskConical,
    titulo: 'Ver os casos de exemplo',
    texto:
      'Três casas: uma com evidência forte, uma média e uma inconclusiva. Servem de guia para ler a sua.',
    principal: false,
  },
] as const

export function TelaBoasVindas() {
  return (
    <main className="portal">
      <div className="portal-dentro">
        <p className="portal-marca">
          <span className="marca-icone">
            <DoorOpen aria-hidden="true" />
          </span>
          Casa Cheia
        </p>

        <h1 className="portal-chamada">
          Quanta gente nova o Comer Fora trouxe pro seu salão?
        </h1>

        <p className="portal-apoio">
          Não quantos apareceram. <strong>Quantos não viriam sem ele</strong> — com o
          nível de evidência ao lado de cada número, para você saber o quanto dá para
          confiar em cada um.
        </p>

        <nav className="portal-portas" aria-label="Por onde começar">
          {portas.map(porta => (
            <Link
              key={porta.destino}
              href={porta.destino}
              className={porta.principal ? 'porta porta--principal' : 'porta'}
            >
              <span className="porta-icone">
                <porta.icone aria-hidden="true" />
              </span>
              <span className="porta-titulo">
                {porta.titulo}
                <ArrowRight className="porta-seta" aria-hidden="true" />
              </span>
              <span className="porta-texto">{porta.texto}</span>
            </Link>
          ))}
        </nav>

        <RodapeDadosSinteticos />
      </div>
    </main>
  )
}
