export type Unidade = 'comanda' | 'pessoa'
export type NivelEvidencia = 'forte' | 'media' | 'fraca'
export type StatusLeitura = 'positivo' | 'negativo' | 'inconclusivo'
export type Alavanca = 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6'
export type BaseAlavanca = 'confirmado' | 'inferido'
/** O front usa formatado; valor serve apenas para ordenação e comparação com zero. */
export type NumeroNomeado = {
  nome: string
  valor: number
  unidade: 'pessoa' | 'comanda' | 'BRL' | 'pp' | 'semana' | 'par' | 'dia' | 'contagem'
  casas: number
  formatado: string
  rotulo: string
}
export type Intervalo = { baixo: number; alto: number; confianca: number }
export type SaidaLeitura = {
  nivel: 'basico' | 'completo'
  nivelEvidencia: NivelEvidencia
  status: StatusLeitura
  intervalo: Intervalo | null
  fatorAplicado: number
  linhasPorUnidade: { comanda: number; pessoa: number }
  diasUsados: number
  diasFaltantes: number
  temHistoricoAntes: boolean
  numeros: Record<string, NumeroNomeado>
  versaoMotor: string
}
export type CartaoAcao = {
  alavanca: Alavanca
  base: BaseAlavanca
  principal: boolean
  fraseAbertura: string
  oQue: string
  quemFazQuando: string
  quantoCusta: string
  comoVamosSaber: string
  prontoQuando: string
  numerosCitados: string[]
}
