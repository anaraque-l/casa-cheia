import { Check, Minus } from 'lucide-react'
import { Botao, Tabela } from '../../base'
import type { SeletorDeTurnosProps } from './tipos'
const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
// Ordem cronologica. O cafe da manha existe porque padaria, cafe e hotel servem
// no salao de manha, e o beneficio vale neles como vale no almoco.
const turnos = ['Café da manhã', 'Almoço', 'Jantar'] as const

export function SeletorDeTurnos({selecionados, aoMudar, rotulo}: SeletorDeTurnosProps) { return <Tabela aria-label={rotulo} className="seletor-turnos"><thead><tr><th scope="col">Turno</th>{dias.map(dia => <th scope="col" key={dia}>{dia.slice(0,3)}</th>)}</tr></thead><tbody>{turnos.map(turno => <tr key={turno}><th scope="row">{turno}</th>{dias.map(dia => {const chave = `${dia} · ${turno}`; const selecionado = selecionados.includes(chave); return <td key={dia}><Botao variante={selecionado ? 'primario' : 'secundario'} aria-pressed={selecionado} aria-label={`${dia}, ${turno}`} onClick={() => aoMudar(selecionado ? selecionados.filter(item => item !== chave) : [...selecionados, chave])}>{selecionado ? <Check /> : <Minus />}</Botao></td>})}</tr>)}</tbody></Tabela> }
