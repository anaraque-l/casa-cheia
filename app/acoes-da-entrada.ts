'use server'

// app/acoes-da-entrada.ts — as Server Actions do cadastro na tela de entrada
//
// A pessoa digita o nome do restaurante, o ticket médio e a margem, e aceita a
// leitura. A casa é criada no banco, marcada como sintética, com a primeira
// semana pronta. A regra e a validação moram em `lib/db/cadastro.ts`, e valem
// de novo aqui porque toda Server Action é alcançável por POST direto.
//
// A casa fica ligada a este navegador por um cookie só do servidor: as telas
// dela só abrem com ele, e "Apagar meus dados" remove a casa e o cookie.
//
// O que a pessoa digitou errado volta como mensagem para a tela. Falha do
// banco não é engolida: sobe como erro, e a tela diz que não deu.
//
// Criar a casa passa pelo limite de uso do link (`comLimiteDoLink`). Os dados
// são conferidos antes, para que um nome errado não gaste uma tentativa. O
// mesmo limite segura as chamadas ao modelo: a primeira semana da casa nova é
// escrita por ele, com tempo limite curto, e cai no reserva se ele falhar.

import { cookies } from 'next/headers'
import { refresh } from 'next/cache'
import { clienteNeon } from '@/lib/db/cliente'
import { apagarCasaCriada, apagarCasasVencidas, cadastrarCasa, conferirCadastro, ErroDeCadastro } from '@/lib/db/cadastro'
import { SEMANA_DAS_TELAS } from '@/lib/db/telas'
import { COOKIE_MINHA_CASA, VALIDADE_DO_COOKIE_EM_SEGUNDOS } from '@/logica/casa-criada'
import { comLimiteDoLink } from '@/lib/privacidade/limite-do-link'
import type { MotivoDaBarreira } from '@/lib/privacidade/frase-da-barreira'
import {
  chaveQueOModeloPede,
  clienteDoModelo,
  TEMPO_LIMITE_NO_LINK_MS,
  TENTATIVAS_NO_LINK,
  type ClienteLlm,
} from '@/lib/agente/cliente'
import { modeloDoAgente } from '@/lib/agente/config'

/**
 * O cliente do modelo para a casa nova, ou `null` quando falta o modelo ou a
 * chave dele: aí a casa nasce com o reserva, como antes. A chave fica só no
 * servidor e nunca leva `NEXT_PUBLIC_`.
 */
function clienteDoLink(): ClienteLlm | null {
  const modelo = (() => {
    try {
      return modeloDoAgente()
    } catch (erro) {
      // `modeloDoAgente` lanca quando MODELO_AGENTE existe mas esta malformada.
      // Desde `instrumentation.ts` o servidor nao sobe nesse estado, entao
      // chegar aqui e defeito, nao configuracao: o aviso nomeia o motivo em vez
      // de o `catch` engolir e a casa nascer no reserva sem explicacao.
      console.warn(
        `[casa-nova] MODELO_AGENTE malformada, a casa nasce com o reserva: ${
          erro instanceof Error ? erro.message : 'erro'
        }`,
      )
      return null
    }
  })()

  if (!modelo) {
    console.warn('[casa-nova] sem MODELO_AGENTE: a casa nasce com o reserva')
    return null
  }
  const chave = chaveQueOModeloPede(modelo)
  if (!process.env[chave]) {
    // So o nome da variavel. O valor dela nunca vai para log nenhum.
    console.warn(`[casa-nova] sem ${chave}: a casa nasce com o reserva`)
    return null
  }
  return clienteDoModelo(modelo, process.env, {
    tempoLimiteMs: TEMPO_LIMITE_NO_LINK_MS,
    ...TENTATIVAS_NO_LINK,
  })
}

export type RespostaDoCadastro =
  | { criou: true; slug: string }
  | { criou: false; motivo: 'sem_banco' }
  | { criou: false; motivo: 'invalido'; mensagem: string }
  | { criou: false; motivo: MotivoDaBarreira }

export async function cadastrarNoBanco(
  ticket: number,
  margemPct: number,
  aceite: boolean
): Promise<RespostaDoCadastro> {
  if (!process.env.DATABASE_URL) return { criou: false, motivo: 'sem_banco' }
  if (aceite !== true) {
    return { criou: false, motivo: 'invalido', mensagem: 'Marque a permissão para continuar.' }
  }
  try {
    const dados = conferirCadastro({ ticket: Number(ticket), margemPct: Number(margemPct) })
    const db = clienteNeon()
    const loja = await cookies()
    const p = await comLimiteDoLink('cadastro', async () => {
      // Uma casa por navegador: quem cria de novo troca a anterior, e a
      // anterior não fica esquecida no banco.
      const anterior = loja.get(COOKIE_MINHA_CASA)?.value
      if (anterior) await apagarCasaCriada(db, anterior)
      // O prazo da casa criada (7 dias): quem não clicou em apagar não deixa a
      // casa no banco para sempre.
      await apagarCasasVencidas(db)
      const hoje = new Date().toISOString().slice(0, 10)
      return cadastrarCasa(db, dados, SEMANA_DAS_TELAS, hoje, clienteDoLink())
    })
    if (!p.liberada) return { criou: false, motivo: p.motivo }
    const slug = p.resultado
    loja.set(COOKIE_MINHA_CASA, slug, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: VALIDADE_DO_COOKIE_EM_SEGUNDOS,
    })
    return { criou: true, slug }
  } catch (e) {
    if (e instanceof ErroDeCadastro) return { criou: false, motivo: 'invalido', mensagem: e.message }
    throw e
  }
}

/** "Apagar meus dados": a casa deste navegador sai do banco, com tudo o que é dela. */
export async function apagarMinhaCasa(): Promise<{ apagou: boolean }> {
  const loja = await cookies()
  const slug = loja.get(COOKIE_MINHA_CASA)?.value
  loja.delete(COOKIE_MINHA_CASA)
  const apagou = slug && process.env.DATABASE_URL ? await apagarCasaCriada(clienteNeon(), slug) : false
  refresh()
  return { apagou }
}
