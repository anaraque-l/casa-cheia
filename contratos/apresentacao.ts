import type { CartaoAcao, SaidaLeitura, Unidade } from './leitura'
export type OrigemFator = 'padrao_categoria' | 'informado_por_voce'
export type EstadoTela = 'carregando' | 'vazio' | 'parcial' | 'fraca'
export type ApresentacaoLeitura = {
  fatorFormatado: string
  origemFator: OrigemFator
  lacuna: string
  faixaFormatada?: string
}
export type DiaContagem = { data: string; total: string; unidade: Unidade }
export type LinhaImportada = { original: string; dia: DiaContagem | null; aviso: string | null }
export type PerfilRestaurante = { funcionamento: string[]; beneficio: string[]; ocupacao: Record<string, string>; unidade: Unidade; fator: string; origemFator: OrigemFator; ticket: string; unidadeTicket: Unidade; lugares: string; pratos: string }
export type DadosResultado = { leitura: SaidaLeitura; apresentacao: ApresentacaoLeitura; acoes: CartaoAcao[]; estado: EstadoTela }
export type DadosMaterial = { frase: string; turnos: string[] }
