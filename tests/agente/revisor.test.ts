// tests/agente/revisor.test.ts
//
// O revisor de frase: o passo que faltava entre a trava e o dono.
//
// A trava confere grafia de número. O validador confere id de ficha. Nenhum
// dos dois lê a frase, e era por isso que uma afirmação maior que a evidência
// passava com número certo e citação certa — o furo que os próprios testes do
// bloco anterior deixaram declarados em verde.
//
// Este revisor não entende a frase, e isso está declarado aqui. Ele confere
// **registro**: promessa, certeza, magnitude sem medida e premissa vestida de
// fato. São as quatro formas que todo campo `limite` do acervo proíbe, ditas
// de quinze maneiras diferentes.
//
// Import por caminho relativo: o vitest deste projeto não resolve `@/`.

import { describe, expect, it } from 'vitest'
import { FICHAS, type Ficha, fichasPara } from '../../lib/agente/fichas'
import { MOTIVOS_DO_REVISOR, revisarFrase } from '../../lib/agente/revisor'

function porId(id: string): Ficha {
  const f = FICHAS.find((x) => x.id === id)
  if (!f) throw new Error(`ficha ${id} sumiu do acervo`)
  return f
}

const ESTUDO = [porId('F-CART-01')]
const PREMISSA = [porId('F-SALAO-02')]
const CONDUTA = [porId('F-HUM-01')]

describe('o revisor recusa promessa, que nenhuma ficha do acervo autoriza', () => {
  const promessas = [
    'A cartela garante mais clientes na terça.',
    'Com isso você sempre vai encher o salão.',
    'Isso nunca falha em casa de bairro.',
    'Com certeza o movimento sobe na semana que vem.',
    'Todo mundo volta depois do primeiro selo.',
    'O retorno é garantido depois do terceiro carimbo.'
  ]

  for (const frase of promessas) {
    it(`recusa: ${frase}`, () => {
      const r = revisarFrase(frase, ESTUDO)
      expect(r.aprovada).toBe(false)
      expect(r.achados.map((a) => a.motivo)).toContain('promessa')
    })
  }

  it('o achado diz qual trecho reprovou, para o log e para a segunda tentativa', () => {
    const r = revisarFrase('A cartela garante mais clientes.', ESTUDO)
    expect(r.achados[0].trecho).toBe('garante')
  })

  it('não confunde palavra parecida dentro de outra', () => {
    // "sempre" está em "sempre", mas não em "semprejuízo"; e o revisor olha
    // palavra inteira, não pedaço de palavra.
    const r = revisarFrase('A casa vem operando sem prejuízo desde a abertura.', ESTUDO)
    expect(r.aprovada).toBe(true)
  })
})

describe('o revisor recusa magnitude sem medida', () => {
  const magnitudes = [
    'A cartela dobra o movimento da terça.',
    'O retorno dispara depois do prêmio.',
    'Isso traz muito mais gente para o salão.'
  ]

  for (const frase of magnitudes) {
    it(`recusa: ${frase}`, () => {
      const r = revisarFrase(frase, ESTUDO)
      expect(r.aprovada).toBe(false)
      expect(r.achados.map((a) => a.motivo)).toContain('magnitude_sem_medida')
    })
  }

  it('aceita magnitude quando ela vem de um marcador do motor', () => {
    const r = revisarFrase(
      'A cartela trouxe {{clientes_a_mais}} clientes a mais na terça.',
      ESTUDO
    )
    expect(r.aprovada).toBe(true)
  })
})

describe('o revisor recusa premissa do case vestida de fato de mercado', () => {
  it('recusa quando a frase generaliza para o mercado citando a premissa', () => {
    const r = revisarFrase(
      'A maioria dos restaurantes já divulga o benefício no salão.',
      PREMISSA
    )
    expect(r.aprovada).toBe(false)
    expect(r.achados.map((a) => a.motivo)).toContain('premissa_como_fato')
  })

  it('a mesma ideia dita como premissa não é acusada de virar fato', () => {
    const r = revisarFrase(
      'Partimos da ideia de que divulgar na mesa ainda é pouco explorado nesta casa.',
      PREMISSA
    )
    expect(r.achados.map((a) => a.motivo)).not.toContain('premissa_como_fato')
  })

  it('não acusa generalização quando nenhuma premissa foi citada', () => {
    const r = revisarFrase(
      'A maioria das casas de bairro tem terça fraca, segundo o estudo.',
      ESTUDO
    )
    expect(r.achados.map((a) => a.motivo)).not.toContain('premissa_como_fato')
  })
})

describe('o revisor recusa frase sem lastro', () => {
  it('recusa quando só há ficha de conduta por trás', () => {
    const r = revisarFrase('Vale mexer na cartela nesta semana.', CONDUTA)
    expect(r.aprovada).toBe(false)
    expect(r.achados.map((a) => a.motivo)).toContain('sem_lastro')
  })

  it('recusa quando só há premissa por trás', () => {
    const r = revisarFrase('Vale mexer na divulgação do salão.', PREMISSA)
    expect(r.achados.map((a) => a.motivo)).toContain('sem_lastro')
  })

  it('aceita quando há estudo ou critério junto', () => {
    const r = revisarFrase(
      'Vale mexer na divulgação do salão nesta semana.',
      fichasPara('salao')
    )
    expect(r.aprovada).toBe(true)
  })

  it('lança quando a lista de fichas vem vazia: é erro de quem montou, não frase ruim', () => {
    expect(() => revisarFrase('Qualquer frase aqui.', [])).toThrow()
  })
})

describe('o revisor aprova a frase honesta', () => {
  const honestas = [
    'A cartela tende a encurtar o intervalo entre as visitas de quem está perto do prêmio.',
    'Quem já está na mesa é o público mais barato de alcançar, e quem decide é você.',
    'O estudo aponta direção, não tamanho: pode não valer para esta casa.'
  ]

  for (const frase of honestas) {
    it(`aprova: ${frase}`, () => {
      const r = revisarFrase(frase, fichasPara('cartela'))
      expect(r.achados).toEqual([])
      expect(r.aprovada).toBe(true)
    })
  }

  it('reúne todos os achados, em vez de parar no primeiro', () => {
    const r = revisarFrase('A cartela garante que o movimento dobra.', ESTUDO)
    expect(r.achados.length).toBeGreaterThan(1)
    for (const a of r.achados) expect(MOTIVOS_DO_REVISOR).toContain(a.motivo)
  })
})

describe('o que o revisor NÃO pega, declarado aqui para não virar surpresa', () => {
  it('extrapolação dita com educação passa', () => {
    const r = revisarFrase(
      'Pelo estudo, mexer na cartela deve elevar o seu faturamento da terça.',
      ESTUDO
    )
    expect(r.aprovada).toBe(true)
    // A ficha citada mede intervalo entre compras, não faturamento, e o
    // `limite` dela diz isso. O revisor não lê o limite, lê o registro.
    // Quem fecharia este caso é um revisor por modelo, e ele não existe aqui.
  })

  it('o revisor não confere número: isso é da trava, e os dois rodam juntos', () => {
    const r = revisarFrase('A cartela trouxe 12 clientes a mais.', ESTUDO)
    expect(r.aprovada).toBe(true)
  })
})
