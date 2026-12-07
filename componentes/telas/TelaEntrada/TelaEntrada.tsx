'use client'

import { Suspense, use, useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heroi } from '@/componentes/semana/Heroi'
import { Moldura } from '@/componentes/semana/Moldura'
import { Passos } from '@/componentes/semana/Passos'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import type { CasaNaEntrada } from '@/mocks/casas'
import { apagarMinhaCasa, cadastrarNoBanco } from '@/app/acoes-da-entrada'
import { fraseDaBarreira } from '@/lib/privacidade/frase-da-barreira'

/**
 * Tela 1: boas-vindas e a escolha da casa (spec §5, §8.1 e §9).
 *
 * Cada casa é um cartão de login, com as iniciais e o nome do lugar, e entra
 * direto. As de exemplo usam dados simulados. Quem chega pela primeira vez
 * cadastra a própria casa com sugestões já preenchidas: só o ticket e a
 * margem, sem nome, e-mail, senha, telefone ou documento.
 *
 * O aceite da leitura é uma caixa que a pessoa marca, separada do botão de
 * entrar: aceite empacotado no login é o que a tela de limites critica. A casa
 * criada fica no banco, e este navegador guarda só qual é a dela (cookie do
 * servidor). Ela é apagada em 7 dias, e "Apagar meus dados" a remove do banco
 * com tudo o que é dela.
 *
 * A entrada da sua casa e as casas de exemplo ficam em blocos separados: uma
 * é o login, as outras são para ver como o Casa Cheia age em cada momento.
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

/** Sugestões do cadastro. A pessoa troca o que quiser antes de entrar. */
const SUGESTAO = { ticket: '70', margem: '30' }

export type MinhaCasaNaEntrada = { id: string; nome: string } | null

/** Duas letras para o ícone: a primeira das duas primeiras palavras que contam. */
export function iniciais(nome: string): string {
  const palavras = nome.trim().split(/\s+/).filter((p) => p.length > 2 || /^[A-ZÀ-Ú0-9]/.test(p))
  const letras = (palavras.length > 0 ? palavras : [nome.trim()]).slice(0, 2).map((p) => p[0] ?? '')
  return letras.join('').toUpperCase()
}

export function TelaEntrada({
  casas,
  minhaCasa,
}: {
  casas: Promise<CasaNaEntrada[]>
  minhaCasa: Promise<MinhaCasaNaEntrada>
}) {
  const [cadastrando, setCadastrando] = useState(false)
  const [apagada, setApagada] = useState(false)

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
          <h3 id="entrar">Entre na sua casa</h3>
          <p className="cc-sub">
            Você entra sem senha. A sua casa e as suas decisões ficam guardadas no Casa
            Cheia, este navegador só lembra qual casa é a sua, e ela é apagada em 7 dias.
            As casas de exemplo usam dados simulados.
          </p>
          {apagada ? (
            <p className="cc-etiqueta cc-etiqueta--verde" role="status">
              ✓ Seus dados foram apagados.
            </p>
          ) : null}
          <Suspense fallback={<p className="cc-sub">Carregando a sua casa…</p>}>
            <Logins
              minhaCasa={minhaCasa}
              cadastrando={cadastrando}
              aoAbrirCadastro={() => {
                setApagada(false)
                setCadastrando(true)
              }}
              aoApagar={() => setApagada(true)}
            />
          </Suspense>
        </Moldura>

        {cadastrando ? (
          <Moldura rotuladoPor="primeira-vez">
            <Cadastro aoCancelar={() => setCadastrando(false)} />
          </Moldura>
        ) : null}

        <Moldura rotuladoPor="exemplos">
          <h3 id="exemplos">Veja o Casa Cheia em outras casas</h3>
          <p className="cc-sub">
            Quatro casas de exemplo, com dados simulados, cada uma num momento do Comer
            Fora. Entre para ver as ações da semana e o que elas deram.
          </p>
          <Suspense fallback={<p className="cc-sub">Carregando as casas…</p>}>
            <Exemplos casas={casas} />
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

/** O login: a casa deste navegador, ou o "Primeira vez?" quando ainda não há. */
function Logins({
  minhaCasa,
  cadastrando,
  aoAbrirCadastro,
  aoApagar,
}: {
  minhaCasa: Promise<MinhaCasaNaEntrada>
  cadastrando: boolean
  aoAbrirCadastro: () => void
  aoApagar: () => void
}) {
  const minha = use(minhaCasa)

  return (
    <ul className="cc-logins">
      {minha ? (
        <li className="cc-login cc-login--minha" id="minha-casa">
          <div className="cc-login-topo">
            <span className="cc-avatar" aria-hidden="true">
              {iniciais(minha.nome)}
            </span>
            <span className="cc-login-nome">
              <strong>{minha.nome}</strong>
              <span className="cc-sub">Sua casa</span>
            </span>
          </div>
          <span className="cc-etiqueta cc-etiqueta--verde">✓ Este navegador lembra a sua casa</span>
          <Link className="cc-btn cc-btn--cheio" href={`/casa/${minha.id}`}>
            Entrar
          </Link>
          <ApagarMeusDados aoApagar={aoApagar} />
        </li>
      ) : (
        <li className="cc-login cc-login--nova">
          <div className="cc-login-topo">
            <span className="cc-avatar cc-avatar--nova" aria-hidden="true">
              +
            </span>
            <span className="cc-login-nome">
              <strong>Primeira vez?</strong>
              <span className="cc-sub">Cadastre a sua casa em 1 minuto.</span>
            </span>
          </div>
          <span className="cc-sub">As sugestões já vêm preenchidas. Troque o que quiser.</span>
          <button
            className="cc-btn cc-btn--cheio"
            type="button"
            onClick={aoAbrirCadastro}
            aria-expanded={cadastrando}
            aria-controls="primeira-vez"
          >
            Cadastrar minha casa
          </button>
        </li>
      )}
    </ul>
  )
}

/** As casas de exemplo, para ver o Casa Cheia em momentos diferentes do Comer Fora. */
function Exemplos({ casas }: { casas: Promise<CasaNaEntrada[]> }) {
  const lista = use(casas)
  return (
    <ul className="cc-logins">
      {lista.map((casa) => (
        <li className="cc-login" key={casa.id}>
          <div className="cc-login-topo">
            <span className="cc-avatar cc-avatar--exemplo" aria-hidden="true">
              {iniciais(casa.nome)}
            </span>
            <span className="cc-login-nome">
              <strong>{casa.nome}</strong>
              <span className="cc-sub">Casa de exemplo</span>
            </span>
          </div>
          <span className="cc-sub">
            {casa.estado ? (
              <>
                <b>{casa.estado.formatado}</b> {casa.estadoTexto}.{' '}
              </>
            ) : null}
            {casa.resumo}
          </span>
          <Link className="cc-btn cc-btn--vazio" href={`/casa/${casa.id}`}>
            Entrar
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** "Apagar meus dados", com uma confirmação antes: não tem volta. */
function ApagarMeusDados({ aoApagar }: { aoApagar: () => void }) {
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [apagando, iniciar] = useTransition()

  if (!confirmando) {
    return (
      <button className="cc-btn cc-btn--leve" type="button" onClick={() => setConfirmando(true)}>
        Apagar meus dados
      </button>
    )
  }
  return (
    <div className="cc-confirma" role="group" aria-label="Confirmar apagar meus dados">
      <span>Isso apaga a casa e tudo o que foi salvo dela. Não tem volta.</span>
      {erro ? (
        <p className="cc-erro" role="alert">
          {erro}
        </p>
      ) : null}
      <div className="cc-linha-botoes" style={{ marginTop: 0 }}>
        <button
          className="cc-btn cc-btn--cheio"
          type="button"
          disabled={apagando}
          onClick={() =>
            iniciar(async () => {
              try {
                await apagarMinhaCasa()
                aoApagar()
              } catch {
                setErro('Não deu para apagar agora. Tente de novo em instantes.')
              }
            })
          }
        >
          {apagando ? 'Apagando…' : 'Apagar'}
        </button>
        <button className="cc-btn cc-btn--leve" type="button" onClick={() => setConfirmando(false)}>
          Cancelar
        </button>
      </div>
    </div>
  )
}

/** O cadastro da primeira vez: ticket, margem e o aceite. Nome não se pede. */
function Cadastro({ aoCancelar }: { aoCancelar: () => void }) {
  const router = useRouter()
  const [ticket, setTicket] = useState(SUGESTAO.ticket)
  const [margem, setMargem] = useState(SUGESTAO.margem)
  const [aceite, setAceite] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [criando, setCriando] = useState(false)

  // O cadastro abre abaixo dos cartões: o foco vai até ele, em vez de ficar
  // no botão que o abriu.
  const regiao = useRef<HTMLDivElement>(null)
  useEffect(() => {
    regiao.current?.focus()
  }, [])

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    if (!aceite) return setErro('Marque a permissão para continuar.')
    setErro(null)
    setCriando(true)
    try {
      const r = await cadastrarNoBanco(Number(ticket), Number(margem), aceite)
      if (r.criou) {
        router.push(`/casa/${r.slug}`)
        return
      }
      setErro(
        r.motivo === 'invalido'
          ? r.mensagem
          : r.motivo === 'muitas_tentativas' || r.motivo === 'fora_do_ar'
            ? fraseDaBarreira(r.motivo)
            : 'Nesta versão não há banco ligado para criar a casa. Entre numa casa de exemplo.'
      )
    } catch {
      setErro('Não deu para criar a casa agora. Tente de novo em instantes.')
    }
    setCriando(false)
  }

  return (
    <div id="primeira-vez" ref={regiao} tabIndex={-1} role="region" aria-labelledby="primeira-vez-titulo">
      <h3 id="primeira-vez-titulo">Primeira vez: cadastre a sua casa</h3>
      <p className="cc-sub">
        Só o que o Casa Cheia não tem como ler do Comer Fora. Nada de nome, e-mail,
        senha, telefone ou documento: a sua casa aparece como &quot;Sua casa&quot; com
        um código.
      </p>
      <form onSubmit={entrar} noValidate>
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

        <div className="cc-conta" style={{ marginTop: 14 }}>
          <strong>O que o Casa Cheia lê</strong>
          <span>
            <b>Lê:</b> check-ins por dia e refeição, cartelas por número de selos, resgates
            e custo dos benefícios. Tudo somado.
          </span>
          <span>
            <b>Nunca lê:</b> nome, telefone ou histórico de cliente. Contagem pequena
            aparece como &quot;menos de 5&quot;.
          </span>
          <span>
            <b>Guarda:</b> o ticket e a margem que você digitou, junto com as ações da
            semana. O nome do restaurante não é pedido nem guardado.
          </span>
          <span>
            <b>Quem escreve:</b> o texto da semana é escrito por um modelo de IA do Google
            (Gemini). Ele recebe só os números somados da semana, nunca um nome. Nesta
            demonstração usamos o plano gratuito, em que o Google pode usar o pedido para
            melhorar os produtos dele.
          </span>
          <span>
            <b>Seu endereço (IP):</b> não é guardado. Só um código dele, que muda a cada
            dia, conta quantas vezes você usou o link, e é apagado no dia seguinte.
          </span>
          <span>
            <b>Limite:</b> por dia, até 3 casas criadas, 60 decisões e 3 recomeços por
            visitante, e 50 casas no total. Passou disso, a tela avisa e você volta amanhã.
          </span>
          <span>
            <b>Prazo:</b> a casa fica guardada por 7 dias e depois é apagada sozinha.
          </span>
          <span>
            <b>Pra quê:</b> só pra montar e medir as ações da sua semana.
          </span>
          <span>
            <b>Apagar antes:</b> &quot;Apagar meus dados&quot;, na entrada, tira a casa e
            tudo o que é dela, inclusive o registro das execuções da IA.
          </span>
          <span>
            <b>Neste case:</b> os números da casa vêm de um simulador. Nenhum dado real do
            iFood é usado.
          </span>
          <label className="cc-aceite">
            <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} />
            Permito que o Casa Cheia guarde o ticket e a margem que eu digitei e leia os números somados da
            minha casa.
          </label>
        </div>

        {erro ? (
          <p className="cc-erro" role="alert">
            {erro}
          </p>
        ) : null}
        <div className="cc-linha-botoes" style={{ marginTop: 10 }}>
          <button className="cc-btn cc-btn--cheio" type="submit" disabled={criando}>
            {criando ? 'Preparando a sua semana…' : 'Entrar'}
          </button>
          <button className="cc-btn cc-btn--leve" type="button" onClick={aoCancelar}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
