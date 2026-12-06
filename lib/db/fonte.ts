// lib/db/fonte.ts — a única parte da leitura que conhece o Next
//
// `connection()` tira o componente do prerender: o dado da casa muda a cada
// semana e não pode congelar no build. A montagem fica em `telas.ts`, pura e
// testada no PGlite; aqui só se escolhe de onde o dado vem.
//
// Sem DATABASE_URL (máquina sem a Neon ligada), a tela cai na fixture e avisa
// no log. Com DATABASE_URL, erro de consulta sobe: tela quebrada à vista é
// melhor que fixture fingindo ser o banco.

import { connection } from 'next/server'
import { cookies } from 'next/headers'
import { clienteNeon } from './cliente'
import { casaPorSlug, type CasaLida, type ExecutorLeitura } from './leitura'
import { COOKIE_MINHA_CASA, PREFIXO_DA_CASA_CRIADA, ehCasaCriada } from '../../logica/casa-criada'
import {
  casasParaEntrada,
  cartelaParaTela,
  horariosParaTela,
  inicioDoEditor,
  resultadosParaTela,
  semanaParaTela,
  tempoDeCasa,
  type InicioDoEditor,
} from './telas'
import type { CasaDeExemplo } from '@/contratos/semana'
import { CASAS_DE_EXEMPLO, casaPorId, entradaDaFixture, type CasaNaEntrada } from '@/mocks/casas'
import { CARTELA_POR_CASA, type CartelaDaCasa } from '@/mocks/cartelas'
import { HORARIOS_POR_CASA, type HorariosDaCasa } from '@/mocks/horarios'
import { ACOES_POR_CASA, type AcaoMedida } from '@/mocks/resultados'

let avisado = false

function semBanco(): boolean {
  if (process.env.DATABASE_URL) return false
  if (!avisado) {
    console.warn('[casa-cheia] DATABASE_URL ausente: as telas mostram a fixture, não o banco.')
    avisado = true
  }
  return true
}

/**
 * A lista de casas da entrada. Quais casas existem, o nome e o tempo de casa
 * vêm do banco; o resumo de cada uma é texto do case e continua na fixture.
 * A ordem é a da fixture (do arranque ao resultado medido), e casa que a
 * fixture não conhece entra no fim, sem resumo.
 */
export async function casasDaEntrada(): Promise<CasaNaEntrada[]> {
  await connection()
  if (semBanco()) return entradaDaFixture()
  const listadas = await casasParaEntrada(clienteNeon())
  const posicao = (slug: string) => {
    const i = CASAS_DE_EXEMPLO.findIndex((c) => c.id === slug)
    return i === -1 ? CASAS_DE_EXEMPLO.length : i
  }
  // As casas que a banca cria na entrada não são exemplo: cada pessoa abre a
  // sua pelo próprio cadastro, e a lista não mostra a casa dos outros.
  return listadas
    .filter((c) => !c.slug.startsWith(PREFIXO_DA_CASA_CRIADA))
    .sort((a, b) => posicao(a.slug) - posicao(b.slug))
    .map((c) => {
      const texto = CASAS_DE_EXEMPLO.find((x) => x.id === c.slug)
      const estado = c.semanasDeUso > 0 ? tempoDeCasa(c.semanasDeUso) : null
      return {
        id: c.slug,
        nome: c.nome,
        estado,
        estadoTexto: texto?.estado ?? estado?.rotulo ?? '',
        resumo: texto?.resumo ?? '',
      }
    })
}

/** O slug da casa criada por este navegador, lido do cookie. */
async function slugDoCookie(): Promise<string | null> {
  return (await cookies()).get(COOKIE_MINHA_CASA)?.value ?? null
}

/** A casa que este navegador criou, para o cartão "Sua casa" da entrada. */
export async function minhaCasaNaEntrada(): Promise<{ id: string; nome: string } | null> {
  await connection()
  if (semBanco()) return null
  const slug = await slugDoCookie()
  if (!slug || !ehCasaCriada(slug)) return null
  const casa = await casaPorSlug(clienteNeon(), slug)
  return casa ? { id: slug, nome: casa.nome } : null
}

async function casaNoBanco(slug: string): Promise<{ db: ExecutorLeitura; casa: CasaLida } | 'sem-banco' | null> {
  await connection()
  if (semBanco()) return 'sem-banco'
  // A casa criada na entrada só abre no navegador que a criou. Para quem tem
  // o link e não o cookie, ela não existe, como uma casa que nunca foi criada.
  if (ehCasaCriada(slug) && (await slugDoCookie()) !== slug) return null
  const db = clienteNeon()
  const casa = await casaPorSlug(db, slug)
  return casa ? { db, casa } : null
}

export async function cartelaDaCasa(slug: string): Promise<CartelaDaCasa | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') return CARTELA_POR_CASA[slug] ?? null
  return r ? cartelaParaTela(r.db, r.casa) : null
}

export async function horariosDaCasa(slug: string): Promise<HorariosDaCasa | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') return HORARIOS_POR_CASA[slug] ?? null
  return r ? horariosParaTela(r.db, r.casa) : null
}

export async function resultadosDaCasa(slug: string): Promise<AcaoMedida[] | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') return ACOES_POR_CASA[slug] ?? null
  return r ? resultadosParaTela(r.db, r.casa) : null
}

/** "Cantina do Bairro" vira "CB": o selo do cupom, para casa que a fixture não conhece. */
function iniciaisDe(nome: string): string {
  return nome
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

/**
 * A semana da casa: ações, diagnóstico e números vêm do banco. O texto de
 * apresentação (iniciais, resumo, rótulo da semana) é do case e continua na
 * fixture; casa que a fixture não conhece recebe o mínimo derivado do nome.
 */
export async function semanaDaCasa(slug: string): Promise<CasaDeExemplo | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') return casaPorId(slug) ?? null
  if (!r) return null
  return montarCasa(slug, r.casa, await semanaParaTela(r.db, r.casa))
}

function montarCasa(slug: string, casa: CasaLida, semana: Awaited<ReturnType<typeof semanaParaTela>>): CasaDeExemplo {
  const texto = casaPorId(slug)
  return {
    id: slug,
    nome: casa.nome,
    iniciais: texto?.iniciais ?? iniciaisDe(casa.nome),
    estado: texto?.estado ?? '',
    resumo: texto?.resumo ?? '',
    semanaRotulo: texto?.semanaRotulo ?? 'esta semana',
    ...semana,
  }
}

/**
 * A casa do editor de benefício: a semana (para o cabeçalho e o cupom de
 * prévia) e o ticket e a margem que a casa já informou. Sem banco, o editor
 * abre com os próprios valores, como sempre abriu.
 */
export async function beneficioDaCasa(
  slug: string
): Promise<{ casa: CasaDeExemplo; inicio: InicioDoEditor | null } | null> {
  const r = await casaNoBanco(slug)
  if (r === 'sem-banco') {
    const casa = casaPorId(slug)
    return casa ? { casa, inicio: null } : null
  }
  if (!r) return null
  return {
    casa: montarCasa(slug, r.casa, await semanaParaTela(r.db, r.casa)),
    inicio: inicioDoEditor(r.casa),
  }
}
