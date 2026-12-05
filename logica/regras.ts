import type { CartaoAcao, SaidaLeitura, PerfilRestaurante, LinhaImportada, Unidade } from '@/contratos'
export function podeAfirmarGanho(leitura: SaidaLeitura): boolean {
 return leitura.nivel === 'completo' && leitura.nivelEvidencia !== 'fraca' && leitura.status === 'positivo' && !(leitura.intervalo && leitura.intervalo.baixo <= 0 && leitura.intervalo.alto >= 0)
}
export function podeSerPrincipal(acao: CartaoAcao): boolean { return acao.base === 'confirmado' && acao.principal }
export function precisaFator(perfil: PerfilRestaurante): boolean { return perfil.ticket !== '' && perfil.unidadeTicket !== perfil.unidade && (!perfil.fator.trim() || !/^\d+(?:[,.]\d+)?$/.test(perfil.fator) || Number(perfil.fator.replace(',', '.')) <= 0) }
export function interpretarColagem(texto: string, unidadePadrao: Unidade): LinhaImportada[] {
 return texto.split(/\r?\n/).filter(linha => linha.trim() !== '').map(original => {
  const partes = original.split(/[,;]/).map(parte => parte.trim())
  const [data, total, unidadeTexto] = partes
  if (!data || !total || partes.length > 3) return { original, dia:null, aviso:'Use data, total e, se quiser, unidade.' }
  const curta = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])$/.exec(data)
  const longa = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(data)
  if (!curta && !longa) return {original,dia:null,aviso:'Data não reconhecida. Use dd/mm ou aaaa-mm-dd.'}
  const ano = longa?.[1] ?? '2000'; const mes = longa?.[2] ?? curta?.[2]; const dia = longa?.[3] ?? curta?.[1]
  const calendario = new Date(`${ano}-${mes}-${dia}T12:00:00Z`)
  if (calendario.getUTCDate() !== Number(dia)) return {original,dia:null,aviso:'Esta data não existe no calendário.'}
  if (!/^\d+$/.test(total)) return {original,dia:null,aviso:'O total precisa ser um número inteiro, sem sinal.'}
  if (unidadeTexto && !['comanda','comandas','pessoa','pessoas'].includes(unidadeTexto.toLowerCase())) return {original,dia:null,aviso:'Unidade não reconhecida. Use comanda ou pessoa.'}
  const unidade = unidadeTexto ? (unidadeTexto.toLowerCase().startsWith('pessoa') ? 'pessoa' : 'comanda') : unidadePadrao
  return {original,dia:{data,total,unidade},aviso:null}
 })
}
