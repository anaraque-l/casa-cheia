'use client'

import { useMemo, useState } from 'react'
import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { CartaoDeCupom } from '@/componentes/semana/CartaoDeCupom'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { contaDoBeneficio } from '@/lib/motor/beneficio'
import { formatarPtBr } from '@/lib/motor/numeros'
import type { TipoBeneficio } from '@/lib/motor/tipos'
import type { CasaDeExemplo } from '@/contratos/semana'
import {
  DECISAO_INICIAL,
  clicarAprovar,
  clicarRecusar,
  desfazer,
  precisaDeSegundaConfirmacao,
  rotuloDaDecisao,
  type EstadoDaDecisao,
} from '@/logica/decisao-da-acao'

const DIAS = [
  { indice: 1, curto: 'Seg', longo: 'segunda-feira' },
  { indice: 2, curto: 'Ter', longo: 'terça-feira' },
  { indice: 3, curto: 'Qua', longo: 'quarta-feira' },
  { indice: 4, curto: 'Qui', longo: 'quinta-feira' },
  { indice: 5, curto: 'Sex', longo: 'sexta-feira' },
  { indice: 6, curto: 'Sáb', longo: 'sábado' },
  { indice: 0, curto: 'Dom', longo: 'domingo' },
] as const

const TIPOS: readonly { valor: TipoBeneficio; rotulo: string; rotuloDoValor: string }[] = [
  { valor: 'cupom', rotulo: 'Cupom de desconto', rotuloDoValor: 'Valor do desconto (R$)' },
  { valor: 'cashback', rotulo: 'Cashback', rotuloDoValor: 'Percentual do cashback (%)' },
  { valor: 'item_gratis', rotulo: 'Item grátis', rotuloDoValor: 'Custo do item para a casa (R$)' },
  { valor: 'cortesia', rotulo: 'Cortesia', rotuloDoValor: 'Custo da cortesia para a casa (R$)' },
  { valor: 'leve2pague1', rotulo: 'Leve 2, pague 1', rotuloDoValor: 'Custo do segundo prato (R$)' },
]

/**
 * Tela 5: o editor de benefício (spec §9), com a conta do §4.4 recalculada a
 * cada campo.
 *
 * Três coisas não são escolha de desenho:
 *
 * - **A conta é do motor, não da tela.** `contaDoBeneficio` devolve o
 *   dicionário de números nomeados, e a tela só lê `formatado`. Nenhuma
 *   fórmula vive aqui.
 * - **O equilíbrio é arredondado para cima** no próprio motor ("8 de cada
 *   10"): dizer 7 prometeria equilíbrio onde ele não existe (§4.4, Inv. 1).
 * - **O pior caso é negativo e aparece negativo**, antes do botão (§7.2).
 *
 * O controle deslizante do cenário tem rótulo e valor anunciados: `aria-label`
 * explícito e `aria-valuetext` com a frase inteira, porque "5" sozinho não diz
 * nada a quem não vê a escala.
 */
export function TelaDoBeneficio({
  casa,
  inicio = null,
}: {
  casa: CasaDeExemplo
  /** Ticket e margem que a casa já informou. Sem eles, o editor abre com os próprios valores. */
  inicio?: { ticket: number; margemPct: number } | null
}) {
  const [tipo, setTipo] = useState<TipoBeneficio>('cupom')
  const [valor, setValor] = useState(15)
  const [minimo, setMinimo] = useState(60)
  const [teto, setTeto] = useState(30)
  const [validade, setValidade] = useState(28)
  const [periodo, setPeriodo] = useState<'almoco' | 'jantar' | 'dia_todo'>('jantar')
  const [dias, setDias] = useState<number[]>([2, 3])
  const [ticket, setTicket] = useState(inicio?.ticket ?? 70)
  const [margem, setMargem] = useState(inicio?.margemPct ?? 30)
  const [cenarioEm10, setCenarioEm10] = useState(5)
  const [decisao, setDecisao] = useState<EstadoDaDecisao>(DECISAO_INICIAL)

  const conta = useMemo(() => {
    try {
      return {
        ok: true as const,
        ...contaDoBeneficio({
          tipo,
          valor,
          minimoPedido: minimo > 0 ? minimo : null,
          ticket: { valor: ticket, unidade: 'pessoa' },
          margem: margem / 100,
          tetoSemana: Math.max(1, Math.round(teto)),
          cenarioF: cenarioEm10 / 10,
          custoItem: valor,
        }),
      }
    } catch (erro) {
      return { ok: false as const, erro: erro instanceof Error ? erro.message : 'conta inválida' }
    }
  }, [tipo, valor, minimo, teto, ticket, margem, cenarioEm10])

  const numeros = conta.ok ? conta.numeros : {}
  const custoPorResgate = numeros['beneficio_custo_por_resgate']?.valor ?? 0
  const exigeSegunda = precisaDeSegundaConfirmacao(custoPorResgate, ticket)
  const decidida = decisao.decisao !== 'pendente'
  const tipoEscolhido = TIPOS.find((t) => t.valor === tipo) ?? TIPOS[0]
  const diasEscolhidos = DIAS.filter((d) => dias.includes(d.indice))
  const frase = (chave: string) => numeros[chave]?.formatado ?? '—'

  return (
    <div className="cc-tela">
      <CabecaDaCasa
        casaId={casa.id}
        onde={`${casa.nome} · ${casa.semanaRotulo}`}
        ativa="beneficio"
      />
      <main className="cc-envelope cc-corpo">
        <div>
          <h2>Monte o benefício e veja o custo na hora</h2>
          <p className="cc-sub">
            A IA sugere, você muda o que quiser. A conta é feita pelo sistema, não pela IA, e
            é refeita a cada campo.
          </p>
        </div>

        <div className="cc-grade2">
          <div className="cc-moldura">
            <section className="cc-cartao" aria-labelledby="editor">
              <h3 id="editor">Monte o benefício</h3>
              <div className="cc-campos">
                <label className="cc-campo">
                  Tipo
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as TipoBeneficio)}
                  >
                    {TIPOS.map((t) => (
                      <option key={t.valor} value={t.valor}>
                        {t.rotulo}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="cc-campo">
                  {tipoEscolhido.rotuloDoValor}
                  <input
                    type="number"
                    inputMode="decimal"
                    min={1}
                    value={valor}
                    onChange={(e) => setValor(Number(e.target.value))}
                  />
                </label>
                <label className="cc-campo">
                  Pedido mínimo (R$)
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={minimo}
                    onChange={(e) => setMinimo(Number(e.target.value))}
                  />
                </label>
                <label className="cc-campo">
                  Teto de resgates na semana
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={teto}
                    onChange={(e) => setTeto(Number(e.target.value))}
                  />
                  <small>Sem teto não dá para dizer o pior caso. Por isso ele é obrigatório.</small>
                </label>
                <label className="cc-campo">
                  Refeição
                  <select
                    value={periodo}
                    onChange={(e) =>
                      setPeriodo(e.target.value as 'almoco' | 'jantar' | 'dia_todo')
                    }
                  >
                    <option value="almoco">Almoço</option>
                    <option value="jantar">Jantar</option>
                    <option value="dia_todo">O dia todo</option>
                  </select>
                </label>
                <label className="cc-campo">
                  Vale por (dias)
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={validade}
                    onChange={(e) => setValidade(Number(e.target.value))}
                  />
                </label>
              </div>

              <p style={{ fontWeight: 700, fontSize: 14 }} id="rotulo-dias">
                Dias pra usar
              </p>
              <div className="cc-dias" role="group" aria-labelledby="rotulo-dias">
                {DIAS.map((dia) => {
                  const ligado = dias.includes(dia.indice)
                  return (
                    <button
                      key={dia.indice}
                      type="button"
                      aria-pressed={ligado}
                      onClick={() =>
                        setDias((atuais) =>
                          ligado
                            ? atuais.filter((d) => d !== dia.indice)
                            : [...atuais, dia.indice],
                        )
                      }
                    >
                      <span className="cc-marca-dia" aria-hidden="true">
                        {ligado ? '✓' : '×'}
                      </span>
                      {dia.curto}
                      <span className="sr-only">
                        {ligado ? `${dia.longo} ligado` : `${dia.longo} desligado`}
                      </span>
                    </button>
                  )
                })}
              </div>

              <p style={{ fontWeight: 700, fontSize: 14 }}>
                Da sua casa{' '}
                <span className="cc-etiqueta cc-etiqueta--cinza">você digita uma vez</span>
              </p>
              <div className="cc-campos">
                <label className="cc-campo">
                  Ticket médio (R$)
                  <input
                    type="number"
                    inputMode="decimal"
                    min={1}
                    value={ticket}
                    onChange={(e) => setTicket(Number(e.target.value))}
                  />
                  <small>Por pessoa. Se o seu ticket é por comanda, converta antes.</small>
                </label>
                <label className="cc-campo">
                  Margem do prato (%)
                  <input
                    type="number"
                    inputMode="decimal"
                    min={1}
                    max={100}
                    value={margem}
                    onChange={(e) => setMargem(Number(e.target.value))}
                  />
                </label>
              </div>
            </section>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <CartaoDeCupom
              tipo={tipo === 'cashback' ? 'Cashback de' : 'Benefício de'}
              valorFormatado={frase('beneficio_custo_por_resgate')}
              casa={casa.nome}
              iniciais={casa.iniciais}
              regra={`${
                periodo === 'almoco' ? 'Almoço' : periodo === 'jantar' ? 'Jantar' : 'O dia todo'
              } nos dias indicados · Mín. R$ ${formatarPtBr(minimo, 2)} · ${formatarPtBr(validade, 0)} dias`}
              dias={
                diasEscolhidos.length > 0
                  ? diasEscolhidos.map((d) => d.curto).join(' e ')
                  : 'Nenhum dia escolhido'
              }
            />

            <div className="cc-conta" aria-live="polite">
              {!conta.ok ? (
                <span>
                  <b>Ainda não sei:</b> com esses campos a conta não fecha. {conta.erro}
                </span>
              ) : (
                <>
                  <span>
                    Cada resgate custa <strong>{frase('beneficio_custo_por_resgate')}</strong>. No
                    teto, a semana custa <strong>{frase('beneficio_custo_maximo_semana')}</strong>.
                  </span>
                  <span>
                    {conta.seSePaga ? (
                      <>
                        Se paga quando <strong>{frase('beneficio_equilibrio_em_10')} de cada 10</strong>{' '}
                        resgates forem de quem não viria.
                      </>
                    ) : (
                      <strong>
                        Não se paga nem se todo resgate for visita a mais: cada resgate custa mais
                        do que a casa ganha com a visita. Você decide mesmo assim.
                      </strong>
                    )}
                  </span>

                  <label className="cc-campo" style={{ marginTop: 6 }}>
                    Cenário: de cada 10 resgates, quantos são visita a mais?{' '}
                    <b>{cenarioEm10}</b>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      step={1}
                      value={cenarioEm10}
                      aria-label="Cenário: de cada 10 resgates, quantos são visita a mais"
                      aria-valuetext={`${cenarioEm10} de cada 10 resgates são visita a mais`}
                      onChange={(e) => setCenarioEm10(Number(e.target.value))}
                    />
                  </label>
                  <span>
                    Nesse cenário, no teto: <strong>{frase('beneficio_cenario_semana')}</strong> na
                    semana. O cenário é seu: a IA nunca escolhe este número.
                  </span>
                  <span>
                    <b>Pior caso no teto: {frase('beneficio_pior_caso')}</b> (nenhum resgate é
                    visita a mais). Melhor caso: {frase('beneficio_melhor_caso')} (todos são).
                  </span>
                  <small className="cc-sub">
                    A faixa e o cenário são conta, não previsão. O valor que aconteceu aparece em
                    Resultados, medido pelo grupo de controle. A conta supõe que o restaurante
                    paga o benefício.
                  </small>
                </>
              )}
            </div>

            <div className="cc-moldura">
              <section className="cc-cartao" aria-labelledby="aprovar">
                <h3 id="aprovar">Aprovar e abrir no Comer Fora</h3>
                <p className="cc-sub">
                  O Casa Cheia não envia nada: ele mostra o que sairia e grava a sua decisão.
                  Quem envia é o Comer Fora.
                </p>
                {decisao.esperandoConfirmacao ? (
                  <p className="cc-conta" role="alert">
                    <span>
                      Este benefício custa mais que a parte do ticket que você definiu como
                      confortável. Clique em aprovar de novo para confirmar.
                    </span>
                  </p>
                ) : null}
                {decidida ? (
                  <p className="cc-etiqueta cc-etiqueta--verde">{rotuloDaDecisao(decisao.decisao)}</p>
                ) : null}
                <div className="cc-linha-botoes">
                  {decidida ? (
                    <button
                      className="cc-btn cc-btn--leve"
                      type="button"
                      onClick={() => setDecisao(desfazer())}
                    >
                      Desfazer
                    </button>
                  ) : (
                    <>
                      <button
                        className="cc-btn cc-btn--cheio"
                        type="button"
                        onClick={() => setDecisao((d) => clicarAprovar(d, exigeSegunda))}
                      >
                        {decisao.esperandoConfirmacao ? 'Confirmar e aprovar' : 'Aprovar'}
                      </button>
                      <button
                        className="cc-btn cc-btn--leve"
                        type="button"
                        onClick={() => setDecisao(clicarRecusar())}
                      >
                        Agora não
                      </button>
                    </>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
      <RodapeDoCase />
    </div>
  )
}
