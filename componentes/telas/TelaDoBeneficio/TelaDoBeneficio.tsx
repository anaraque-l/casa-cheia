'use client'

import { useMemo, useState } from 'react'
import { CabecaDaCasa } from '@/componentes/semana/CabecaDaCasa'
import { CartaoDeCupom } from '@/componentes/semana/CartaoDeCupom'
import { RodapeDoCase } from '@/componentes/semana/RodapeDoCase'
import { contaDoBeneficio } from '@/lib/motor/beneficio'
import { formatarPtBr } from '@/lib/motor/numeros'
import type { TipoBeneficio } from '@/lib/motor/tipos'
import type { CasaDeExemplo } from '@/contratos/semana'
import { DecisaoDoAjuste, type AcaoDoAjuste } from '@/componentes/semana/DecisaoDoAjuste'
import { precisaDeSegundaConfirmacao } from '@/logica/decisao-da-acao'
import { FAIXAS, avisoDaFaixa, naFaixa } from '@/logica/faixa-do-editor'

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
  acao = null,
}: {
  casa: CasaDeExemplo
  /** Ticket e margem que a casa já informou. Sem eles, o editor abre com os próprios valores. */
  inicio?: { ticket: number; margemPct: number } | null
  /** A ação da semana que trouxe o dono até aqui pelo "Ajustar". */
  acao?: AcaoDoAjuste | null
}) {
  // Com ajuste gravado, o editor reabre com o que o dono montou, não com a proposta.
  const gravado = acao?.decisao === 'ajustada' && acao.ajuste?.editor === 'beneficio' ? acao.ajuste : null
  const [tipo, setTipo] = useState<TipoBeneficio>(gravado?.tipo ?? 'cupom')
  const [valor, setValor] = useState(gravado?.valor ?? 15)
  const [minimo, setMinimo] = useState(gravado ? (gravado.minimoPedido ?? 0) : 60)
  const [teto, setTeto] = useState(gravado?.tetoResgatesSemana ?? 30)
  const [validade, setValidade] = useState(gravado?.validadeDias ?? 28)
  const [periodo, setPeriodo] = useState<'almoco' | 'jantar' | 'dia_todo'>(gravado?.periodo ?? 'jantar')
  const [dias, setDias] = useState<number[]>(gravado?.diasSemana ?? [2, 3])
  const [ticket, setTicket] = useState(inicio?.ticket ?? 70)
  const [margem, setMargem] = useState(inicio?.margemPct ?? 30)
  const [cenarioEm10, setCenarioEm10] = useState(5)

  // O digitado é do dono; o usado é o que a conta e o cupom veem. Os dois
  // aparecem na tela: o campo mostra o que ele escreveu e o aviso diz o que
  // entrou na conta, porque corte em silêncio é número sem origem declarada.
  const valorUsado = naFaixa(valor, FAIXAS.valor)
  const minimoUsado = naFaixa(minimo, FAIXAS.minimo)
  const tetoUsado = Math.round(naFaixa(teto, FAIXAS.teto))
  const validadeUsada = Math.round(naFaixa(validade, FAIXAS.validade))
  const ticketUsado = naFaixa(ticket, FAIXAS.ticket)
  const margemUsada = naFaixa(margem, FAIXAS.margem)

  const conta = useMemo(() => {
    try {
      return {
        ok: true as const,
        ...contaDoBeneficio({
          tipo,
          valor: valorUsado,
          minimoPedido: minimoUsado > 0 ? minimoUsado : null,
          ticket: { valor: ticketUsado, unidade: 'pessoa' },
          margem: margemUsada / 100,
          tetoSemana: tetoUsado,
          cenarioF: cenarioEm10 / 10,
          custoItem: valorUsado,
        }),
      }
    } catch (erro) {
      return { ok: false as const, erro: erro instanceof Error ? erro.message : 'conta inválida' }
    }
  }, [tipo, valorUsado, minimoUsado, tetoUsado, ticketUsado, margemUsada, cenarioEm10])

  const numeros = conta.ok ? conta.numeros : {}
  const custoPorResgate = numeros['beneficio_custo_por_resgate']?.valor ?? 0
  const exigeSegunda = precisaDeSegundaConfirmacao(custoPorResgate, ticket)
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
                    min={FAIXAS.valor.min}
                    max={FAIXAS.valor.max}
                    value={valor}
                    onChange={(e) => setValor(Number(e.target.value))}
                  />
                  {avisoDaFaixa(valor, FAIXAS.valor) && (
                    <small className="cc-aviso">{avisoDaFaixa(valor, FAIXAS.valor)}</small>
                  )}
                </label>
                <label className="cc-campo">
                  Pedido mínimo (R$)
                  <input
                    type="number"
                    inputMode="decimal"
                    min={FAIXAS.minimo.min}
                    max={FAIXAS.minimo.max}
                    value={minimo}
                    onChange={(e) => setMinimo(Number(e.target.value))}
                  />
                  {avisoDaFaixa(minimo, FAIXAS.minimo) && (
                    <small className="cc-aviso">{avisoDaFaixa(minimo, FAIXAS.minimo)}</small>
                  )}
                </label>
                <label className="cc-campo">
                  Teto de resgates na semana
                  <input
                    type="number"
                    inputMode="numeric"
                    min={FAIXAS.teto.min}
                    max={FAIXAS.teto.max}
                    value={teto}
                    onChange={(e) => setTeto(Number(e.target.value))}
                  />
                  <small>Sem teto não dá para dizer o pior caso. Por isso ele é obrigatório.</small>
                  {avisoDaFaixa(teto, FAIXAS.teto) && (
                    <small className="cc-aviso">{avisoDaFaixa(teto, FAIXAS.teto)}</small>
                  )}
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
                    min={FAIXAS.validade.min}
                    max={FAIXAS.validade.max}
                    value={validade}
                    onChange={(e) => setValidade(Number(e.target.value))}
                  />
                  {avisoDaFaixa(validade, FAIXAS.validade) && (
                    <small className="cc-aviso">{avisoDaFaixa(validade, FAIXAS.validade)}</small>
                  )}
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
                    min={FAIXAS.ticket.min}
                    max={FAIXAS.ticket.max}
                    value={ticket}
                    onChange={(e) => setTicket(Number(e.target.value))}
                  />
                  <small>Por pessoa. Se o seu ticket é por comanda, converta antes.</small>
                  {avisoDaFaixa(ticket, FAIXAS.ticket) && (
                    <small className="cc-aviso">{avisoDaFaixa(ticket, FAIXAS.ticket)}</small>
                  )}
                </label>
                <label className="cc-campo">
                  Margem do prato (%)
                  <input
                    type="number"
                    inputMode="decimal"
                    min={FAIXAS.margem.min}
                    max={FAIXAS.margem.max}
                    value={margem}
                    onChange={(e) => setMargem(Number(e.target.value))}
                  />
                  {avisoDaFaixa(margem, FAIXAS.margem) && (
                    <small className="cc-aviso">{avisoDaFaixa(margem, FAIXAS.margem)}</small>
                  )}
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
              } nos dias indicados · Mín. R$ ${formatarPtBr(minimoUsado, 2)} · ${formatarPtBr(validadeUsada, 0)} ${
                validadeUsada === 1 ? 'dia' : 'dias'
              }`}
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
                        Do jeito que está, cada resgate custa mais do que a casa ganha na visita:
                        nem se todo resgate for visita a mais ele se paga. Dá para chegar lá
                        baixando o valor ou subindo o pedido mínimo. Você decide mesmo assim.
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
                <DecisaoDoAjuste
                  casaId={casa.id}
                  acao={acao}
                  exigeSegunda={exigeSegunda}
                  montarAjuste={() => ({
                    tipo,
                    valor: valorUsado,
                    minimoPedido: minimoUsado > 0 ? minimoUsado : null,
                    tetoResgatesSemana: tetoUsado,
                    validadeDias: validadeUsada,
                    periodo,
                    diasSemana: dias,
                  })}
                />
              </section>
            </div>
          </div>
        </div>
      </main>
      <RodapeDoCase />
    </div>
  )
}
