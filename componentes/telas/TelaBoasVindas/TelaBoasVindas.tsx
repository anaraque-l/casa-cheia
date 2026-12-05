import Link from 'next/link'
import { DoorOpen, Utensils, ChartNoAxesCombined, FlaskConical, ArrowRight } from 'lucide-react'
import { RodapeDadosSinteticos } from '@/componentes/compostos/RodapeDadosSinteticos'

// A porta de entrada. Sem ela as telas não se ligam: quem abre o link cai no
// resultado de um restaurante que nunca descreveu.
//
// Desenho: o vermelho é CAMPO, não detalhe. O iFood usa a marca como superfície
// inteira, com tipo grande e linha curta, e é isso que tira a tela do padrão
// genérico de três cartões iguais. A afirmação vem primeiro e ocupa a tela; as
// escolhas vêm depois, neutras, para não disputar com ela.
//
// Partição da paleta: não há número nenhum aqui, então o vermelho pode ocupar
// tudo sem confundir marca com dado. Branco sobre #eb0033 mede 4,58.

const portas = [
  {
    destino: '/perfil',
    icone: Utensils,
    titulo: 'Medir o meu salão',
    texto: 'Um minuto pra contar como ele é. Depois, um número por dia.',
    principal: true,
  },
  {
    destino: '/resultado',
    icone: ChartNoAxesCombined,
    titulo: 'Ver funcionando',
    texto: 'A leitura pronta de uma casa de demonstração.',
    principal: false,
  },
  {
    destino: '/exemplos',
    icone: FlaskConical,
    titulo: 'Comparar três casas',
    texto: 'Evidência forte, média e inconclusiva, lado a lado.',
    principal: false,
  },
] as const

export function TelaBoasVindas() {
  return (
    <main className="portal">
      <section className="portal-campo">
        <div className="portal-dentro">
          <p className="portal-marca">
            <span className="portal-marca-icone">
              <DoorOpen aria-hidden="true" />
            </span>
            Casa Cheia
          </p>

          <h1 className="portal-chamada">
            Quanta gente nova o Comer Fora trouxe pro seu salão?
          </h1>

          <p className="portal-tese">
            Não quantos apareceram.
            <br />
            <strong>Quantos não viriam sem ele.</strong>
          </p>

          <p className="portal-metodo">
            O benefício fica sempre ligado para o seu cliente. O que muda é o
            aviso na mesa: o app sorteia os turnos da semana em que ele entra.
            Comparando turno com aviso e turno sem, o Casa Cheia separa quem veio
            por causa dele de quem viria de qualquer jeito.
          </p>
        </div>
      </section>

      <div className="portal-dentro portal-escolhas">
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
              <span className="porta-titulo">{porta.titulo}</span>
              <span className="porta-texto">{porta.texto}</span>
              <span className="porta-seta" aria-hidden="true">
                <ArrowRight />
              </span>
            </Link>
          ))}
        </nav>

        <RodapeDadosSinteticos />
      </div>
    </main>
  )
}
