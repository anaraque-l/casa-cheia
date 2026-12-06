'use client'

import { Suspense, use, useState, useTransition } from 'react'
import Link from 'next/link'
import { Moldura } from '@/componentes/semana/Moldura'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { apagarMinhaCasa, conectarMinhaCasa, type RespostaDaConexao } from '@/app/acoes-da-casa-conectada'
import type { CasaConectada } from '@/lib/db/casa-conectada'

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const

const MOTIVO: Record<Exclude<RespostaDaConexao, { gravou: true }>['motivo'], string> = {
  sem_banco: 'Este ambiente está sem banco, então nada foi salvo.',
  pedido_invalido: 'Confira os campos: ticket em reais, margem entre 1% e 99%, pelo menos um dia e o aceite marcado.',
  dado_pessoal: 'O nome da casa parece ter e-mail ou telefone. Escreva só o nome da casa.',
  ja_conectada: 'Este navegador já tem uma casa conectada. Apague a atual para conectar outra.',
}

const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const porcento = (v: number) => `${(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

/**
 * Conectar a própria casa, fora dos cases. O dono digita só o que o Comer Fora
 * não tem como ler (ticket e margem), o nome e os dias do benefício, e aceita
 * o uso. Fica salvo no banco, a tela mostra o que foi salvo, e "Apagar meus
 * dados" remove tudo. Os cases de exemplo continuam abertos, sem conectar.
 */
export function TelaConectar({ casa }: { casa: Promise<CasaConectada | null> }) {
  return (
    <div className="cc-tela">
      <div className="cc-cabeca">
        <Link href="/" className="cc-marca">Casa Cheia</Link>
        <span className="cc-onde">Conectar minha casa</span>
      </div>
      <main className="cc-envelope cc-corpo">
        <Suspense fallback={<p className="cc-sub">Procurando a sua casa…</p>}>
          <Conteudo casa={casa} />
        </Suspense>
        <p className="cc-sub">
          <Link href="/">Voltar para as casas de exemplo</Link>, que abrem sem conectar nada.
        </p>
      </main>
      <RodapeDoCase />
    </div>
  )
}

function Conteudo({ casa }: { casa: Promise<CasaConectada | null> }) {
  const salva = use(casa)
  return salva ? <CasaSalva casa={salva} /> : <Formulario />
}

function CasaSalva({ casa }: { casa: CasaConectada }) {
  const [pendente, iniciar] = useTransition()
  const [apagou, setApagou] = useState(false)
  if (apagou) {
    return (
      <Moldura rotuladoPor="apagada">
        <h3 id="apagada">Seus dados foram apagados</h3>
        <p role="status" className="cc-sub">A casa, o aceite e as respostas dela saíram do banco.</p>
      </Moldura>
    )
  }
  const quando = new Date(casa.conectadaEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
  return (
    <Moldura rotuladoPor="salva">
      <p className="cc-etiqueta cc-etiqueta--verde" role="status">✓ Salvo em {quando}</p>
      <h3 id="salva">{casa.nome}</h3>
      <ul className="cc-conta" style={{ listStyle: 'none', margin: 0 }}>
        <li><b>Ticket médio:</b> {reais(casa.ticket)} por pessoa</li>
        <li><b>Margem do prato:</b> {porcento(casa.margem)}</li>
        <li><b>Dias do benefício:</b> {casa.dias.map((d) => DIAS[d]).join(', ')}</li>
      </ul>
      <p className="cc-sub">
        É só isso que fica guardado: números da casa, nenhum dado de cliente. Quando a leitura do
        Comer Fora estiver ligada, é com esses números que o Casa Cheia fecha a conta do benefício.
      </p>
      <div className="cc-linha-botoes">
        <button
          type="button"
          className="cc-btn cc-btn--leve"
          disabled={pendente}
          onClick={() =>
            iniciar(async () => {
              await apagarMinhaCasa()
              setApagou(true)
            })
          }
        >
          {pendente ? 'Apagando…' : 'Apagar meus dados'}
        </button>
      </div>
    </Moldura>
  )
}

function Formulario() {
  const [pendente, iniciar] = useTransition()
  const [erro, setErro] = useState<string | null>(null)
  const [dias, setDias] = useState<number[]>([2, 3])

  return (
    <Moldura rotuladoPor="conectar">
      <h3 id="conectar">Conectar minha casa</h3>
      <p className="cc-sub">
        Quatro campos. São os números que o Casa Cheia não tem como ler do Comer Fora.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          const pedido = {
            nome: String(f.get('nome') ?? ''),
            ticket: Number(String(f.get('ticket') ?? '').replace(',', '.')),
            margem: Number(String(f.get('margem') ?? '').replace(',', '.')) / 100,
            dias,
            aceite: f.get('aceite') === 'on',
          }
          setErro(null)
          iniciar(async () => {
            const r = await conectarMinhaCasa(pedido)
            if (!r.gravou) setErro(MOTIVO[r.motivo])
          })
        }}
      >
        <label className="cc-campo">
          Nome da casa
          <input name="nome" required minLength={2} maxLength={60} autoComplete="off" />
          <small>Só o nome da casa. Não escreva e-mail nem telefone.</small>
        </label>
        <div className="cc-campos" style={{ marginTop: 12 }}>
          <label className="cc-campo">
            Ticket médio por pessoa (R$)
            <input name="ticket" type="number" inputMode="decimal" min={5} max={2000} step="0.01" required defaultValue={70} />
          </label>
          <label className="cc-campo">
            Margem do prato (%)
            <input name="margem" type="number" inputMode="decimal" min={1} max={99} step="0.1" required defaultValue={30} />
          </label>
        </div>
        <fieldset className="cc-opcoes" style={{ marginTop: 12 }}>
          <legend className="cc-campo">Dias em que o benefício vale</legend>
          {DIAS.map((rotulo, d) => (
            <label key={rotulo} className="cc-opcao">
              <input
                type="checkbox"
                checked={dias.includes(d)}
                onChange={(e) => setDias((atual) => (e.target.checked ? [...atual, d] : atual.filter((x) => x !== d)))}
              />
              {rotulo}
            </label>
          ))}
        </fieldset>
        <div className="cc-conta" style={{ marginTop: 12 }}>
          <span><b>O que fica salvo:</b> nome da casa, ticket, margem e dias. Nada de cliente, e-mail ou telefone.</span>
          <span><b>Pra quê:</b> só pra montar e medir as ações da sua casa.</span>
          <span><b>Apagar:</b> um botão nesta página apaga tudo, na hora.</span>
          <label className="cc-opcao">
            <input type="checkbox" name="aceite" required /> Aceito que o Casa Cheia guarde estes números da minha casa
          </label>
        </div>
        {erro ? <p role="alert" className="cc-sub" style={{ color: 'var(--vermelho-forte)' }}>{erro}</p> : null}
        <div className="cc-linha-botoes">
          <button className="cc-btn cc-btn--cheio" type="submit" disabled={pendente || dias.length === 0}>
            {pendente ? 'Salvando…' : 'Salvar minha casa'}
          </button>
        </div>
      </form>
    </Moldura>
  )
}
