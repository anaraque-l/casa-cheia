'use client'

import { Suspense, use, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Heroi } from '@/componentes/semana/Heroi'
import { Moldura } from '@/componentes/semana/Moldura'
import { Passos } from '@/componentes/semana/Passos'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import type { CasaNaEntrada } from '@/mocks/casas'

/**
 * Tela 1: boas-vindas, entrada simulada pelo Portal do Parceiro, permissão de
 * escopo e as três casas de exemplo (spec §5, §8.1 e §9).
 *
 * Por que a permissão só aparece depois de "Entrar": a ordem importa. A §8.1
 * diz que o dono entra pelo Portal e **depois** permite o escopo; mostrar as
 * duas coisas ao mesmo tempo faria o aceite parecer parte do login, que é
 * exatamente o consentimento empacotado que a tela de limites critica.
 *
 * Entrar e permitir não gravam nada: não há conta, não há e-mail, e o id da
 * casa é sintético. O estado vive enquanto esta aba estiver aberta.
 */
const PASSOS = [
  {
    destaque: 'Permita a leitura',
    resto: 'do seu Comer Fora. Só números somados, nunca o cliente.',
  },
  {
    destaque: 'Toda segunda',
    resto: 'receba três ações prontas, com custo e motivo.',
  },
  {
    destaque: 'Aprove, ajuste ou recuse.',
    resto: 'Na outra semana, o Casa Cheia mostra o que mudou.',
  },
] as const

export function TelaEntrada({ casas }: { casas: Promise<CasaNaEntrada[]> }) {
  const [entrou, setEntrou] = useState(false)
  const [permitiu, setPermitiu] = useState(false)
  // Depois de entrar, o botão some e vira aviso. O foco vai para a permissão,
  // que é o próximo passo, em vez de cair no topo da página.
  const permissao = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (entrou) permissao.current?.focus()
  }, [entrou])

  return (
    <div className="cc-tela">
      <div className="cc-cabeca">
        <span className="cc-marca">Casa Cheia</span>
        <span className="cc-onde">no seu Comer Fora</span>
        <span className="cc-simulado">Login simulado neste case</span>
      </div>

      <Heroi
        titulo="Toda segunda, três ações pra encher o salão"
        chamada="A IA lê o seu Comer Fora, acha onde a casa perde gente e prepara o cupom, a cartela e o material. Você aprova."
      />

      <main className="cc-envelope cc-corpo">
        <Passos passos={PASSOS} />

        <Moldura rotuladoPor="entrar">
          <h3 id="entrar">Entrar com a conta do Portal do Parceiro</h3>
          <p className="cc-sub">
            Sem e-mail nem senha novos: você usa a conta que já tem. Neste case o login é
            simulado, nenhum dado pessoal é pedido e a casa é identificada por um número
            interno.
          </p>
          {entrou ? (
            <p className="cc-etiqueta cc-etiqueta--verde">
              ✓ Conta do Portal conectada (simulação)
            </p>
          ) : (
            <div className="cc-linha-botoes" style={{ marginTop: 0 }}>
              <button
                className="cc-btn cc-btn--cheio"
                type="button"
                onClick={() => setEntrou(true)}
                aria-expanded={false}
                aria-controls="permissao"
              >
                Entrar com o Portal do Parceiro
              </button>
            </div>
          )}

          {entrou ? (
            <div
              className="cc-conta"
              id="permissao"
              aria-labelledby="permissao-titulo"
              role="region"
              tabIndex={-1}
              ref={permissao}
            >
              <strong id="permissao-titulo">
                Agora você permite o que o Casa Cheia lê
              </strong>
              <span>
                <b>Lê:</b> check-ins por dia e refeição, cartelas por número de selos,
                resgates e custo dos benefícios. Tudo somado.
              </span>
              <span>
                <b>Nunca lê:</b> nome, telefone ou histórico de cliente. Contagem pequena
                aparece como &quot;menos de 5&quot;.
              </span>
              <span>
                <b>Pra quê:</b> só pra montar e medir as ações da sua semana.
              </span>
              <span>
                <b>Revogar:</b> você revoga quando quiser, e aí os dados da casa são
                apagados.
              </span>
              <span>
                <b>Neste case:</b> estes números vêm de um simulador com o mesmo formato que o
                Comer Fora entregaria. Nenhum dado real do iFood é usado.
              </span>
              {permitiu ? (
                <p className="cc-etiqueta cc-etiqueta--verde">
                  ✓ Permissão concedida nesta aba. Escolha uma casa abaixo.
                </p>
              ) : (
                <div className="cc-linha-botoes" style={{ marginTop: 6 }}>
                  <button
                    className="cc-btn cc-btn--cheio"
                    type="button"
                    onClick={() => setPermitiu(true)}
                  >
                    Permitir
                  </button>
                  <button
                    className="cc-btn cc-btn--leve"
                    type="button"
                    onClick={() => setEntrou(false)}
                  >
                    Agora não
                  </button>
                </div>
              )}
            </div>
          ) : null}

          <details className="cc-detalhe">
            <summary>Primeira vez? Complete a casa em 1 minuto</summary>
            <div className="cc-campos" style={{ marginTop: 8 }}>
              <label className="cc-campo">
                Ticket médio (R$)
                <input type="number" inputMode="decimal" min={1} defaultValue={70} />
              </label>
              <label className="cc-campo">
                Margem do prato (%)
                <input type="number" inputMode="decimal" min={1} max={100} defaultValue={30} />
              </label>
            </div>
            <p style={{ marginTop: 8 }}>
              São os dois números que o Casa Cheia não tem como ler do Comer Fora, e sem
              eles a conta do benefício não fecha. Nome, cidade, cartela e benefícios já
              vêm do Comer Fora. Neste case, são gerados, e a tela avisa.
            </p>
          </details>
        </Moldura>

        <Moldura rotuladoPor="exemplos">
          <h3 id="exemplos">Ou entre numa casa de exemplo</h3>
          <p className="cc-sub">
            Três casas sintéticas, escolhidas por estado: elas cobrem o laço inteiro, do
            arranque frio ao resultado medido.
          </p>
          <Suspense fallback={<p className="cc-sub">Carregando as casas…</p>}>
            <ListaDeCasas casas={casas} permitiu={permitiu} />
          </Suspense>
        </Moldura>


        <Moldura rotuladoPor="frio">
          <span className="cc-etiqueta cc-etiqueta--rosa">Café da Praça · semana 1</span>
          <h3 id="frio">Na primeira semana, o Casa Cheia não inventa diagnóstico</h3>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15 }}>
            <li>
              <b>Já dá pra fazer:</b> montar a cartela e o primeiro benefício, com custo e
              faixa, e imprimir a peça do kit.
            </li>
            <li>
              <b>Ainda não sei:</b> onde as cartelas param e quais turnos estão vazios. A
              tela diz quantas semanas faltam, e não arrisca um veredito no lugar.
            </li>
          </ul>
        </Moldura>
      </main>

      <RodapeDoCase />
    </div>
  )
}

/** As casas de exemplo, lidas do banco pela página. */
function ListaDeCasas({
  casas,
  permitiu,
}: {
  casas: Promise<CasaNaEntrada[]>
  permitiu: boolean
}) {
  const lista = use(casas)
  return (
    <ul className="cc-casas">
      {lista.map((casa) => (
        <li className="cc-conta" key={casa.id}>
          <strong>{casa.nome}</strong>
          <span>
            {casa.estado ? (
              <>
                <b>{casa.estado.formatado}</b> {casa.estadoTexto}.{' '}
              </>
            ) : null}
            {casa.resumo}
          </span>
          {permitiu ? (
            <Link
              className="cc-btn cc-btn--vazio"
              style={{ width: 'max-content' }}
              href={`/casa/${casa.id}`}
            >
              Entrar nesta casa
            </Link>
          ) : (
            <span className="cc-sub">
              Entre pelo Portal e permita a leitura para abrir esta casa.
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
