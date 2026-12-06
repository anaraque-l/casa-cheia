// As quatro casas de exemplo da §5 da spec, em fixture tipada.
//
// [INFERÊNCIA] O gerador sintético (`scripts/gerar-casas.ts`, bloco N3) é da
// frente do motor e ainda não entrou. Até ele entrar, os números abaixo são os
// mesmos que a `public/proposta-final.html` mostra — que é justamente o alvo
// declarado do gerador na §5 ("os números da proposta-final são o alvo do
// gerador"). Quando o N3 entrar, este arquivo é substituído pela leitura do
// banco e o contrato de `contratos/semana.ts` não muda.
//
// Nenhum número é digitado dentro de componente de tela: todos passam por
// `nomear`, que formata com `formatarPtBr`, e a tela lê `numeros[chave]`.

import { nomear } from '@/lib/motor/numeros'
import type { NumeroNomeado } from '@/lib/motor/tipos'
import type { CasaDeExemplo } from '@/contratos/semana'

function dicionario(...ns: NumeroNomeado[]): Record<string, NumeroNomeado> {
  return Object.fromEntries(ns.map((n) => [n.nome, n]))
}


const cantina: CasaDeExemplo = {
  id: 'cantina-do-bairro',
  nome: 'Cantina do Bairro',
  iniciais: 'CB',
  estado: 'semanas de Comer Fora',
  resumo:
    'Cartela parada no primeiro selo e jantar vazio no meio da semana. É a casa que mostra a semana inteira.',
  semanaRotulo: 'semana de 07/12',
  diagnostico:
    'A sua cartela está prendendo gente no começo, e o jantar do meio da semana está vazio. As três ações desta semana atacam esses dois pontos, e nada sai sem o seu ok.',
  destaques: [
    {
      chave: 'cartela_parcela_primeiro_selo',
      leitura: 'O cliente vem uma vez e não volta para o segundo selo.',
      alerta: true,
    },
    {
      chave: 'horarios_checkins_terca_jantar',
      contra: 'horarios_checkins_sabado_jantar',
      leitura: 'Sobra mesa no jantar do meio da semana.',
      alerta: true,
    },
    {
      chave: 'cartela_ativos',
      leitura: 'Gente que já conhece a casa e pode voltar.',
      alerta: false,
    },
  ],
  aindaNaoSei: [],
  cartoes: [
    {
      ordem: 1,
      frente: 'cartela',
      etiqueta: 'Cartela',
      variante: 'troca',
      autonomia: 'dono_decide',
      tituloDoCartao: 'Boa parte das cartelas parou no primeiro selo',
      fraseAbertura:
        'Sua cartela pede 6 selos. Passe para 8 com 2 de boas-vindas: o cliente continua precisando das mesmas 6 visitas, mas começa com progresso.',
      regraDoMotor:
        'Sua cartela começa sem selo de presente, e muita gente para logo no primeiro selo.',
      fichasCitadas: ['F-CART-01', 'F-CART-04', 'F-HUM-02'],
      numerosCitados: [
        'cartela_no_primeiro_selo',
        'cartela_ativos',
        'cartela_parcela_primeiro_selo',
      ],
      chavePiorCaso: null,
      destinoDoAjuste: 'cartela',
    },
    {
      ordem: 2,
      frente: 'horario_vazio',
      etiqueta: 'Horário vazio',
      variante: 'horario_vazio',
      autonomia: 'dono_decide',
      tituloDoCartao: 'Terça e quarta no jantar são os seus turnos mais fracos',
      fraseAbertura:
        'Cupom só nesses dias, com pedido mínimo, para quem veio uma vez e não voltou. Você ajusta o valor antes de aprovar.',
      regraDoMotor:
        'O jantar de terça e quarta ficou bem abaixo do movimento normal da sua casa nas últimas semanas.',
      fichasCitadas: ['F-HOR-01', 'F-IFOOD-03'],
      numerosCitados: [
        'horarios_checkins_terca_jantar',
        'horarios_checkins_quarta_jantar',
        'horarios_checkins_sabado_jantar',
      ],
      chavePiorCaso: 'beneficio_pior_caso',
      destinoDoAjuste: 'beneficio',
    },
    {
      ordem: 3,
      frente: 'salao',
      etiqueta: 'Salão',
      variante: 'salao',
      autonomia: 'ia_sozinha',
      tituloDoCartao: 'Display novo para terça e quarta',
      fraseAbertura:
        'Peça de mesa com o benefício da semana e o QR oficial do seu kit, mais uma frase para a equipe lembrar do selo. Você revisa antes de imprimir.',
      regraDoMotor:
        'Sua casa ainda não marcou que usa o display do kit nas mesas.',
      fichasCitadas: ['F-SALAO-01', 'F-SALAO-02'],
      numerosCitados: [],
      chavePiorCaso: null,
      destinoDoAjuste: null,
    },
  ],
  numeros: dicionario(
    nomear('casa_semanas_de_uso', 6, 'semana', 0, 'semanas de Comer Fora'),
    nomear('cartela_ativos', 148, 'contagem', 0, 'cartelas ativas'),
    nomear('cartela_no_primeiro_selo', 61, 'contagem', 0, 'cartelas no primeiro selo'),
    nomear('cartela_parcela_primeiro_selo', 41, 'pp', 0, 'das cartelas no primeiro selo'),
    nomear('cartela_a_um_do_premio', 12, 'contagem', 0, 'clientes a um selo do prêmio'),
    nomear('cartela_total_selos', 6, 'contagem', 0, 'selos da cartela de hoje'),
    nomear('horarios_checkins_terca_jantar', 6, 'contagem', 0, 'check-ins na terça, no jantar'),
    nomear('horarios_checkins_quarta_jantar', 8, 'contagem', 0, 'check-ins na quarta, no jantar'),
    nomear('horarios_checkins_sabado_jantar', 44, 'contagem', 0, 'check-ins no sábado, no jantar'),
    nomear('beneficio_custo_por_resgate', 15, 'BRL', 2, 'custo de cada resgate'),
    nomear('beneficio_ticket', 70, 'BRL', 2, 'ticket médio da casa'),
    nomear('beneficio_minimo_pedido', 60, 'BRL', 2, 'pedido mínimo do cupom'),
    nomear('beneficio_teto_semana', 30, 'contagem', 0, 'resgates no teto da semana'),
    nomear('beneficio_margem', 30, 'pp', 0, 'de margem no prato'),
    nomear('beneficio_pior_caso', -450, 'BRL', 2, 'pior caso da semana, no teto'),
    nomear('beneficio_melhor_caso', 180, 'BRL', 2, 'melhor caso da semana, no teto'),
    nomear('beneficio_equilibrio_em_10', 8, 'contagem', 0, 'de cada 10 resgates para se pagar'),
  ),
}

const cafe: CasaDeExemplo = {
  id: 'cafe-da-praca',
  nome: 'Café da Praça',
  iniciais: 'CP',
  estado: 'semana de Comer Fora',
  resumo:
    'Primeira semana, ainda sem histórico. O Casa Cheia ajuda a configurar e diz quando vai saber o resto.',
  semanaRotulo: 'semana 1',
  diagnostico:
    'Esta é a primeira semana da casa no Comer Fora. Ainda não dá para dizer onde as cartelas param nem quais turnos estão vazios, e o Casa Cheia não inventa diagnóstico. Dá para começar pelo que não depende de histórico.',
  destaques: [
    {
      chave: 'casa_semanas_de_uso',
      leitura: 'Ainda é cedo para ler cartela e horários. Dá para começar pelo que não depende de histórico.',
      alerta: false,
    },
  ],
  aindaNaoSei: [
    {
      oQueFalta:
        'Onde as cartelas param e quais turnos estão vazios. A primeira leitura de horários precisa de mais semanas de check-in.',
      chaveSemanasFaltantes: 'horarios_semanas_faltantes',
    },
    {
      oQueFalta:
        'Se o benefício trouxe gente a mais. O grupo de controle ainda não acumulou elegíveis suficientes.',
      chaveSemanasFaltantes: null,
    },
  ],
  cartoes: [
    {
      ordem: 1,
      frente: 'cartela',
      etiqueta: 'Cartela',
      variante: 'troca',
      autonomia: 'dono_decide',
      tituloDoCartao: 'Comece a cartela com selo de boas-vindas',
      fraseAbertura:
        'Sem histórico, esta é a ação que não depende de leitura nenhuma: montar a cartela já com selos de boas-vindas, para o cliente começar com progresso.',
      regraDoMotor:
        'Sua cartela começa sem selo de presente. É a ação que não depende de histórico.',
      fichasCitadas: ['F-CART-02', 'F-IFOOD-02'],
      numerosCitados: [],
      chavePiorCaso: null,
      destinoDoAjuste: 'cartela',
    },
    {
      ordem: 2,
      frente: 'salao',
      etiqueta: 'Salão',
      variante: 'salao',
      autonomia: 'ia_sozinha',
      tituloDoCartao: 'Ponha o display do kit nas mesas',
      fraseAbertura:
        'O kit é do Comer Fora e o QR é o oficial. O Casa Cheia só sugere qual peça usar e quando. Você revisa antes de imprimir.',
      regraDoMotor:
        'Sua casa ainda não marcou que usa o display do kit nas mesas.',
      // F-SALAO-01 entra aqui porque a premissa do briefing (F-SALAO-02) nao
      // sustenta a frente sozinha, e ficha de conduta (F-HUM-*) nunca sustenta:
      // sem um criterio proprio, o cartao estaria pedindo acao com base em
      // suposicao do case.
      fichasCitadas: ['F-SALAO-01', 'F-SALAO-02', 'F-HUM-01'],
      numerosCitados: [],
      chavePiorCaso: null,
      destinoDoAjuste: null,
    },
  ],
  numeros: dicionario(
    nomear('casa_semanas_de_uso', 1, 'semana', 0, 'semana de Comer Fora'),
    nomear('horarios_semanas_faltantes', 2, 'semana', 0, 'semanas que faltam para ler os horários'),
  ),
}

const bistro: CasaDeExemplo = {
  id: 'bistro-da-vila',
  nome: 'Bistrô da Vila',
  iniciais: 'BV',
  estado: 'meses de Comer Fora, com cashback ligado',
  resumo:
    'Três meses de uso e cashback ligado. Já tem resultado medido com grupo de controle, em reais.',
  semanaRotulo: 'semana de 07/12',
  diagnostico:
    'A casa já tem semanas suficientes para o grupo de controle fechar uma leitura. A ação desta semana é olhar o cashback contra uma alternativa, com as duas contas lado a lado.',
  destaques: [
    {
      chave: 'casa_meses_de_uso',
      leitura: 'Tempo suficiente para medir o que o benefício trouxe de verdade.',
      alerta: false,
    },
    {
      chave: 'cashback_percentual',
      leitura: 'Ficou abaixo do ponto em que se paga nas últimas semanas.',
      alerta: true,
    },
  ],
  aindaNaoSei: [],
  cartoes: [
    {
      ordem: 1,
      frente: 'retorno',
      etiqueta: 'Retorno',
      variante: 'retorno',
      autonomia: 'dono_decide',
      tituloDoCartao: 'Compare o cashback com outro benefício',
      fraseAbertura:
        'O cashback ficou abaixo do equilíbrio nas últimas semanas. Antes de mexer, veja as duas contas lado a lado: trocar é decisão sua, e o Comer Fora continua ligado com o que entrar no lugar.',
      regraDoMotor:
        'O cashback ficou abaixo do ponto em que se paga por semanas seguidas. O Casa Cheia nunca sugere desligar um benefício sem pôr outro no lugar.',
      fichasCitadas: ['F-RET-01', 'F-IFOOD-01', 'F-HUM-03'],
      numerosCitados: ['cashback_percentual'],
      chavePiorCaso: null,
      destinoDoAjuste: 'beneficio',
    },
  ],
  numeros: dicionario(
    nomear('casa_meses_de_uso', 3, 'contagem', 0, 'meses de Comer Fora'),
    nomear('cashback_percentual', 10, 'pp', 0, 'de cashback ligado hoje'),
  ),
}

const pizzaria: CasaDeExemplo = {
  id: 'pizzaria-do-largo',
  nome: 'Pizzaria do Largo',
  iniciais: 'PL',
  estado: 'meses de Comer Fora, com benefício que se paga',
  resumo:
    'Quatro meses de uso e o benefício do jantar de meio de semana já se pagou, medido contra quem não recebeu. É a casa em que tudo deu certo.',
  semanaRotulo: 'semana de 07/12',
  diagnostico:
    'O benefício ligado já deixou dinheiro a mais na casa. Vale manter. Peça ao garçom para lembrar da cartela na hora da conta: é essa visita que fecha o prêmio.',
  destaques: [
    {
      chave: 'resultado_valor_final',
      leitura: 'O que o benefício ligado já deixou a mais na casa, comparando quem recebeu com quem não recebeu.',
      alerta: false,
    },
    {
      chave: 'cartela_a_um_do_premio',
      leitura: 'Clientes que fecham a cartela com mais uma visita.',
      alerta: false,
    },
    {
      chave: 'cartela_ativos',
      leitura: 'Gente que já conhece a casa e pode voltar.',
      alerta: false,
    },
  ],
  aindaNaoSei: [],
  cartoes: [
    {
      ordem: 1,
      frente: 'cartela',
      etiqueta: 'Cartela',
      variante: 'perto_do_premio',
      autonomia: 'dono_decide',
      tituloDoCartao: 'Clientes perto do prêmio',
      fraseAbertura:
        'Há clientes a um selo de fechar a cartela. Um lembrete pelo Comer Fora agora pode ajudar a fechar a cartela antes de o selo vencer.',
      regraDoMotor:
        'Quem está a um selo do prêmio tende a voltar em intervalo mais curto. O lembrete só sai com o seu ok.',
      fichasCitadas: [],
      numerosCitados: ['cartela_a_um_do_premio'],
      chavePiorCaso: null,
      destinoDoAjuste: 'cartela',
    },
  ],
  numeros: dicionario(
    nomear('casa_meses_de_uso', 4, 'contagem', 0, 'meses de Comer Fora'),
    nomear('resultado_valor_final', 4055.52, 'BRL', 2, 'o que a ação deixou na casa'),
    nomear('cartela_a_um_do_premio', 34, 'contagem', 0, 'clientes a um selo do prêmio'),
    nomear('cartela_ativos', 343, 'contagem', 0, 'clientes com cartela começada'),
  ),
}

export const CASAS_DE_EXEMPLO: readonly CasaDeExemplo[] = [cantina, cafe, bistro, pizzaria]

/** O que a lista de casas da tela de entrada mostra de cada casa. */
export type CasaNaEntrada = {
  id: string
  nome: string
  /** O tempo de casa, nomeado. Nulo quando não há número para mostrar. */
  estado: NumeroNomeado | null
  /** As palavras depois do número: "semanas de Comer Fora". */
  estadoTexto: string
  resumo: string
}

/** A lista da entrada só com a fixture, para quando não há banco. */
export function entradaDaFixture(): CasaNaEntrada[] {
  return CASAS_DE_EXEMPLO.map((casa) => ({
    id: casa.id,
    nome: casa.nome,
    estado: casa.numeros[CHAVE_DO_ESTADO[casa.id]] ?? null,
    estadoTexto: casa.estado,
    resumo: casa.resumo,
  }))
}

export function casaPorId(id: string): CasaDeExemplo | undefined {
  return CASAS_DE_EXEMPLO.find((casa) => casa.id === id)
}

/** A chave do número que resume o estado da casa, na tela de entrada. */
export const CHAVE_DO_ESTADO: Readonly<Record<string, string>> = {
  'cantina-do-bairro': 'casa_semanas_de_uso',
  'cafe-da-praca': 'casa_semanas_de_uso',
  'bistro-da-vila': 'casa_meses_de_uso',
  'pizzaria-do-largo': 'casa_meses_de_uso',
}
