// lib/agente/prompt.ts
//
// A entrada do agente e o pedido que vai para o modelo.
//
// Barreira 7 da §8: o pedido só leva campo que nasceu no motor ou no acervo
// de fichas. Nada da casa vai cru — nem nome, nem id, nem margem, nem ticket,
// nem o mapa de horários. O modelo recebe a frente, a variante, a regra fixa,
// os números já nomeados e as fichas, e mais nada. `payloadDoModelo` é a única
// função que decide o que sai, e o teste confere as chaves uma a uma.

import type { NumeroNomeado } from '../motor/tipos'
import type { Autonomia, Frente } from '../motor/semana'
import type { Ficha } from './fichas'
import type { MensagemDoPedido, PedidoAoModelo } from './cliente'
import { REGRA_DO_MOTOR } from './regras'
import { confiancaNoCartao } from '../dados/confianca'

/**
 * Qual situação da §4.7 elegeu o cartão. A cartela tem duas, e a frase muda
 * de assunto entre elas: gente perto do prêmio não é a mesma conversa que
 * trocar a cartela.
 */
export type Variante = 'perto_do_premio' | 'troca' | 'horario_vazio' | 'salao' | 'retorno'

export type CartaoDaEntrada = {
  ordem: number
  frente: Frente
  variante: Variante
  autonomia: Autonomia
  /** O dicionário do cartão. É contra ele que a trava confere título e frase. */
  numeros: Record<string, NumeroNomeado>
  /** As fichas enviadas para este cartão, já sem as vencidas. */
  fichas: Ficha[]
}

export type EntradaDoAgente = {
  cartoes: CartaoDaEntrada[]
  /** Números da casa que não são de cartão nenhum, para o diagnóstico. */
  numerosDaCasa: Record<string, NumeroNomeado>
}

/**
 * O dicionário do diagnóstico: o da casa mais o de todos os cartões. Nome que
 * aparece em dois cartões com valores diferentes sai do dicionário em vez de
 * lançar — o diagnóstico não precisa dele, e escolher um dos dois seria
 * adivinhar de qual cartão o modelo falava.
 */
export function dicionarioDoDiagnostico(entrada: EntradaDoAgente): Record<string, NumeroNomeado> {
  const saida: Record<string, NumeroNomeado> = {}
  const conflito = new Set<string>()
  for (const d of [entrada.numerosDaCasa, ...entrada.cartoes.map((c) => c.numeros)]) {
    for (const [nome, n] of Object.entries(d)) {
      if (saida[nome] && saida[nome].valor !== n.valor) conflito.add(nome)
      else saida[nome] = n
    }
  }
  for (const nome of conflito) delete saida[nome]
  return saida
}

/**
 * Os campos de número que o modelo vê. O valor cru não vai; vai o formatado,
 * já protegido, e o nível de confiança (lib/dados/confianca.ts): é por ele
 * que o modelo sabe se pode dizer "trouxe" ou só "pode trazer".
 */
function numerosParaModelo(d: Record<string, NumeroNomeado>) {
  return Object.values(d).map((n) => ({
    marcador: n.nome,
    rotulo: n.rotulo,
    formatado: n.formatado,
    confianca: confiancaNoCartao(n.nome, d),
  }))
}

/**
 * Os campos de ficha que o modelo vê. O `numero` do estudo fica de fora: a
 * trava não deixa dígito no texto, e mostrar o número ao modelo só o convida
 * a copiá-lo. A ficha serve para direção; a medida da casa vem do motor.
 */
function fichasParaModelo(fichas: readonly Ficha[]) {
  return fichas.map((f) => ({ id: f.id, tipo: f.tipo, afirmacao: f.afirmacao, limite: f.limite }))
}

/** Tudo o que sai para o modelo, e só isto. */
export function payloadDoModelo(entrada: EntradaDoAgente) {
  return {
    cartoes: entrada.cartoes.map((c) => ({
      ordem: c.ordem,
      frente: c.frente,
      variante: c.variante,
      autonomia: c.autonomia,
      regra_do_motor: REGRA_DO_MOTOR[c.frente],
      numeros: numerosParaModelo(c.numeros),
      fichas: fichasParaModelo(c.fichas),
    })),
    numeros_do_diagnostico: numerosParaModelo(dicionarioDoDiagnostico(entrada)),
  }
}

export const SISTEMA = `Você escreve os cartões da semana de um restaurante parceiro do Comer Fora.
Quem decide as frentes é o motor; você só escreve o texto. O dono do restaurante lê no celular.

Regras, todas conferidas por código depois de você:
1. Nunca escreva dígito. Todo número entra como marcador {{nome}}, e só com os nomes da lista "numeros" do próprio cartão (no diagnóstico, da lista "numeros_do_diagnostico"). O motor troca o marcador pelo valor.
2. Cite em "fichas_citadas" só ids da lista "fichas" do próprio cartão, e pelo menos uma ficha que não seja de conduta (F-HUM) nem premissa.
3. Não prometa resultado. Nada de "garante", "sempre", "com certeza", "todo mundo". Fale de tendência, como a ficha fala, e respeite o "limite" de cada ficha.
4. Sem tamanho de efeito sem número: se disser que algo aumenta, diga quanto com um marcador, ou não diga quanto.
5. Premissa não é fato de mercado. Não generalize sobre "os restaurantes".
6. Quem decide é o dono. Cartão de autonomia "dono_decide" propõe; não anuncia que já fez.
7. Não cite marcador que vale zero ("0 clientes", "0 semanas"). Se o número é zero, diga em palavras o que ainda não há, sem o número.
8. Cada número traz "confianca". Só número "medido" sustenta verbo de ganho (trouxe, aumentou, rendeu). Com "estimado", diga que pode; com "contado", diga o que aconteceu, sem dizer que a ação causou; com "premissa", não afirme resultado.
9. Se o cartão de autonomia "ia_sozinha" pedir decisão do dono (o texto mexe com cliente, a evidência parece fraca, ou você não tem certeza), marque "pedir_dono": true. Você pode pedir o dono; nunca dispensá-lo.

Formato: um JSON com "diagnostico" (uma ou duas frases sobre a semana) e "cartoes", um por ordem recebida, cada um com "ordem", "titulo" (curto, sem marcador), "frase_abertura" (uma ou duas frases), "fichas_citadas", "numeros_citados" (os nomes dos marcadores que você usou) e, se quiser o dono decidindo, "pedir_dono": true.`

/** O JSON Schema da saída estruturada. Os limites de tamanho são do zod, na volta. */
export const ESQUEMA_DA_RESPOSTA: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: ['diagnostico', 'cartoes'],
  properties: {
    diagnostico: { type: 'string' },
    cartoes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['ordem', 'titulo', 'frase_abertura', 'fichas_citadas', 'numeros_citados'],
        properties: {
          ordem: { type: 'integer' },
          titulo: { type: 'string' },
          frase_abertura: { type: 'string' },
          fichas_citadas: { type: 'array', items: { type: 'string' } },
          numeros_citados: { type: 'array', items: { type: 'string' } },
          // Opcional, e só sobe: lib/agente/humano.ts ignora tudo que não for true.
          pedir_dono: { type: 'boolean' },
        },
      },
    },
  },
}

/**
 * O pedido da primeira tentativa, ou da segunda. Na segunda, a conversa leva
 * a resposta reprovada e **todos** os achados, não o primeiro: corrigir um e
 * tropeçar no seguinte gastaria a última chance.
 */
export function montarPedido(
  entrada: EntradaDoAgente,
  anterior?: { resposta: string; achados: string[] }
): PedidoAoModelo {
  const mensagens: MensagemDoPedido[] = [
    { papel: 'usuario', texto: JSON.stringify(payloadDoModelo(entrada)) },
  ]
  if (anterior) {
    mensagens.push({ papel: 'assistente', texto: anterior.resposta })
    mensagens.push({
      papel: 'usuario',
      texto:
        'A resposta acima foi reprovada pela conferência. Corrija todos os pontos e devolva o JSON inteiro de novo:\n' +
        anterior.achados.map((a) => `- ${a}`).join('\n'),
    })
  }
  return { sistema: SISTEMA, mensagens, esquema: ESQUEMA_DA_RESPOSTA }
}
