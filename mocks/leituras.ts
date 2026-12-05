import type { NumeroNomeado, SaidaLeitura, DadosResultado, CartaoAcao, ApresentacaoLeitura } from '@/contratos'
const numeros: Record<string, NumeroNomeado> = {
 clientes_a_mais: {nome:'clientes_a_mais', valor:3, unidade:'pessoa', casas:0, formatado:'3', rotulo:'clientes a mais por semana'},
 margem_incremental: {nome:'margem_incremental', valor:77, unidade:'BRL', casas:2, formatado:'R$ 77,00', rotulo:'margem incremental por semana'},
 ticket_medio: {nome:'ticket_medio', valor:60, unidade:'BRL', casas:2, formatado:'R$ 60,00', rotulo:'ticket médio por comanda'},
 cmv_percentual: {nome:'cmv_percentual', valor:35, unidade:'pp', casas:0, formatado:'35%', rotulo:'custo da matéria-prima'},
 custo_recompensa: {nome:'custo_recompensa', valor:40, unidade:'BRL', casas:2, formatado:'R$ 40,00', rotulo:'custo da cartela no ciclo'},
 canibalizados: {nome:'canibalizados', valor:18, unidade:'pp', casas:0, formatado:'18%', rotulo:'parte do benefício que foi para quem já viria'},
 efeito_minimo_detectavel: {nome:'efeito_minimo_detectavel', valor:13, unidade:'pessoa', casas:0, formatado:'13', rotulo:'menor efeito que dá para enxergar'},
 pares_necessarios: {nome:'pares_necessarios', valor:6, unidade:'par', casas:0, formatado:'6', rotulo:'pares de turno até a primeira leitura'},
 pares_faltantes: {nome:'pares_faltantes', valor:2, unidade:'par', casas:0, formatado:'2', rotulo:'pares que ainda faltam'},
 taxa_cumprimento: {nome:'taxa_cumprimento', valor:83, unidade:'pp', casas:0, formatado:'83%', rotulo:'turnos em que o display ficou na mesa'},
 checkins_qr: {nome:'checkins_qr', valor:142, unidade:'contagem', casas:0, formatado:'142', rotulo:'check-ins pelo QR'},
 custo_impressao: {nome:'custo_impressao', valor:12, unidade:'BRL', casas:2, formatado:'R$ 12,00', rotulo:'impressão do material'},
 semanas_isencao_restantes: {nome:'semanas_isencao_restantes', valor:5, unidade:'semana', casas:0, formatado:'5', rotulo:'semanas até o fim da isenção'},
 data_primeira_leitura: {nome:'data_primeira_leitura', valor:0, unidade:'dia', casas:0, formatado:'19/01', rotulo:'data estimada da primeira leitura'},
}
const { clientes_a_mais: _clientes, margem_incremental: _margem, canibalizados: _canibalizados, ...basicos } = numeros
const comum = { intervalo: null, fatorAplicado: 2.0, linhasPorUnidade:{comanda:0,pessoa:0}, diasUsados:0, diasFaltantes:2, temHistoricoAntes:true, versaoMotor:'case-sintetico' } satisfies Partial<SaidaLeitura>
export const leituras: Record<'carregando'|'vazio'|'parcial'|'fraca',SaidaLeitura> = {
 carregando: {...comum, nivel:'basico', nivelEvidencia:'fraca', status:'inconclusivo', numeros:basicos},
 vazio: {...comum, nivel:'basico', nivelEvidencia:'fraca', status:'inconclusivo', numeros:basicos},
 parcial: {...comum, nivel:'completo', nivelEvidencia:'forte', status:'positivo', numeros},
 fraca: {...comum, fatorAplicado:2.1, nivel:'completo', nivelEvidencia:'fraca', status:'inconclusivo', numeros},
}
export const acoes: CartaoAcao[] = [
 {alavanca:'A1',base:'confirmado',principal:true,fraseAbertura:'Deixe o convite chegar à mesa.',oQue:'Display de mesa com QR e a frase do garçom.',quemFazQuando:'Garçom, nos turnos sorteados desta semana. Nos outros, o display fica guardado.',quantoCusta:'Impressão. O benefício já está no plano.',comoVamosSaber:'Primeiras visitas nos turnos ligados contra os desligados. A data e os pares estimados estão abaixo.',prontoQuando:'Você confirma, no fim de cada turno, se o display ficou na mesa.',numerosCitados:['custo_impressao','data_primeira_leitura','pares_necessarios']},
 {alavanca:'A2',base:'inferido',principal:false,fraseAbertura:'Confira antes de ampliar o convite.',oQue:'Conferir os dias e horários em que o benefício pode ser usado.',quemFazQuando:'Você, antes de mudar o material do salão.',quantoCusta:'Consulta ao portal do programa; custo não informado.',comoVamosSaber:'A regra atualizada no portal confirma se a mudança é permitida.',prontoQuando:'Dias e horários conferidos antes da divulgação.',numerosCitados:[]},
]
export const apresentacoes: Record<keyof typeof leituras,ApresentacaoLeitura> = {
 carregando:{fatorFormatado:'2,0',origemFator:'padrao_categoria',lacuna:'Faltam 2 dias de contagem para a leitura fechar.'},
 vazio:{fatorFormatado:'2,0',origemFator:'padrao_categoria',lacuna:'Nenhum dia informado ainda.'},
 parcial:{fatorFormatado:'2,0',origemFator:'padrao_categoria',lacuna:'Faltam 2 dias de contagem para a leitura fechar.'},
 fraca:{fatorFormatado:'2,1',origemFator:'informado_por_voce',lacuna:'Faltam 2 dias de contagem para a leitura fechar.'},
}
export const resultadoInicial: DadosResultado = {leitura:leituras.parcial,apresentacao:apresentacoes.parcial,acoes,estado:'parcial'}
export const resultadoBasico: DadosResultado = {leitura:leituras.vazio,apresentacao:apresentacoes.parcial,acoes,estado:'parcial'}
