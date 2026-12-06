// As três casas de exemplo da §5 da spec, em fixture tipada.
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

/** Kivetz, Urminsky e Zheng (2006), a ficha F-CART-01 da §6.2. */
const FICHA_CARTELA = {
  id: 'F-CART-01',
  afirmacao:
    'Com as mesmas dez compras, a cartela maior que já começa com selos dados foi completada em menos dias do que a cartela menor sem selo dado.',
  fonte: 'Kivetz, Urminsky e Zheng (2006), Journal of Marketing Research.',
  limite:
    'É estudo de café e lava-rápido. Dá a direção, não o tamanho do efeito na sua casa. O Casa Cheia mede o seu caso depois da troca.',
} as const

/** Regra observada no blog de parceiros do Comer Fora, ficha F-CF-01. */
const FICHA_CHECKIN = {
  id: 'F-CF-01',
  afirmacao:
    'O check-in do Comer Fora tem data e hora, e o primeiro check-in já dá o primeiro selo da cartela.',
  fonte: 'Blog de parceiros do iFood, páginas do Comer Fora.',
  limite:
    'Check-in conta quem usou o Comer Fora, não a ocupação da casa. Não diz quantas mesas estavam cheias.',
} as const

/** Premissa do briefing do case, usada como premissa e atribuída como tal. */
const FICHA_SALAO = {
  id: 'F-BRIEF-01',
  afirmacao:
    'Parte pequena dos restaurantes divulga o Comer Fora dentro do salão.',
  fonte: 'Briefing do case AI Builder, premissa fictícia do exercício.',
  limite:
    'É premissa do case, não medição de mercado. Não serve para afirmar nada sobre o Comer Fora real.',
} as const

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
  aindaNaoSei: [],
  cartoes: [
    {
      ordem: 1,
      frente: 'cartela',
      etiqueta: 'Cartela',
      autonomia: 'dono_decide',
      tituloDoCartao: 'Boa parte das cartelas parou no primeiro selo',
      fraseAbertura:
        'Sua cartela pede 6 selos. Passe para 8 com 2 de boas-vindas: o cliente continua precisando das mesmas 6 visitas, mas começa com progresso.',
      regraDoMotor:
        'Frente eleita pela regra "a cartela está sem selo de boas-vindas e a casa ainda não decidiu sobre a troca" (§4.7 da spec).',
      fichas: [FICHA_CARTELA],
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
      autonomia: 'dono_decide',
      tituloDoCartao: 'Terça e quarta no jantar são os seus turnos mais fracos',
      fraseAbertura:
        'Cupom só nesses dias, com pedido mínimo, para quem veio uma vez e não voltou. Você ajusta o valor antes de aprovar.',
      regraDoMotor:
        'Frente eleita pela regra do horário vazio: a média de check-ins do turno fica abaixo de metade da mediana da casa (§4.3 da spec).',
      fichas: [FICHA_CHECKIN],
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
      autonomia: 'ia_sozinha',
      tituloDoCartao: 'Display novo para terça e quarta',
      fraseAbertura:
        'Peça de mesa com o benefício da semana e o QR oficial do seu kit, mais uma frase para a equipe lembrar do selo. Você revisa antes de imprimir.',
      regraDoMotor:
        'Frente eleita pela regra "a casa não usa o display ou não marcou que usa" (§4.7 da spec).',
      fichas: [FICHA_SALAO],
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
      autonomia: 'dono_decide',
      tituloDoCartao: 'Comece a cartela com selo de boas-vindas',
      fraseAbertura:
        'Sem histórico, esta é a ação que não depende de leitura nenhuma: montar a cartela já com selos de boas-vindas, para o cliente começar com progresso.',
      regraDoMotor:
        'Frente eleita pela regra "a cartela está sem selo de boas-vindas e a casa ainda não decidiu sobre a troca" (§4.7 da spec).',
      fichas: [FICHA_CARTELA],
      numerosCitados: [],
      chavePiorCaso: null,
      destinoDoAjuste: 'cartela',
    },
    {
      ordem: 2,
      frente: 'salao',
      etiqueta: 'Salão',
      autonomia: 'ia_sozinha',
      tituloDoCartao: 'Ponha o display do kit nas mesas',
      fraseAbertura:
        'O kit é do Comer Fora e o QR é o oficial. O Casa Cheia só sugere qual peça usar e quando. Você revisa antes de imprimir.',
      regraDoMotor:
        'Frente eleita pela regra "a casa não usa o display ou não marcou que usa" (§4.7 da spec).',
      fichas: [FICHA_SALAO],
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
  aindaNaoSei: [],
  cartoes: [
    {
      ordem: 1,
      frente: 'retorno',
      etiqueta: 'Retorno',
      autonomia: 'dono_decide',
      tituloDoCartao: 'Compare o cashback com outro benefício',
      fraseAbertura:
        'O cashback ficou abaixo do equilíbrio nas últimas semanas. Antes de mexer, veja as duas contas lado a lado: trocar é decisão sua, e o Comer Fora continua ligado com o que entrar no lugar.',
      regraDoMotor:
        'Frente eleita pela regra "um benefício está abaixo do equilíbrio há 2 semanas" (§4.7 da spec). O Casa Cheia nunca propõe desligar sem oferecer o que entra no lugar (§4.6).',
      fichas: [FICHA_CHECKIN],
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

export const CASAS_DE_EXEMPLO: readonly CasaDeExemplo[] = [cantina, cafe, bistro]

export function casaPorId(id: string): CasaDeExemplo | undefined {
  return CASAS_DE_EXEMPLO.find((casa) => casa.id === id)
}

/** A chave do número que resume o estado da casa, na tela de entrada. */
export const CHAVE_DO_ESTADO: Readonly<Record<string, string>> = {
  'cantina-do-bairro': 'casa_semanas_de_uso',
  'cafe-da-praca': 'casa_semanas_de_uso',
  'bistro-da-vila': 'casa_meses_de_uso',
}
