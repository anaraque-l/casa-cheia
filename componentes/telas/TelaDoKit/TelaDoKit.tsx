'use client'

import { useEffect, useState } from 'react'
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
 * **A peça já nasce pronta, e o que o dono personaliza é a logo da casa.**
 * Essa decisão vem de olhar as peças que as casas de fato usam no Comer Fora:
 * display de acrílico na mesa e cartaz no balcão, todos com a mesma estrutura
 * — faixa da marca em cima, QR no meio, passo a passo embaixo — e a única
 * coisa que muda de casa para casa é a logo no topo. Então a tela segue essa
 * forma em vez de inventar outra:
 *
 * 1. A estrutura é fixa (`FAIXA`, QR, passos). Não é escolha de gosto: é o que
 *    faz o cliente reconhecer a peça de longe e saber que ali se pede pelo
 *    app. Peça fora da identidade do programa é peça que a casa não pode usar,
 *    e o dono só descobriria na hora de imprimir.
 * 2. A logo é do dono, e fica **só neste navegador**: ela entra por
 *    `URL.createObjectURL` para a prévia e nada é enviado nem guardado. Sem
 *    logo a peça continua completa — é o default, e imprime assim mesmo.
 * 3. O que a IA faz aqui é escolher a versão e escrever a linha a partir da
 *    ação que o dono aprovou. Ela não desenha, não gera imagem e não cria QR:
 *    desenho gerado na hora não tem como ser conferido pelo motor, e contraste
 *    é acessibilidade, não gosto.
 */

/** A faixa da peça do kit. Texto fixo: é a parte que não é da casa, é do programa. */
const FAIXA = 'Peça aqui pelo Comer Fora'

/** Os três passos impressos no pé da peça, como no material do kit. */
const PASSOS = [
  'Aponte a câmera para o QR Code',
  'Escolha o que quiser no cardápio',
  'Faça o check-in e ganhe selo',
] as const

type Versao = 'clara' | 'cheia'

const VERSOES: Readonly<
  Record<Versao, { rotulo: string; onde: string; fundo: string; tinta: string }>
> = {
  clara: {
    rotulo: 'Clara',
    onde: 'a do display de acrílico, para a mesa',
    fundo: 'var(--papel)',
    tinta: 'var(--tinta)',
  },
  cheia: {
    rotulo: 'Vermelha',
    onde: 'a cheia, que se enxerga do outro lado do salão',
    fundo: 'var(--vermelho)',
    tinta: '#ffffff',
  },
}

type Formato = 'mesa' | 'cartaz'

const FORMATOS: Readonly<Record<Formato, { rotulo: string; medida: string; largura: number }>> =
  {
    mesa: { rotulo: 'Display de mesa', medida: '10 × 15 cm, o do kit', largura: 280 },
    cartaz: { rotulo: 'Cartaz de parede', medida: 'A4, para o balcão', largura: 360 },
  }

export function TelaDoKit({ casa }: { casa: CasaDeExemplo }) {
  // O texto vem da ação de salão da semana, que é a que gera peça. Sem ela, a
  // tela não inventa chamada: fica a linha do programa, que serve sempre.
  const acaoDeSalao = casa.cartoes.find((cartao) => cartao.frente === 'salao')
  const acaoDeCartela = casa.cartoes.find((cartao) => cartao.frente === 'cartela')

  // A sugestão da IA: versão e formato, nunca desenho novo. Ação de salão pede
  // peça que se vê de longe; sem ela, o display de mesa é o que o kit já traz.
  const sugestao = acaoDeSalao
    ? { versao: 'cheia' as Versao, formato: 'cartaz' as Formato }
    : { versao: 'clara' as Versao, formato: 'mesa' as Formato }

  const [versao, setVersao] = useState<Versao>('clara')
  const [formato, setFormato] = useState<Formato>('mesa')
  const [logo, setLogo] = useState<string | null>(null)
  const [linha, setLinha] = useState(
    acaoDeSalao
      ? acaoDeSalao.tituloDoCartao
      : acaoDeCartela
        ? 'Sua cartela começa na primeira visita'
        : 'Peça pelo app aqui na mesa'
  )
  const [frasePraEquipe, setFrasePraEquipe] = useState('Já fez o check-in? Hoje vale selo.')
  const [aceitouSugestao, setAceitouSugestao] = useState(false)

  // A logo vive num object URL enquanto a tela está aberta, e some junto com
  // ela. Nada sai do navegador: o Casa Cheia não guarda arquivo da casa.
  useEffect(() => {
    if (!logo) return
    return () => URL.revokeObjectURL(logo)
  }, [logo])

  const cores = VERSOES[versao]
  const medida = FORMATOS[formato]

  const achados = [...conferir(linha), ...conferir(frasePraEquipe)]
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
          <h2>A peça já está pronta — falta a sua logo</h2>
          <p className="cc-sub">
            A faixa, o QR e o passo a passo são os do kit do Comer Fora e não mudam: é
            assim que o cliente reconhece a peça. O que é da casa é a logo e a linha da
            ação que você aprovou.
          </p>
        </div>

        <div className="cc-grade2">
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="previa">
              <h3 id="previa">Como a peça vai ficar</h3>
              <div
                className="cc-peca"
                style={{ background: cores.fundo, color: cores.tinta, width: medida.largura }}
                role="img"
                aria-label={`Prévia da peça: faixa “${FAIXA}”, ${
                  logo ? 'a logo da casa' : 'o nome da casa'
                } no topo, a linha “${linha}”, o QR oficial do kit e os três passos. Versão ${cores.rotulo.toLowerCase()}, ${medida.rotulo.toLowerCase()}.`}
              >
                <span className="cc-peca-logo" aria-hidden="true">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt="" />
                  ) : (
                    <b>{casa.nome}</b>
                  )}
                </span>
                <strong className="cc-peca-faixa" aria-hidden="true">
                  {FAIXA}
                </strong>
                <span className="cc-peca-qr" aria-hidden="true">
                  QR oficial
                  <br />
                  do seu kit
                </span>
                <span className="cc-peca-apoio">{linha}</span>
                <ol className="cc-peca-passos" aria-hidden="true">
                  {PASSOS.map((passo, i) => (
                    <li key={passo}>
                      <b>{i + 1}</b>
                      {passo}
                    </li>
                  ))}
                </ol>
              </div>
              <p className="cc-sub">
                {medida.rotulo} · {medida.medida} · versão {cores.rotulo.toLowerCase()}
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
              <h3 id="ajustes">O que é da sua casa</h3>

              <fieldset className="cc-grupo">
                <legend>Logo da casa</legend>
                <label className="cc-campo">
                  <span>Arquivo de imagem (PNG, JPG ou SVG)</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml"
                    onChange={(e) => {
                      const arquivo = e.target.files?.[0]
                      setLogo(arquivo ? URL.createObjectURL(arquivo) : null)
                    }}
                  />
                </label>
                <p className="cc-sub">
                  {logo
                    ? 'A logo entrou na prévia. Ela fica só neste navegador: nada é enviado nem guardado.'
                    : 'Sem logo a peça sai com o nome da casa e funciona do mesmo jeito — é assim que ela já está.'}
                </p>
                {logo ? (
                  <button
                    type="button"
                    className="cc-btn cc-btn--vazio"
                    onClick={() => setLogo(null)}
                  >
                    Tirar a logo
                  </button>
                ) : null}
              </fieldset>

              <fieldset className="cc-grupo">
                <legend>Versão</legend>
                <div className="cc-dias">
                  {(Object.keys(VERSOES) as Versao[]).map((chave) => (
                    <button
                      key={chave}
                      type="button"
                      aria-pressed={versao === chave}
                      onClick={() => setVersao(chave)}
                    >
                      <span className="cc-marca-dia" aria-hidden="true">
                        {versao === chave ? '✓' : '×'}
                      </span>
                      {VERSOES[chave].rotulo}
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
                  <span>A linha da sua ação</span>
                  <input
                    type="text"
                    value={linha}
                    maxLength={60}
                    onChange={(e) => setLinha(e.target.value)}
                  />
                </label>
                <label className="cc-campo">
                  <span>Frase para a equipe (vai no verso)</span>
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
                  Para esta semana, a versão {VERSOES[sugestao.versao].rotulo.toLowerCase()} no{' '}
                  {FORMATOS[sugestao.formato].rotulo.toLowerCase()}:{' '}
                  {VERSOES[sugestao.versao].onde}
                  {acaoDeSalao
                    ? ', e a ação desta semana é de salão'
                    : ', e é a peça que o kit já traz pronta'}
                  . A escolha continua sua.
                </span>
                <div className="cc-linha-botoes">
                  <button
                    type="button"
                    className="cc-btn cc-btn--vazio"
                    onClick={() => {
                      setVersao(sugestao.versao)
                      setFormato(sugestao.formato)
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
                A faixa <b>“{FAIXA}”</b>, o QR e os três passos são do kit do Comer Fora e
                não mudam. <b>O Casa Cheia não cria QR</b> e não gera imagem de prato.
              </li>
              <li>
                A logo é sua e fica só neste navegador — ela não é enviada, não é guardada e
                some quando você fecha a tela. Sem ela a peça já está pronta.
              </li>
              <li>
                A linha vem{' '}
                {acaoDeSalao
                  ? 'da ação de salão desta semana, que você aprova na tela da semana'
                  : 'de você: esta casa ainda não tem ação de salão nesta semana'}
                .
              </li>
              <li>
                Frase para a equipe: <b>“{frasePraEquipe}”</b> — vai no verso, para quem
                atende lembrar do selo.
              </li>
            </ul>
          </section>
        </div>
      </main>
      <RodapeDoCase />
    </div>
  )
}
