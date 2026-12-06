// tests/agente/procedencia.test.ts
//
// A procedência da ficha, e o alarme de validade.
//
// O acervo tinha quinze fichas de um tipo só, e isso escondia uma diferença
// que importa: estudo publicado não apodrece, regra de plataforma apodrece, e
// premissa de briefing nunca foi evidência. O campo `tipo` põe essa diferença
// no tipo, onde o compilador e o teste alcançam, em vez de deixá-la na prosa
// do `limite`, onde só o leitor alcança.
//
// O alarme de validade existe porque uma data que ninguém confere é a mesma
// coisa que nenhuma data.
//
// Import por caminho relativo: o vitest deste projeto não resolve `@/`.

import { describe, expect, it } from 'vitest'
import {
  CAMINHOS_DE_MEDICAO,
  FICHAS,
  type Ficha,
  TIPOS_DE_FICHA,
  contarPorMedicao,
  fichasPara,
  fichasVencidas,
  validarCitacoes,
} from '../../lib/agente/fichas'
import { NOMES_DE_NUMERO } from '../../lib/motor/tipos'

const PRAZO_DA_EQUIPE = '2026-12-05'

function porId(id: string): Ficha {
  const f = FICHAS.find((x) => x.id === id)
  if (!f) throw new Error(`ficha ${id} sumiu do acervo`)
  return f
}

describe('toda ficha declara de onde vem', () => {
  it('o tipo é um dos quatro, e nenhuma ficha fica sem', () => {
    for (const f of FICHAS) {
      expect(TIPOS_DE_FICHA).toContain(f.tipo)
    }
  })

  it('o acervo tem os quatro tipos representados', () => {
    const tipos = new Set(FICHAS.map((f) => f.tipo))
    expect([...tipos].sort()).toEqual([...TIPOS_DE_FICHA].sort())
  })

  it('estudo é só o que foi publicado por fora, com referência completa', () => {
    for (const f of FICHAS.filter((x) => x.tipo === 'estudo')) {
      expect(f.fonte).toMatch(/\(\d{4}\)|CHI 2019|PAIR|NIST/)
      expect(f.fonte).not.toMatch(/Decisão de produto|Briefing/)
    }
  })

  it('critério é decisão desta equipe, e diz isso na fonte', () => {
    for (const f of FICHAS.filter((x) => x.tipo === 'criterio')) {
      expect(f.fonte).toMatch(/Decisão de produto desta equipe/)
    }
  })

  it('regra é regra de plataforma, e não afirma efeito', () => {
    const regras = FICHAS.filter((x) => x.tipo === 'regra')
    expect(regras.length).toBeGreaterThan(0)
    for (const f of regras) {
      expect(f.fonte).toMatch(/blog de parceiros/)
      expect(f.numero).toBeNull()
    }
  })

  it('a premissa do briefing é a única do tipo premissa, e não traz número', () => {
    const premissas = FICHAS.filter((x) => x.tipo === 'premissa')
    expect(premissas).toHaveLength(1)
    expect(premissas[0].id).toBe('F-SALAO-02')
    expect(premissas[0].numero).toBeNull()
    expect(premissas[0].limite).toMatch(/premissa/i)
  })

  it('as três de conduta são estudo e transversais ao mesmo tempo', () => {
    for (const id of ['F-HUM-01', 'F-HUM-02', 'F-HUM-03']) {
      const f = porId(id)
      expect(f.tipo).toBe('estudo')
      expect(f.transversal).toBe(true)
    }
  })

  it('as quatro do Comer Fora são regra, e nenhuma é estudo', () => {
    for (const id of ['F-IFOOD-01', 'F-IFOOD-02', 'F-IFOOD-03', 'F-IFOOD-04']) {
      expect(porId(id).tipo).toBe('regra')
    }
  })

  it('fichasPara continua devolvendo o tipo, para o cartão poder mostrar', () => {
    for (const f of fichasPara('cartela')) {
      expect(TIPOS_DE_FICHA).toContain(f.tipo)
    }
  })
})

describe('premissa de briefing não sustenta afirmação sozinha', () => {
  it('recusa quando a única ficha citada da frente é a premissa', () => {
    const enviadas = fichasPara('salao')
    const v = validarCitacoes(
      { frentes: ['salao'], fichasCitadas: ['F-SALAO-02'] },
      enviadas
    )
    expect(v.valida).toBe(false)
    expect(v.motivos.join(' ')).toMatch(/salao/)
  })

  it('aceita a premissa quando vem acompanhada de ficha que sustenta', () => {
    const enviadas = fichasPara('salao')
    const v = validarCitacoes(
      { frentes: ['salao'], fichasCitadas: ['F-SALAO-01', 'F-SALAO-02'] },
      enviadas
    )
    expect(v.valida).toBe(true)
  })

  it('toda frente continua tendo ao menos uma ficha que a sustenta', () => {
    for (const frente of ['cartela', 'horario_vazio', 'salao', 'retorno'] as const) {
      const enviadas = fichasPara(frente)
      const sustentam = enviadas.filter(
        (f) => !f.transversal && f.tipo !== 'premissa' && f.frente.includes(frente)
      )
      expect(sustentam.length).toBeGreaterThan(0)
    }
  })
})

// ---------------------------------------------------------------------------
// A escada de evidência da §7.3, aplicada à ficha
// ---------------------------------------------------------------------------
//
// A pergunta que este bloco responde é "não seria melhor ser alimentado por
// avaliação e dado, em vez de ficha?". A resposta não é sim nem não: é que
// ficha e medida respondem a perguntas diferentes. A ficha responde "por que
// isto deveria funcionar", antes de existir dado. A medida responde "funcionou
// aqui", depois. A §7.3 já ordenava as duas — medido, estimado, ponto de
// partida — e a ficha é o degrau de baixo.
//
// Então cada ficha declara o seu caminho de medição, e o teste conta. A conta
// é a medição que foi pedida, e ela fica versionada: quando o motor passar a
// medir algo que hoje é ficha, este teste falha e a conta é refeita.

describe('cada ficha declara se o dado pode substituí-la', () => {
  it('o caminho de medição é um dos três, e nenhuma ficha fica sem', () => {
    for (const f of FICHAS) expect(CAMINHOS_DE_MEDICAO).toContain(f.medicao)
  })

  it('só quem já medimos aponta um número do motor, e o nome existe no dicionário', () => {
    for (const f of FICHAS) {
      if (f.medicao === 'ja_medimos') {
        expect(f.medidaQueSubstitui).not.toBeNull()
        expect(NOMES_DE_NUMERO).toContain(f.medidaQueSubstitui)
      } else {
        expect(f.medidaQueSubstitui).toBeNull()
      }
    }
  })

  it('A MEDIÇÃO: o acervo de 15 fichas se divide em 2 medidas, 5 mediríveis e 8 que nunca são dado', () => {
    expect(FICHAS).toHaveLength(15)
    expect(contarPorMedicao(FICHAS)).toEqual({
      ja_medimos: 2,
      com_mais_dado: 5,
      nunca_e_dado: 8,
    })
  })

  it('regra de plataforma e conduta nunca viram dado, porque não são afirmação sobre esta casa', () => {
    for (const f of FICHAS) {
      if (f.tipo === 'regra' || f.transversal) {
        expect(f.medicao).toBe('nunca_e_dado')
      }
    }
  })

  it('a premissa do briefing não é mensurável por nós: exigiria dado da frota inteira', () => {
    expect(porId('F-SALAO-02').medicao).toBe('nunca_e_dado')
  })
})

describe('o alarme de validade: data que ninguém confere é a mesma coisa que nenhuma data', () => {
  it('cada ficha tem a sua data, e elas não são todas iguais', () => {
    const datas = new Set(FICHAS.map((f) => f.revisarEm))
    expect(datas.size).toBeGreaterThan(1)
  })

  it('regra de plataforma vence antes de estudo publicado', () => {
    const regra = Math.min(
      ...FICHAS.filter((f) => f.tipo === 'regra').map((f) => Date.parse(f.revisarEm))
    )
    const estudo = Math.min(
      ...FICHAS.filter((f) => f.tipo === 'estudo').map((f) => Date.parse(f.revisarEm))
    )
    expect(regra).toBeLessThan(estudo)
  })

  it('fichasVencidas recebe a data de fora: nada neste módulo lê o relógio', () => {
    expect(fichasVencidas(FICHAS, '2099-01-01').map((f) => f.id)).toEqual(
      FICHAS.map((f) => f.id)
    )
    expect(fichasVencidas(FICHAS, '1999-01-01')).toEqual([])
  })

  it('a ficha vence no dia seguinte à data, não no dia dela', () => {
    const uma = porId('F-IFOOD-01')
    expect(fichasVencidas([uma], uma.revisarEm)).toEqual([])
    const dia = new Date(Date.parse(uma.revisarEm) + 86_400_000)
      .toISOString()
      .slice(0, 10)
    expect(fichasVencidas([uma], dia)).toHaveLength(1)
  })

  it('recusa data fora do formato AAAA-MM-DD, porque comparar string torta é pior que falhar', () => {
    expect(() => fichasVencidas(FICHAS, '05/12/2026')).toThrow()
  })

  // A validade é comportamento, não suíte vermelha. A versão anterior disto
  // chamava `fichasVencidas` com a data de verdade e quebrava o build no dia
  // em que uma fonte vencesse — build que quebra sozinho por causa do
  // calendário treina a equipe a ignorar vermelho. Quem avisa agora é
  // `scripts/conferir-validade.ts`, fora do `npm test`.
  it('ficha vencida não vai para o prompt', () => {
    const regra = porId('F-IFOOD-03')
    const depois = new Date(Date.parse(regra.revisarEm) + 86_400_000)
      .toISOString()
      .slice(0, 10)

    const antes = fichasPara('horario_vazio', PRAZO_DA_EQUIPE).map((f) => f.id)
    const agora = fichasPara('horario_vazio', depois).map((f) => f.id)

    expect(antes).toContain('F-IFOOD-03')
    expect(agora).not.toContain('F-IFOOD-03')
  })

  it('sem data, fichasPara devolve o acervo inteiro da frente, como antes', () => {
    expect(fichasPara('salao').map((f) => f.id)).toEqual(
      fichasPara('salao', PRAZO_DA_EQUIPE).map((f) => f.id)
    )
  })

  it('estudo publicado sobrevive à data em que a regra de plataforma vence', () => {
    const regra = porId('F-IFOOD-01')
    const depois = new Date(Date.parse(regra.revisarEm) + 86_400_000)
      .toISOString()
      .slice(0, 10)
    const sobrou = fichasPara('cartela', depois)
    expect(sobrou.some((f) => f.tipo === 'estudo')).toBe(true)
    expect(sobrou.some((f) => f.id === 'F-IFOOD-01')).toBe(false)
  })
})
