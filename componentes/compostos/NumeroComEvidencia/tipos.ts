import type { NumeroNomeado, NivelEvidencia, Intervalo, OrigemFator } from '@/contratos'
export type NumeroComEvidenciaProps = { numero: NumeroNomeado; nivelEvidencia: NivelEvidencia; fatorAplicado: number; origemFator: OrigemFator; fatorFormatado: string; intervalo?: Intervalo | null; faixaFormatada?: string; destaque?: boolean }
