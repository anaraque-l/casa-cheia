'use client'

import { Suspense, use, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heroi } from '@/componentes/semana/Heroi'
import { Moldura } from '@/componentes/semana/Moldura'
import { Passos } from '@/componentes/semana/Passos'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import type { CasaNaEntrada } from '@/mocks/casas'
import { filtrarTextoLivre } from '@/lib/privacidade/texto-livre'
import { cadastrarNoBanco } from '@/app/acoes-da-entrada'
import { CHAVE_MINHA_CASA } from '@/logica/casa-criada'

/**
 * Tela 1: boas-vindas, entrada simulada pelo Portal do Parceiro, permissão de
 * escopo e as três casas de exemplo (spec §5, §8.1 e §9).
 *
 * Por que a permissão só aparece depois de "Entrar": a ordem importa. A §8.1
 * diz que o dono entra pelo Portal e **depois** permite o escopo; mostrar as
 * duas coisas ao mesmo tempo faria o aceite parecer parte do login, que é
 * exatamente o consentimento empacotado que a tela de limites critica.
 *
 * O login é simulado e pede só o nome do restaurante: sem e-mail, senha,
 * telefone ou documento. Depois de permitir, a pessoa completa ticket e margem
 * e a casa é criada no banco, marcada como sintética. O atalho para ela fica
 * guardado só nesta aba.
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

type Fase = 'fora' | 'nome' | 'dentro'
type MinhaCasa = { slug: string; nome: string }

/** Duas letras para o avatar: a primeira das duas primeiras palavras. */
function iniciais(nome: string): string {
  const palavras = nome.trim().split(/\s+/).filter((p) => p.length > 2 || /^[A-ZÀ-Ú]/.test(p))
  const letras = (palavras.length > 0 ? palavras : [nome.trim()]).slice(0, 2).map((p) => p[0])
  return letras.join('').toUpperCase()
}

const assinarNada = () => () => {}

function lerMinhaCasa(salva: string | null): MinhaCasa | null {
  if (!salva) return null
  try {
    const casa = JSON.parse(salva) as MinhaCasa
    return typeof casa.slug === 'string' && typeof casa.nome === 'string' ? casa : null
  } catch {
    return null
  }
}

/** O que o nome não pode ter. `null` quando passa. A conferência vale de novo no servidor. */
function problemaNoNome(nome: string): string | null {
  const limpo = nome.trim()
  if (limpo.length < 2 || limpo.length > 60) return 'Escreva o nome do restaurante, com 2 a 60 letras.'
  if (filtrarTextoLivre(limpo).achados.length > 0) {
    return 'Use só o nome do restaurante, sem telefone, e-mail ou documento.'
  }
  return null
}

export function TelaEntrada({ casas }: { casas: Promise<CasaNaEntrada[]> }) {
  const router = useRouter()
  const [fase, setFase] = useState<Fase>('fora')
  const [nome, setNome] = useState('')
  const [erroNome, setErroNome] = useState<string | null>(null)
  const [permitiu, setPermitiu] = useState(false)
  const [ticket, setTicket] = useState('70')
  const [margem, setMargem] = useState('30')
  const [criando, setCriando] = useState(false)
  const [erroCasa, setErroCasa] = useState<string | null>(null)
  const [minhaCasa, setMinhaCasa] = useState<MinhaCasa | null>(null)

  // Quem já criou a casa nesta aba e voltou à entrada encontra o perfil e o
  // atalho para ela, em vez de começar de novo. No servidor não há aba: nada.
  const salva = useSyncExternalStore(
    assinarNada,
    () => sessionStorage.getItem(CHAVE_MINHA_CASA),
    () => null
  )
  const lembrada = useMemo(() => lerMinhaCasa(salva), [salva])
  const casaPronta = minhaCasa ?? lembrada
  const faseVista: Fase = casaPronta ? 'dentro' : fase
  const nomeVisto = casaPronta?.nome ?? nome
  const permitiuVisto = permitiu || casaPronta !== null

  // A cada passo, o foco vai para o que veio de novo, em vez de cair no topo.
  const campoNome = useRef<HTMLInputElement>(null)
  const permissao = useRef<HTMLDivElement>(null)
  const completar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (fase === 'nome') campoNome.current?.focus()
  }, [fase])

  function conectar(e: React.FormEvent) {
    e.preventDefault()
    const problema = problemaNoNome(nome)
    setErroNome(problema)
    if (problema) return
    setNome(nome.trim().replace(/\s+/g, ' '))
    setFase('dentro')
    requestAnimationFrame(() => permissao.current?.focus())
  }

  function sair() {
    sessionStorage.removeItem(CHAVE_MINHA_CASA)
    setMinhaCasa(null)
    setPermitiu(false)
    setErroCasa(null)
    setFase('fora')
  }

  function permitir() {
    setPermitiu(true)
    requestAnimationFrame(() => completar.current?.focus())
  }

  async function criarCasa(e: React.FormEvent) {
    e.preventDefault()
    setErroCasa(null)
    setCriando(true)
    try {
      const r = await cadastrarNoBanco(nome, Number(ticket), Number(margem))
      if (r.criou) {
        const casa = { slug: r.slug, nome }
        sessionStorage.setItem(CHAVE_MINHA_CASA, JSON.stringify(casa))
        setMinhaCasa(casa)
        router.push(`/casa/${r.slug}`)
        return
      }
      setErroCasa(
        r.motivo === 'invalido'
          ? r.mensagem
          : 'Nesta versão não há banco ligado para criar a casa. Abra uma casa de exemplo abaixo.'
      )
    } catch {
      setErroCasa('Não deu para criar a casa agora. Tente de novo em instantes.')
    }
    setCriando(false)
  }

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
            simulado e só o nome do restaurante é pedido. Nenhum dado pessoal entra.
          </p>

          {faseVista === 'fora' ? (
            <div className="cc-linha-botoes" style={{ marginTop: 0 }}>
              <button className="cc-btn cc-btn--cheio" type="button" onClick={() => setFase('nome')}>
                Entrar com o Portal do Parceiro
              </button>
            </div>
          ) : null}

          {faseVista === 'nome' ? (
            <form className="cc-conta" onSubmit={conectar} noValidate>
              <label className="cc-campo">
                Nome do restaurante
                <input
                  ref={campoNome}
                  type="text"
                  autoComplete="organization"
                  maxLength={60}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  aria-invalid={erroNome ? true : undefined}
                  aria-describedby="nome-ajuda"
                />
              </label>
              <span id="nome-ajuda" className="cc-sub">
                Só o nome da casa. Não escreva e-mail, telefone nem documento.
              </span>
              {erroNome ? (
                <p className="cc-erro" role="alert">
                  {erroNome}
                </p>
              ) : null}
              <div className="cc-linha-botoes" style={{ marginTop: 6 }}>
                <button className="cc-btn cc-btn--cheio" type="submit">
                  Conectar
                </button>
                <button className="cc-btn cc-btn--leve" type="button" onClick={() => setFase('fora')}>
                  Voltar
                </button>
              </div>
            </form>
          ) : null}

          {faseVista === 'dentro' ? (
            <div className="cc-perfil">
              <span className="cc-avatar" aria-hidden="true">
                {iniciais(nomeVisto)}
              </span>
              <span className="cc-perfil-nome">
                <strong>{nomeVisto}</strong>
                <span className="cc-sub">Conta do Portal conectada · simulação</span>
              </span>
              <button className="cc-btn cc-btn--leve" type="button" onClick={sair}>
                Sair
              </button>
            </div>
          ) : null}

          {faseVista === 'dentro' && !permitiuVisto ? (
            <div
              className="cc-conta"
              aria-labelledby="permissao-titulo"
              role="region"
              tabIndex={-1}
              ref={permissao}
            >
              <strong id="permissao-titulo">Agora você permite o que o Casa Cheia lê</strong>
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
              <div className="cc-linha-botoes" style={{ marginTop: 6 }}>
                <button className="cc-btn cc-btn--cheio" type="button" onClick={permitir}>
                  Permitir
                </button>
                <button className="cc-btn cc-btn--leve" type="button" onClick={sair}>
                  Agora não
                </button>
              </div>
            </div>
          ) : null}

          {faseVista === 'dentro' && permitiuVisto && casaPronta ? (
            <div className="cc-linha-botoes" style={{ marginTop: 0 }}>
              <Link className="cc-btn cc-btn--cheio" href={`/casa/${casaPronta.slug}`}>
                Abrir minha casa
              </Link>
            </div>
          ) : null}

          {faseVista === 'dentro' && permitiuVisto && !casaPronta ? (
            <div
              className="cc-conta"
              aria-labelledby="completar-titulo"
              role="region"
              tabIndex={-1}
              ref={completar}
            >
              <strong id="completar-titulo">✓ Permissão concedida. Complete a casa em 1 minuto</strong>
              <span>
                São os dois números que o Casa Cheia não tem como ler do Comer Fora, e sem
                eles a conta do benefício não fecha.
              </span>
              <form onSubmit={criarCasa} noValidate>
                <div className="cc-campos">
                  <label className="cc-campo">
                    Ticket médio por pessoa (R$)
                    <input
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={1000}
                      value={ticket}
                      onChange={(e) => setTicket(e.target.value)}
                    />
                  </label>
                  <label className="cc-campo">
                    Margem do prato (%)
                    <input
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={100}
                      value={margem}
                      onChange={(e) => setMargem(e.target.value)}
                    />
                  </label>
                </div>
                {erroCasa ? (
                  <p className="cc-erro" role="alert">
                    {erroCasa}
                  </p>
                ) : null}
                <p className="cc-sub" style={{ marginTop: 8 }}>
                  Neste case a casa nasce vazia, no primeiro dia de uso, e fica guardada até a
                  demonstração recomeçar. Você também pode só olhar as casas de exemplo abaixo.
                </p>
                <div className="cc-linha-botoes" style={{ marginTop: 6 }}>
                  <button className="cc-btn cc-btn--cheio" type="submit" disabled={criando}>
                    {criando ? 'Criando a casa…' : 'Criar minha casa'}
                  </button>
                </div>
              </form>
            </div>
          ) : null}
        </Moldura>

        <Moldura rotuladoPor="exemplos">
          <h3 id="exemplos">Ou entre numa casa de exemplo</h3>
          <p className="cc-sub">
            Três casas sintéticas, escolhidas por estado: elas cobrem o laço inteiro, do
            arranque frio ao resultado medido.
          </p>
          <Suspense fallback={<p className="cc-sub">Carregando as casas…</p>}>
            <ListaDeCasas casas={casas} permitiu={permitiuVisto} />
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
