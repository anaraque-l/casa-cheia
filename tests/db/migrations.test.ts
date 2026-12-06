// tests/db/migrations.test.ts — o diário do drizzle-kit entra no repositório
//
// A §12.7 da auditoria declarava: `drizzle/meta` estava no `.gitignore`, então o
// drizzle-kit não tinha diário, e **toda** geração reescrevia um `0000_*.sql`
// inteiro em vez de somar uma migration nova. Isso é aceitável antes do
// primeiro deploy e deixa de ser no dia seguinte a ele: sem diário, quem já tem
// banco no ar não tem caminho de atualização.
//
// Estes testes seguram o diário no repositório. Se alguém voltar a ignorá-lo,
// ou gerar SQL sem a entrada correspondente, a suíte fecha.

import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const PASTA = join(process.cwd(), 'drizzle')
const META = join(PASTA, 'meta')

type Entrada = { idx: number; tag: string; breakpoints: boolean }
type Diario = { version: string; dialect: string; entries: Entrada[] }

function diario(): Diario {
  return JSON.parse(readFileSync(join(META, '_journal.json'), 'utf8')) as Diario
}

function arquivosSql(): string[] {
  return readdirSync(PASTA)
    .filter((f) => f.endsWith('.sql'))
    .sort()
}

describe('o diário das migrations está versionado', () => {
  it('a pasta meta existe no repositório', () => {
    expect(existsSync(META)).toBe(true)
    expect(existsSync(join(META, '_journal.json'))).toBe(true)
  })

  it('o .gitignore não ignora mais o diário', () => {
    const ignore = readFileSync(join(process.cwd(), '.gitignore'), 'utf8')
    const linhas = ignore.split('\n').map((l) => l.trim())
    expect(linhas).not.toContain('/drizzle/meta')
    expect(linhas).not.toContain('drizzle/meta')
  })

  it('o diário é de postgres, na versão que o drizzle-kit instalado escreve', () => {
    const d = diario()
    expect(d.dialect).toBe('postgresql')
    expect(d.entries.length).toBeGreaterThan(0)
  })
})

describe('diário e SQL contam a mesma história', () => {
  it('toda entrada do diário tem o seu arquivo .sql', () => {
    for (const e of diario().entries) {
      expect(arquivosSql(), `entrada ${e.tag} sem arquivo`).toContain(`${e.tag}.sql`)
    }
  })

  it('todo arquivo .sql tem a sua entrada no diário', () => {
    const tags = diario().entries.map((e) => e.tag)
    for (const arquivo of arquivosSql()) {
      expect(tags, `arquivo ${arquivo} fora do diário`).toContain(arquivo.replace(/\.sql$/, ''))
    }
  })

  it('os índices são 0, 1, 2… sem buraco e sem repetição', () => {
    const idx = diario().entries.map((e) => e.idx)
    expect(idx).toEqual(idx.map((_, i) => i))
  })

  it('toda entrada tem o seu retrato, que é o que permite a próxima migration ser incremental', () => {
    for (const e of diario().entries) {
      const retrato = join(META, `${String(e.idx).padStart(4, '0')}_snapshot.json`)
      expect(existsSync(retrato), `entrada ${e.tag} sem retrato`).toBe(true)
    }
  })

  it('as migrations usam o marcador de quebra que o seed espera', () => {
    for (const arquivo of arquivosSql()) {
      const conteudo = readFileSync(join(PASTA, arquivo), 'utf8')
      expect(conteudo).toContain('--> statement-breakpoint')
    }
  })
})
