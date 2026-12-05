import { createContext, useContext } from 'react'
import { ArrowUpRight, BadgeCheck, ExternalLink } from 'lucide-react'
import { Cartao, Selo } from '../../base'
import type { CartaoDeAcaoProps } from './tipos'
const Contexto = createContext<Omit<CartaoDeAcaoProps, 'children'> | null>(null)
function useAcao() { const contexto = useContext(Contexto); if (!contexto) throw new Error('Use os campos dentro de CartaoDeAcao.'); return contexto }
function CartaoRaiz({ acao, leitura, children }: CartaoDeAcaoProps) { return <Contexto.Provider value={{acao, leitura}}><Cartao variante={acao.principal && acao.base === 'confirmado' ? 'principal' : 'padrao'} className="acao">{children}</Cartao></Contexto.Provider> }
function Abertura() { const {acao} = useAcao(); return <div className="acao-abertura"><div className="linha-entre"><Selo>{acao.principal && acao.base === 'confirmado' ? <><BadgeCheck /> Ação prioritária</> : 'Para considerar'}</Selo><ArrowUpRight aria-hidden="true" /></div><h3>{acao.fraseAbertura}</h3></div> }
function Campos() { const {acao, leitura} = useAcao(); const campos = [['O quê', acao.oQue], ['Quem faz e quando', acao.quemFazQuando], ['Quanto custa', acao.quantoCusta], ['Como vamos saber', acao.comoVamosSaber], ['Pronto quando', acao.prontoQuando]]; return <><dl className="acao-campos">{campos.map(([rotulo, texto]) => <div key={rotulo}><dt>{rotulo}</dt><dd>{texto}</dd></div>)}</dl><div className="acao-referencias" aria-label="Números usados nesta ação">{acao.numerosCitados.map(nome => { const numero = leitura.numeros[nome]; return numero ? <span key={nome}>{numero.rotulo}: <strong>{numero.formatado}</strong></span> : null })}</div></> }
function AvisoDePortal() { const {acao} = useAcao(); return acao.base === 'inferido' ? <p className="aviso-portal"><ExternalLink aria-hidden="true" /> Confira a regra no portal do programa antes de fazer.</p> : null }
export const CartaoDeAcao = Object.assign(CartaoRaiz, { Abertura, Campos, AvisoDePortal })
