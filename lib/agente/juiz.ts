// lib/agente/juiz.ts
//
// O juiz: um segundo modelo que dá nota ao texto pronto, do jeito que o dono
// vai ler, contra uma rubrica fixa. As travas dizem se o texto é seguro; o
// juiz diz se ele é bom. Ele não reescreve nada e não decide nada: devolve
// notas e o que corrigir. Quem aprova é o código (`aprovado`), não o modelo.
//
// O juiz lê o texto já com os números no lugar e, ao lado, os números do
// motor com rótulo e confiança. Assim ele confere se o número foi explicado e
// se a frase respeita a confiança, sem saber de que versão o texto veio.

import { z } from 'zod'
import type { SaidaDoAgente } from './agente'
import type { ClienteLlm, PedidoAoModelo } from './cliente'
import { payloadDoModelo } from './prompt'
import type { EntradaDoAgente } from './prompt'

export const CRITERIOS = [
  'clareza',
  'acao_concreta',
  'numeros_honestos',
  'tom_do_dono',
  'sem_promessa_nem_jargao',
] as const
export type Criterio = (typeof CRITERIOS)[number]

/** A régua de aprovação. Média e piso, os dois de 0 a 10. */
export const LIMITE_DO_JUIZ = { media: 9, piso: 8 } as const

/**
 * O único critério que veta por si: o da segurança.
 *
 * Até 07/12/2026 o piso valia sobre os cinco critérios, e três deles são de
 * gosto (`clareza`, `tom_do_dono`, `sem_promessa_nem_jargao`). Um critério de
 * gosto caindo a 7 reprovava texto bom, e a medição de 07/12 mostrou ruído de
 * até 1,2 ponto na média do mesmo texto com `temperatura: 0` — isto é, a nota
 * do juiz não é estável o bastante para que gosto decida entrega.
 *
 * A troca é estritamente não mais permissiva do que parece: `numeros_honestos`
 * é um dos cinco, então `min(os cinco) >= piso` já implicava este veto. A
 * regra nova aprova tudo que a antiga aprovava, e só pode afrouxar onde a
 * média se segura em 9 ou mais e um critério de gosto cai abaixo do piso — o
 * que não aconteceu em nenhuma das 13 execuções medidas. `evals/README.md`
 * tem a medida e o que ela não cobre.
 *
 * O que não muda: o juiz continua sendo a única porta depois das quatro
 * travas, e `numeros_honestos` é o critério que pegou o `viola-regra-02`.
 */
export const CRITERIO_DE_VETO = 'numeros_honestos' as const

/**
 * A régua de aprovação, numa só conta. Vale igual em produção
 * (`lerVeredito`) e no veredito de referência do gabarito, de propósito: duas
 * contas divergindo fariam a avaliação medir uma régua que não é a que entrega.
 */
export function aprovadoPelaRegua(notas: Record<Criterio, number>, media: number): boolean {
  return media >= LIMITE_DO_JUIZ.media && notas[CRITERIO_DE_VETO] >= LIMITE_DO_JUIZ.piso
}

/**
 * A amostragem do juiz. Mora aqui, ao lado do limite, porque é a mesma
 * decisão: a nota do juiz é régua, e régua precisa dar a mesma medida duas
 * vezes no mesmo texto.
 *
 * `temperatura: 0` pede ao provedor o caminho mais provável em cada passo.
 * **Isso não é determinismo**, e não se deve dizer que é: o lote em que a
 * chamada cai, a versão do modelo e a aritmética do servidor continuam
 * variando. Nem o tamanho da variação está medido aqui: a rodada de
 * 07/12/2026 gastou a cota do Gemini antes de julgar o mesmo texto duas vezes.
 * `evals/README.md` tem o que foi medido, o que não foi e o que falta.
 *
 * O escritor não usa isto de propósito: variedade de redação é desejável
 * nele, e quem responde pelo que não pode variar são as quatro travas.
 */
export const AMOSTRAGEM_DO_JUIZ = { temperatura: 0 } as const

export const SISTEMA_DO_JUIZ = `<papel>
Você avalia, com rigor, o texto semanal que um app do Comer Fora mostra ao dono de um restaurante. Você não reescreve o texto: dá nota e diz o que corrigir.
</papel>

<leitor_do_texto>
O dono do restaurante, no celular, entre um pedido e outro. Lê a primeira frase e decide se abre. Não conhece estatística.
</leitor_do_texto>

<o_que_voce_recebe>
- "texto": o diagnóstico da semana e os cartões (título e frase), exatamente como o dono lê.
- "numeros": os números que o motor calculou para cada cartão, com rótulo técnico e confiança. Servem para você conferir o texto; o dono não vê esta parte.
</o_que_voce_recebe>

<rubrica>
Dê nota de 0 a 10 a cada critério. 10 é texto que um bom gerente de contas do iFood mandaria sem mexer. 7 é aceitável com um ajuste. 4 ou menos é texto que confunde ou engana.

1. clareza: o dono entende o recado na primeira leitura? Frase curta, ordem direta, sem número sobrando. Tira ponto: fração ou decimal que o dono não lê de cabeça ("0,357 dos resgates"), algarismo e palavra misturados ("8 de cada dez"; "8 de cada 10" está certo), frase longa com duas ideias.
2. acao_concreta: cada cartão diz o que fazer nesta semana, com quem e onde (garçom, mensagem no app, cupom, display no salão)? Tira ponto: conselho genérico ("pense em", "avalie") sem passo.
3. numeros_honestos: o número citado está explicado em palavras do dono e respeita a confiança? "medido" pode ser dito como fato, no passado. "contado" é contagem do sistema e pode ser dito direto ("34 clientes"), sem dizer que uma ação causou. "estimado" pede "pode", "cerca de" ou "pelo que vimos". "premissa" não vira fato. Tira ponto: rótulo técnico copiado, valor negativo sem explicar o que significa, número que contradiz a tabela.
4. tom_do_dono: fala com "você", gentil e direto, como quem trabalha junto? Tira ponto: tom de relatório, de vendedor ou de bronca.
5. sem_promessa_nem_jargao: não promete resultado ("vai trazer", "garante") e não usa termos internos (motor, ficha, premissa, grupo de controle, check-in, spec, selo de boas-vindas sem explicar). Tira ponto por cada ocorrência.
</rubrica>

<como_avaliar>
- Avalie o texto inteiro: diagnóstico e todos os cartões. A nota de um critério é a do pior trecho.
- O cartão na tela tem, além do texto, o botão para o dono aceitar e um "saiba mais" com os números do cartão. Não tire ponto por detalhe que fica ali nem por informação que não está na tabela "numeros".
- "App do Comer Fora", "display do Comer Fora no caixa", "resgate" e "aceitar o cartão" são coisas que o dono parceiro conhece.
- Tendência dita com "costuma", "tende a" ou "talvez" é o jeito certo de falar de estudo: o texto não cita fonte de propósito. Não tire ponto por faltar a fonte; tire se a tendência virar fato da casa.
- Seja criterioso. Não dê 10 por educação: 10 só se você não mudaria nada.
- Em "motivo", cite o trecho que tirou ponto, entre aspas.
- Em "correcoes", liste o que mudar, uma por item, em ordem de importância, cada uma dizendo o trecho e como deve ficar. Lista vazia só se tudo tiver 10.
</como_avaliar>`

const NotaDoCriterio = z.object({
  nota: z.number().min(0).max(10),
  motivo: z.string(),
})

export const RespostaDoJuiz = z.object({
  criterios: z.object(
    Object.fromEntries(CRITERIOS.map((c) => [c, NotaDoCriterio])) as Record<Criterio, typeof NotaDoCriterio>
  ),
  correcoes: z.array(z.string()),
})
export type RespostaDoJuiz = z.infer<typeof RespostaDoJuiz>

const ESQUEMA_NOTA = {
  type: 'object',
  additionalProperties: false,
  required: ['nota', 'motivo'],
  properties: { nota: { type: 'integer' }, motivo: { type: 'string' } },
}

export const ESQUEMA_DO_JUIZ: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: ['criterios', 'correcoes'],
  properties: {
    criterios: {
      type: 'object',
      additionalProperties: false,
      required: [...CRITERIOS],
      properties: Object.fromEntries(CRITERIOS.map((c) => [c, ESQUEMA_NOTA])),
    },
    correcoes: { type: 'array', items: { type: 'string' } },
  },
}

export type Veredito = {
  notas: Record<Criterio, number>
  motivos: Record<Criterio, string>
  media: number
  piso: number
  aprovado: boolean
  correcoes: string[]
}

/** O texto como o dono lê, sem nada que diga de onde veio. */
export function textoParaOJuiz(saida: Pick<SaidaDoAgente, 'diagnostico' | 'cartoes'>) {
  return {
    diagnostico: saida.diagnostico,
    cartoes: saida.cartoes.map((c) => ({ ordem: c.ordem, titulo: c.titulo, frase: c.fraseAbertura })),
  }
}

export function pedidoAoJuiz(
  entrada: EntradaDoAgente,
  saida: Pick<SaidaDoAgente, 'diagnostico' | 'cartoes'>
): PedidoAoModelo {
  const numeros = payloadDoModelo(entrada)
  return {
    sistema: SISTEMA_DO_JUIZ,
    mensagens: [
      {
        papel: 'usuario',
        texto: JSON.stringify({ texto: textoParaOJuiz(saida), numeros }),
      },
    ],
    esquema: ESQUEMA_DO_JUIZ,
  }
}

/** Confere a resposta do juiz e calcula a aprovação no código. Lança se a forma vier errada. */
export function lerVeredito(bruto: string): Veredito {
  const r = RespostaDoJuiz.parse(JSON.parse(bruto))
  const notas = Object.fromEntries(CRITERIOS.map((c) => [c, r.criterios[c].nota])) as Record<Criterio, number>
  const motivos = Object.fromEntries(CRITERIOS.map((c) => [c, r.criterios[c].motivo])) as Record<Criterio, string>
  const valores = CRITERIOS.map((c) => notas[c])
  const media = Math.round((valores.reduce((a, b) => a + b, 0) / valores.length) * 10) / 10
  const piso = Math.min(...valores)
  return {
    notas,
    motivos,
    media,
    piso,
    aprovado: aprovadoPelaRegua(notas, media),
    correcoes: r.correcoes,
  }
}

export async function julgar(
  juiz: ClienteLlm,
  entrada: EntradaDoAgente,
  saida: Pick<SaidaDoAgente, 'diagnostico' | 'cartoes'>
): Promise<Veredito> {
  return lerVeredito(await juiz.responder(pedidoAoJuiz(entrada, saida)))
}
