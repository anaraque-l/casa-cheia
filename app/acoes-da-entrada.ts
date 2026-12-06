'use server'

// app/acoes-da-entrada.ts — a Server Action do cadastro na tela de entrada
//
// A pessoa digita o nome do restaurante, o ticket médio e a margem; a casa é
// criada no banco, marcada como sintética, com a primeira semana pronta. A
// regra e a validação moram em `lib/db/cadastro.ts`, e valem de novo aqui
// porque toda Server Action é alcançável por POST direto, não só pela tela.
//
// O que a pessoa digitou errado volta como mensagem para a tela. Falha do
// banco não é engolida: sobe como erro, e a tela diz que não deu.

import { clienteNeon } from '@/lib/db/cliente'
import { cadastrarCasa, ErroDeCadastro } from '@/lib/db/cadastro'
import { SEMANA_DAS_TELAS } from '@/lib/db/telas'

export type RespostaDoCadastro =
  | { criou: true; slug: string }
  | { criou: false; motivo: 'sem_banco' }
  | { criou: false; motivo: 'invalido'; mensagem: string }

export async function cadastrarNoBanco(
  nome: string,
  ticket: number,
  margemPct: number
): Promise<RespostaDoCadastro> {
  if (!process.env.DATABASE_URL) return { criou: false, motivo: 'sem_banco' }
  try {
    const hoje = new Date().toISOString().slice(0, 10)
    const slug = await cadastrarCasa(
      clienteNeon(),
      { nome: String(nome), ticket: Number(ticket), margemPct: Number(margemPct) },
      SEMANA_DAS_TELAS,
      hoje
    )
    return { criou: true, slug }
  } catch (e) {
    if (e instanceof ErroDeCadastro) return { criou: false, motivo: 'invalido', mensagem: e.message }
    throw e
  }
}
