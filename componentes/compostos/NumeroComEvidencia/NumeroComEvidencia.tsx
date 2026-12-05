import { CircleCheck, CircleDashed, Triangle } from 'lucide-react'
import { Selo } from '../../base'
import type { NumeroComEvidenciaProps } from './tipos'
const significado = { forte: 'Comparação entre turnos sorteados.', media: 'Comparação entre dias; pede cautela.', fraca: 'Ainda não distingue da variação normal.' }
export function NumeroComEvidencia({ numero, nivelEvidencia, origemFator, fatorFormatado, intervalo, faixaFormatada, destaque = false }: NumeroComEvidenciaProps) {
 const origem = origemFator === 'padrao_categoria' ? 'padrão da categoria' : 'informado por você'
 const nivel = nivelEvidencia === 'media' ? 'média' : nivelEvidencia
 const Icone = nivelEvidencia === 'forte' ? CircleCheck : nivelEvidencia === 'media' ? Triangle : CircleDashed
 return <div className={`numero-evidencia ${destaque ? 'numero-evidencia--destaque' : ''} ${nivelEvidencia === 'fraca' ? 'numero-evidencia--fraca' : ''}`} role="group" aria-label={`${numero.rotulo}: ${numero.formatado}. Evidência ${nivel}. ${significado[nivelEvidencia]} Fator ${fatorFormatado} pessoas por comanda, ${origem}.${intervalo && faixaFormatada ? ` Faixa: ${faixaFormatada}.` : ''}`}>
  <div aria-hidden="true"><span className="numero-rotulo">{numero.rotulo}</span><strong className="numero-valor">{numero.formatado}</strong><Selo variante={`evidencia-${nivelEvidencia}`}><Icone />Evidência {nivel}</Selo><p className="numero-significado">{significado[nivelEvidencia]}</p><p className="numero-fator"><span>{fatorFormatado} pessoas / comanda</span><span>{origem}</span></p>{intervalo && faixaFormatada && <p className="numero-faixa">Faixa: {faixaFormatada}</p>}</div>
 </div>
}
