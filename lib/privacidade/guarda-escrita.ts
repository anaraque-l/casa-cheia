/**
 * O guarda das escritas que o link público faz no banco.
 *
 * O link é aberto: qualquer visitante decide uma ação, responde a avaliação,
 * recomeça a demonstração ou cria uma casa. Sem limite, um robô enche o banco
 * ou zera a demonstração de outra pessoa. Este arquivo põe cada tipo de escrita
 * atrás do contador de `limite-uso.ts` — o mesmo contador, a mesma tabela
 * (`uso_api`), um escopo por tipo — e só chama a escrita quando o contador deixa.
 *
 * Três regras:
 *
 * 1. **Barrado não é erro.** A função devolve um veredito, e a tela mostra uma
 *    frase curta. Quem chama decide a frase; aqui só sai o motivo.
 * 2. **Sem sal ou sem origem, barra.** Falta de configuração fecha a porta e
 *    avisa no log; nunca grava sem limite.
 * 3. **Barrado não grava nada.** A escrita é uma função que só roda depois do
 *    contador liberar.
 */

import { registrarChamada, type Banco, type Tetos } from './limite-uso'

export type TipoDeEscrita = 'decisao' | 'avaliacao' | 'recomecar' | 'cadastro'

/**
 * Os limites por dia de cada escrita. São escolhas de produto para proteger o
 * link da demonstração, pensadas no uso de uma pessoa avaliando o case, e não
 * números do briefing:
 *
 * - **decisao** (aprovar, recusar, desfazer): uma semana tem até três ações, e
 *   quem avalia passeia por várias casas e muda de ideia. 60 por visitante dá
 *   folga larga para isso; 1.500 no dia segura um robô com muitos endereços.
 * - **avaliacao**: uma resposta por semana de cada casa. 10 por visitante cobre
 *   quem responde em várias casas; 300 no dia.
 * - **recomecar**: zera a semana das casas de exemplo para todo mundo, então é
 *   a escrita mais sensível. 3 por visitante e 20 no dia: quem apresenta
 *   recomeça algumas vezes, e um robô não fica zerando a demonstração alheia.
 * - **cadastro**: cada clique cria uma casa nova no banco. 3 casas por
 *   visitante e 50 casas no dia, contando todo mundo.
 */
export const LIMITES_DE_ESCRITA: Record<TipoDeEscrita, Tetos> = {
  decisao: { porIp: 60, global: 1500 },
  avaliacao: { porIp: 10, global: 300 },
  recomecar: { porIp: 3, global: 20 },
  cadastro: { porIp: 3, global: 50 }
}

/** De onde veio o pedido. `ip` e `sal` vazios ou ausentes fecham a porta. */
export type OrigemDaEscrita = {
  ip: string | null | undefined
  sal: string | null | undefined
  /** AAAA-MM-DD, no fuso de quem usa o link. */
  dia: string
}

import type { MotivoDaBarreira } from './frase-da-barreira'

export type { MotivoDaBarreira }

export type EscritaProtegida<T> =
  | { liberada: true; resultado: T }
  | { liberada: false; motivo: MotivoDaBarreira }

type Aviso = (mensagem: string) => void

/**
 * Confere o limite do tipo e, só se liberar, roda a escrita.
 *
 * `fora_do_ar` cobre sal ausente, origem ausente e falha do próprio contador:
 * nos três casos não dá para saber se o visitante passou do limite, e então a
 * escrita não acontece. O aviso vai para o log sem o endereço.
 */
export async function protegerEscrita<T>(
  banco: Banco,
  tipo: TipoDeEscrita,
  origem: OrigemDaEscrita,
  escrever: () => Promise<T>,
  avisar: Aviso = (m) => console.warn(m)
): Promise<EscritaProtegida<T>> {
  if (!origem.sal?.trim()) {
    avisar(`[limite] ${tipo} barrada: SAL_LIMITE_USO ausente, a escrita fica fechada até ele existir`)
    return { liberada: false, motivo: 'fora_do_ar' }
  }
  if (!origem.ip?.trim()) {
    avisar(`[limite] ${tipo} barrada: pedido sem endereço de origem`)
    return { liberada: false, motivo: 'fora_do_ar' }
  }

  let permitida: boolean
  try {
    const veredito = await registrarChamada(
      banco,
      { ip: origem.ip, sal: origem.sal, dia: origem.dia, escopo: tipo },
      LIMITES_DE_ESCRITA[tipo]
    )
    permitida = veredito.permitida
    if (!permitida) avisar(`[limite] ${tipo} barrada: ${veredito.motivo}`)
  } catch (erro) {
    avisar(`[limite] ${tipo} barrada: o contador falhou (${erro instanceof Error ? erro.name : 'erro'})`)
    return { liberada: false, motivo: 'fora_do_ar' }
  }

  if (!permitida) return { liberada: false, motivo: 'muitas_tentativas' }
  return { liberada: true, resultado: await escrever() }
}
