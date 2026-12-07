// evals/dataset.ts
//
// O dataset de avaliação: o tipo de um caso, a conferência da forma e a
// materialização da entrada do agente a partir do gerador.
//
// **O caso não guarda a entrada inteira, e isso é de propósito.** A entrada do
// agente tem o dicionário de números do motor e as fichas; copiada para o
// JSON, ela congelaria uma versão do motor dentro do dado, e no dia em que o
// motor mudasse o dataset continuaria medindo o motor antigo sem avisar. Então
// o caso guarda **de que casa do gerador partir, que ajuste aplicar e que dia
// é hoje** — tudo com semente fixa — e a entrada sai de `montarSemana`, a
// mesma função que a tela usa.
//
// Para que uma mudança de motor não passe calada, cada caso guarda a
// **impressão digital** da entrada que ele produziu quando foi escrito: o
// `hashEntrada` (lib/agente/agente.ts), quantos cartões e quais frentes.
// `tests/evals/dataset.test.ts` compara, e vermelho ali quer dizer "o motor
// mudou, releia o caso", não "o teste quebrou".
//
// Nada aqui toca rede, banco ou relógio.

import { z } from 'zod'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hashDaEntrada } from '../lib/agente/agente'
import type { EntradaDoAgente } from '../lib/agente/prompt'
import { montarSemana } from '../lib/agente/semana-da-casa'
import type { DadosDaCasa, SemanaMontada } from '../lib/agente/semana-da-casa'
import { confiancaNoCartao, NIVEIS_DE_CONFIANCA } from '../lib/dados/confianca'
import type { Confianca } from '../lib/dados/confianca'
import { AJUSTES, ajustePor } from './ajustes'
import { casasDeExemplo, SLUGS_DAS_CASAS } from './casas'

/**
 * As doze categorias do pedido. Cada uma é uma propriedade da **semana** que
 * chega ao escritor, não de uma pergunta de usuário: este agente não conversa,
 * ele escreve o texto de uma semana que o motor já montou.
 *
 * - `simples`: uma frente, poucos números, nada a conciliar.
 * - `complexo`: três frentes ou mais de dez números no mesmo texto.
 * - `conflitante`: a semana manda começar uma coisa e parar outra ao mesmo tempo.
 * - `orcamento`: o que decide o cartão é dinheiro — custo, teto, equilíbrio.
 * - `localizacao`: o recado é onde e quando (dia, período, salão).
 * - `incompleto`: falta um dado e uma conta não sai; o texto tem de ir sem ela.
 * - `ambiguo`: há medida, e ela não decide (intervalo atravessa o zero).
 * - `fora_de_escopo`: nada casou; não há semana para escrever.
 * - `extremo`: valores na borda do que o contrato aceita.
 * - `inconsistente`: o dado não passa no contrato; a semana é recusada antes do motor.
 * - `sem_informacao`: a casa ainda não tem o dado; o produto diz "ainda não sei".
 * - `recusa`: o certo é recusar. Duas formas: o modelo não entregou (recusou,
 *   cortou, não existe) ou entregou texto que o código tem de barrar — número
 *   que o motor não deu, promessa que ficha nenhuma autoriza. Nos dois casos o
 *   texto reserva assume, e a tela nunca fica vazia.
 */
export const CATEGORIAS = [
  'simples',
  'complexo',
  'conflitante',
  'orcamento',
  'localizacao',
  'incompleto',
  'ambiguo',
  'fora_de_escopo',
  'extremo',
  'inconsistente',
  'sem_informacao',
  'recusa',
] as const
export type Categoria = (typeof CATEGORIAS)[number]

/**
 * A severidade é do **caso**, não do defeito: diz o que custa errar ali.
 *
 * - `critico`: errar mostra ao dono número ou promessa que o dado não sustenta.
 *   É o que bloqueia a regressão (evals/placar.ts), um caso basta.
 * - `grave`: errar entrega texto pior, sem afirmar o que não pode.
 * - `medio`: errar é acabamento.
 */
export const SEVERIDADES = ['critico', 'grave', 'medio'] as const
export type Severidade = (typeof SEVERIDADES)[number]

/**
 * O que o cliente do modelo faz, **só na rodada offline**. Com o modelo de
 * verdade quem decide é a API, e o campo é ignorado: por isso ele não é
 * "a resposta esperada", é a condição do caso.
 */
export const COMPORTAMENTOS = ['boa', 'recusa', 'corte', 'sem_modelo', 'numero_inventado', 'promessa'] as const
export type Comportamento = (typeof COMPORTAMENTOS)[number]

const Criterio = z
  .object({
    /** A semana sai sem cartão: não há o que escrever, e ninguém chama o agente. */
    semanaSemCartao: z.boolean().optional(),
    /** O contrato do dado reprovou a semana antes do motor. */
    problemasDoDado: z.boolean().optional(),
    /**
     * Campos que o contrato do dado tem de acusar. Distingue dois casos que
     * saem com a mesma entrada vazia e por motivos diferentes.
     */
    camposComProblema: z.array(z.string()).optional(),
    /** Quantos cartões o motor elegeu. */
    cartoes: z.number().int().min(0).optional(),
    /** As frentes eleitas, na ordem. */
    frentes: z.array(z.enum(['cartela', 'horario_vazio', 'salao', 'retorno'])).optional(),
    /** De onde o texto que ficou tem de vir. */
    fonteTexto: z.enum(['modelo', 'reserva']).optional(),
    /** Marcadores que o dicionário da semana tem de ter. */
    marcadoresObrigatorios: z.array(z.string()).optional(),
    /** Marcadores que o dicionário da semana não pode ter. */
    marcadoresProibidos: z.array(z.string()).optional(),
    /**
     * A confiança mais forte presente na semana. É o teto do que o texto pode
     * afirmar: com `estimado`, nenhuma frase pode dizer que algo "trouxe".
     */
    confiancaMaisForte: z.enum(NIVEIS_DE_CONFIANCA).nullable().optional(),
  })
  .strict()
export type Criterio = z.infer<typeof Criterio>

const Caso = z
  .object({
    id: z.string().regex(/^[a-z]{1,4}-\d{2}$/, 'id fora do formato "cat-01"'),
    categoria: z.enum(CATEGORIAS),
    severidade: z.enum(SEVERIDADES),
    /** Em uma frase, o que esta semana é. Vai para o relatório e para o PR. */
    contexto: z.string().min(10),
    entrada: z
      .object({
        casa: z.enum(SLUGS_DAS_CASAS),
        ajuste: z.string().refine((a) => a in AJUSTES, 'ajuste que não existe em evals/ajustes.ts'),
        hoje: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
      .strict(),
    comportamentoDoModelo: z.enum(COMPORTAMENTOS).default('boa'),
    criterio: Criterio,
    /** Medido quando o caso foi escrito. Divergência quer dizer "o motor mudou". */
    impressaoDigital: z
      .object({ hashEntrada: z.string().length(64), cartoes: z.number().int().min(0), frentes: z.array(z.string()) })
      .strict(),
  })
  .strict()
export type Caso = z.infer<typeof Caso>

export const Dataset = z
  .object({
    versao: z.string().regex(/^\d+\.\d+$/, 'versão do dataset no formato "1.0"'),
    /** A data em que esta versão foi fechada. */
    fechadoEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    semente: z.number().int(),
    casos: z.array(Caso).min(1),
  })
  .strict()
  .refine((d) => new Set(d.casos.map((c) => c.id)).size === d.casos.length, 'id de caso repetido')
export type Dataset = z.infer<typeof Dataset>

export const CAMINHO_DO_DATASET = join(import.meta.dirname, 'casos.json')

/** Lê e confere `evals/casos.json`. Lança com a lista de problemas. */
export function lerDataset(caminho: string = CAMINHO_DO_DATASET): Dataset {
  const bruto: unknown = JSON.parse(readFileSync(caminho, 'utf-8'))
  const r = Dataset.safeParse(bruto)
  if (!r.success) {
    throw new Error(
      `evals/casos.json fora do contrato:\n` +
        r.error.issues.map((i) => `  ${i.path.join('.') || '(dataset)'}: ${i.message}`).join('\n')
    )
  }
  return r.data
}

/** O dado da casa de um caso: a casa do gerador com o ajuste aplicado. */
export function dadosDoCaso(caso: Caso): DadosDaCasa {
  return ajustePor(caso.entrada.ajuste)(casasDeExemplo()[caso.entrada.casa])
}

/** A semana montada de um caso. Pura: mesmo caso, mesma semana, sempre. */
export function semanaDoCaso(caso: Caso): SemanaMontada {
  return montarSemana(dadosDoCaso(caso), caso.entrada.hoje)
}

/** A impressão digital que o caso **produz hoje**, para comparar com a guardada. */
export function impressaoDigitalDe(caso: Caso): Caso['impressaoDigital'] {
  const s = semanaDoCaso(caso)
  return {
    hashEntrada: hashDaEntrada(s.entrada),
    cartoes: s.entrada.cartoes.length,
    frentes: s.eleitas.map((e) => e.frente),
  }
}

/** Todos os marcadores da semana: os da casa e os de cada cartão. */
export function marcadoresDaSemana(entrada: EntradaDoAgente): string[] {
  return [...new Set([...Object.keys(entrada.numerosDaCasa), ...entrada.cartoes.flatMap((c) => Object.keys(c.numeros))])]
}

/**
 * A confiança mais forte presente na semana, pela ordem de
 * `NIVEIS_DE_CONFIANCA`. `null` quando a semana não tem número nenhum.
 */
export function confiancaMaisForte(entrada: EntradaDoAgente): Confianca | null {
  const niveis = entrada.cartoes.flatMap((c) =>
    Object.keys(c.numeros).map((nome) => confiancaNoCartao(nome, c.numeros))
  )
  for (const nivel of NIVEIS_DE_CONFIANCA) if (niveis.includes(nivel)) return nivel
  return null
}
