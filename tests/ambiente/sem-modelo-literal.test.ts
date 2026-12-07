import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

// Bloco 0 da spec-implementacao-casa-cheia.md, §6.
// Prova: o invariante 7 da §4.5. Trocar o modelo e trocar variavel de ambiente,
// sem recompilar. Nenhum identificador de modelo escrito no codigo.
// Nao prova: nada alem do texto. E uma varredura; um identificador montado por
// concatenacao passaria por ela. Esse limite esta na tabela do bloco 0 em
// docs/historico/proposta-anterior/testes-automatizados-casa-cheia.md e vai para o slide junto com os outros.

const RAIZ = fileURLToPath(new URL('../..', import.meta.url))

const PASTAS_VARRIDAS = ['app', 'lib', 'scripts', 'evals', 'tests'] as const
const EXTENSOES = ['.ts', '.tsx', '.mts', '.js', '.mjs', '.jsx'] as const

/** O unico arquivo onde o identificador de modelo pode aparecer. §4.5, invariante 7. */
const UNICA_EXCECAO = join('lib', 'agente', 'config.ts')

// O padrao e montado em pedacos de proposito: assim este proprio arquivo de
// teste nao casa com ele, e nao precisa ser excluido da varredura que faz.
const FAMILIAS = ['opus', 'sonnet', 'haiku', 'fable', 'instant']
function padraoDeModelo(): RegExp {
  return new RegExp(`claude[-_.][a-z0-9._-]*(?:${FAMILIAS.join('|')})[a-z0-9._-]*`, 'gi')
}

function arquivosDeCodigo(): string[] {
  const achados: string[] = []
  const percorrer = (pasta: string) => {
    for (const nome of readdirSync(pasta)) {
      if (nome === 'node_modules' || nome === '.next' || nome === '.git') continue
      const caminho = join(pasta, nome)
      if (statSync(caminho).isDirectory()) percorrer(caminho)
      else if (EXTENSOES.some((e) => nome.endsWith(e))) achados.push(caminho)
    }
  }
  for (const pasta of PASTAS_VARRIDAS) {
    const caminho = join(RAIZ, pasta)
    try {
      if (statSync(caminho).isDirectory()) percorrer(caminho)
    } catch {
      // Pasta do esqueleto que ainda nao existe neste bloco. Segue.
    }
  }
  return achados
}

describe('nenhum identificador de modelo escrito no codigo fora de lib/agente/config.ts', () => {
  it('a varredura encontra arquivos para varrer', () => {
    // Sem isto, um caminho errado deixaria o teste verde sem ter lido nada.
    expect(arquivosDeCodigo().length).toBeGreaterThan(0)
  })

  it('a varredura reconhece um identificador de modelo, para nao passar a toa', () => {
    const plantado = ['claude', 'haiku', '5', '5'].join('-')
    expect(`const m = '${plantado}'`.match(padraoDeModelo())).toEqual([plantado])
    expect(`const m = ${'MODELO_AGENTE'}`.match(padraoDeModelo())).toBeNull()
  })

  it('nao ha identificador de modelo em nenhum arquivo varrido', () => {
    const ofensores: string[] = []
    for (const caminho of arquivosDeCodigo()) {
      const relativo = relative(RAIZ, caminho)
      if (relativo === UNICA_EXCECAO || relativo === UNICA_EXCECAO.split(sep).join('/')) continue
      const achados = readFileSync(caminho, 'utf8').match(padraoDeModelo())
      if (achados) ofensores.push(`${relativo.split(sep).join('/')}: ${achados.join(', ')}`)
    }
    expect(ofensores).toEqual([])
  })
})
