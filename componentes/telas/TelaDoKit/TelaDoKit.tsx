'use client'

import { useState } from 'react'
import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { filtrarTextoLivre } from '@/lib/privacidade/texto-livre'
import type { Achado } from '@/lib/privacidade/texto-livre'
import type { CasaDeExemplo } from '@/contratos/semana'

const NOME_DO_ACHADO: Readonly<Record<Achado['tipo'], string>> = {
  cpf: 'um CPF',
  cnpj: 'um CNPJ',
  email: 'um e-mail',
  telefone: 'um telefone',
}

/**
 * Confere o que o dono digitou. O filtro **recusa em vez de limpar**: a peça
 * vai para a mesa do salão e o texto atravessa até o prompt, então apagar o
 * dado por baixo faria o dono achar que escreveu uma coisa e sair impressa
 * outra. O trecho volta mascarado de propósito — o aviso não repete o dado.
 */
function conferir(texto: string): Achado[] {
  return filtrarTextoLivre(texto).achados
}

/**
 * Tela 6: o kit da semana (spec §9).
 *
 * **Quem escolhe o desenho é o dono, e só entre opções fechadas.** O Casa
 * Cheia escreve o texto a partir da ação que o dono aprovou e sugere uma
 * combinação, mas não inventa layout, não gera imagem e não cria QR. Três
 * razões, nesta ordem:
 *
 * 1. A peça é do kit do Comer Fora, e o QR é o oficial. Uma peça desenhada
 *    livremente sai da identidade do programa e vira material que a casa não
 *    pode usar — e o dono só descobre na hora de imprimir.
 * 2. Desenho gerado na hora não tem como ser conferido pelo motor. Tudo nesta
 *    tela ou é escolha do dono, ou é texto que veio de uma ação aprovada por
 *    ele; nada aparece sem passar por um dos dois.
 * 3. Contraste é acessibilidade, não gosto. As paletas abaixo são as da
 *    proposta, já conferidas; um gerador de cor livre quebraria isso sem
 *    aviso.
 *
 * O "pedir uma sugestão" existe e é o papel da IA aqui: ela propõe a
 * combinação, o dono vê a peça mudar e aceita ou mexe. Nada é impresso
 * sozinho.
 */

type Paleta = 'vermelho' | 'vinho' | 'creme'

const PALETAS: Readonly<Record<Paleta, { rotulo: string; fundo: string; tinta: string }>> = {
  vermelho: { rotulo: 'Vermelho do Comer Fora', fundo: 'var(--vermelho)', tinta: '#ffffff' },
  vinho: { rotulo: 'Vinho', fundo: 'var(--vinho)', tinta: '#ffffff' },
  creme: { rotulo: 'Creme', fundo: 'var(--creme)', tinta: 'var(--vermelho-texto)' },
}

type Formato = 'mesa' | 'cartaz'

const FORMATOS: Readonly<Record<Formato, { rotulo: string; medida: string; largura: number }>> =
  {
    mesa: { rotulo: 'Display de mesa', medida: '10 × 15 cm, o do kit', largura: 280 },
    cartaz: { rotulo: 'Cartaz de parede', medida: 'A4, para o balcão', largura: 360 },
  }

/** A sugestão da IA: combinação, nunca desenho novo. */
const SUGESTAO = { paleta: 'vermelho' as Paleta, formato: 'mesa' as Formato }

export function TelaDoKit({ casa }: { casa: CasaDeExemplo }) {
  // O texto vem da ação de salão da semana, que é a que gera peça. Sem ela, a
  // tela não inventa chamada: diz que não há peça a montar ainda.
  const acaoDeSalao = casa.cartoes.find((cartao) => cartao.frente === 'salao')
  const acaoDeCartela = casa.cartoes.find((cartao) => cartao.frente === 'cartela')

  const [paleta, setPaleta] = useState<Paleta>('vermelho')
  const [formato, setFormato] = useState<Formato>('mesa')
  const [chamada, setChamada] = useState(
    acaoDeSalao ? acaoDeSalao.tituloDoCartao : 'Peça da semana'
  )
  const [apoio, setApoio] = useState(
    acaoDeCartela
      ? 'Primeira vez aqui? Sua cartela já começa com selos.'
      : 'Faça o check-in pelo Comer Fora e comece a sua cartela.'
  )
  const [frasePraEquipe, setFrasePraEquipe] = useState(
    'Já fez o check-in? Hoje vale selo.'
  )
  const [aceitouSugestao, setAceitouSugestao] = useState(false)

  const cores = PALETAS[paleta]
  const medida = FORMATOS[formato]

  const achados = [
    ...conferir(chamada),
    ...conferir(apoio),
    ...conferir(frasePraEquipe),
  ]
  const temDadoPessoal = achados.length > 0

  return (
    <div className="cc-tela">
      <CabecaDaCasa
        casaId={casa.id}
        onde={`${casa.nome} · ${casa.semanaRotulo}`}
        ativa="kit"
      />
      <main className="cc-envelope cc-corpo">
        <div>
          <h2>A peça sai da ação, não do zero</h2>
          <p className="cc-sub">
            O texto vem da ação que você aprovou. O QR é sempre o oficial do seu kit do
            Comer Fora — o Casa Cheia não cria QR nem imprime nada sozinho.
          </p>
        </div>

        <div className="cc-grade2">
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="previa">
              <h3 id="previa">Como a peça vai ficar</h3>
              <div
                className="cc-peca"
                style={{
                  background: cores.fundo,
                  color: cores.tinta,
                  width: medida.largura,
                }}
                role="img"
                aria-label={`Prévia da peça: ${chamada}. ${apoio} Com o QR oficial do kit. ${medida.rotulo}, ${cores.rotulo}.`}
              >
                <b className="cc-peca-casa">{casa.nome}</b>
                <strong className="cc-peca-chamada">{chamada}</strong>
                <span className="cc-peca-apoio">{apoio}</span>
                <span className="cc-peca-qr" aria-hidden="true">
                  QR oficial
                  <br />
                  do seu kit
                </span>
              </div>
              <p className="cc-sub">
                {medida.rotulo} · {medida.medida} · {cores.rotulo}
              </p>
              {temDadoPessoal ? (
                <div className="cc-conta" role="alert">
                  <strong>Reescreva antes de imprimir</strong>
                  <span>
                    O que você digitou tem{' '}
                    {achados.map((a, i) => (
                      <span key={`${a.tipo}-${i}`}>
                        {i > 0 ? ', ' : ''}
                        {NOME_DO_ACHADO[a.tipo]} ({a.trecho})
                      </span>
                    ))}
                    . O Casa Cheia não guarda nem imprime dado pessoal, e não apaga o trecho
                    por você: quem reescreve é você, para a peça sair dizendo o que você
                    quis dizer.
                  </span>
                  <small className="cc-sub">
                    O filtro pega CPF, CNPJ, e-mail e telefone. Nome de pessoa ele não pega,
                    então vale conferir à mão antes de mandar para a mesa.
                  </small>
                </div>
              ) : null}
              <div className="cc-linha-botoes">
                <button
                  type="button"
                  className="cc-btn cc-btn--cheio"
                  disabled={temDadoPessoal}
                  onClick={() => window.print()}
                >
                  Imprimir esta peça
                </button>
                <a className="cc-btn cc-btn--vazio" href={`/casa/${casa.id}`}>
                  Voltar para a semana
                </a>
              </div>
              <p className="cc-sub">
                Dá para imprimir no formato do display do kit, ou pedir a peça pronta pelo
                Portal do Parceiro. O Casa Cheia não manda nada para a gráfica.
              </p>
            </section>
          </div>

          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="ajustes">
              <h3 id="ajustes">O que você escolhe</h3>

              <fieldset className="cc-grupo">
                <legend>Cor da peça</legend>
                <div className="cc-dias">
                  {(Object.keys(PALETAS) as Paleta[]).map((chave) => (
                    <button
                      key={chave}
                      type="button"
                      aria-pressed={paleta === chave}
                      onClick={() => setPaleta(chave)}
                    >
                      <span className="cc-marca-dia" aria-hidden="true">
                        {paleta === chave ? '✓' : '×'}
                      </span>
                      {PALETAS[chave].rotulo}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="cc-grupo">
                <legend>Formato</legend>
                <div className="cc-dias">
                  {(Object.keys(FORMATOS) as Formato[]).map((chave) => (
                    <button
                      key={chave}
                      type="button"
                      aria-pressed={formato === chave}
                      onClick={() => setFormato(chave)}
                    >
                      <span className="cc-marca-dia" aria-hidden="true">
                        {formato === chave ? '✓' : '×'}
                      </span>
                      {FORMATOS[chave].rotulo}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="cc-campos">
                <label className="cc-campo">
                  <span>Chamada</span>
                  <input
                    type="text"
                    value={chamada}
                    maxLength={60}
                    onChange={(e) => setChamada(e.target.value)}
                  />
                </label>
                <label className="cc-campo">
                  <span>Linha de apoio</span>
                  <input
                    type="text"
                    value={apoio}
                    maxLength={80}
                    onChange={(e) => setApoio(e.target.value)}
                  />
                </label>
                <label className="cc-campo">
                  <span>Frase para a equipe</span>
                  <input
                    type="text"
                    value={frasePraEquipe}
                    maxLength={60}
                    onChange={(e) => setFrasePraEquipe(e.target.value)}
                  />
                </label>
              </div>

              <div className="cc-conta">
                <strong>Sugestão do Casa Cheia</strong>
                <span>
                  Para esta semana, {PALETAS[SUGESTAO.paleta].rotulo.toLowerCase()} no{' '}
                  {FORMATOS[SUGESTAO.formato].rotulo.toLowerCase()}: é a peça que o kit já
                  traz pronta, e a que a equipe reconhece de longe. A escolha continua sua.
                </span>
                <div className="cc-linha-botoes">
                  <button
                    type="button"
                    className="cc-btn cc-btn--vazio"
                    onClick={() => {
                      setPaleta(SUGESTAO.paleta)
                      setFormato(SUGESTAO.formato)
                      setAceitouSugestao(true)
                    }}
                  >
                    Usar a sugestão
                  </button>
                </div>
                {aceitouSugestao ? (
                  <span role="status" className="cc-sub">
                    Sugestão aplicada. Você pode mudar tudo de novo aqui.
                  </span>
                ) : null}
              </div>
            </section>
          </div>
        </div>

        <div className="cc-moldura">
          <section className="cc-cartao" aria-labelledby="oque">
            <h3 id="oque">O que vai na peça, e o que o Casa Cheia não faz</h3>
            <ul className="cc-lista-limpa">
              <li>
                O texto vem{' '}
                {acaoDeSalao
                  ? 'da ação de salão desta semana, que você aprova na tela da semana'
                  : 'de você: esta casa ainda não tem ação de salão nesta semana'}
                . Prato e foto são do seu cardápio.
              </li>
              <li>
                O QR é sempre o oficial do kit do Comer Fora. <b>O Casa Cheia não cria QR</b>{' '}
                e não gera imagem de prato.
              </li>
              <li>
                Frase para a equipe: <b>“{frasePraEquipe}”</b> — vai no verso, para quem
                atende lembrar do selo.
              </li>
              <li>
                A cor e o formato são escolha sua, entre as opções do kit. O Casa Cheia
                sugere uma combinação e aplica se você mandar; ele não redesenha a peça
                sozinho, porque peça fora da identidade do programa é peça que você não pode
                usar.
              </li>
            </ul>
          </section>
        </div>
      </main>
      <RodapeDoCase />
    </div>
  )
}
