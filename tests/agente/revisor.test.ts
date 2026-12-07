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
import { nomear } from '../../lib/motor/numeros'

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

describe('o revisor recusa promessa causal, dita sem as palavras da lista', () => {
  // Cada par é a frase e o trecho que o achado devolve ao escritor.
  const causais: [string, string][] = [
    ['Isso faz essas pessoas voltarem mais vezes e enche a sua casa.', 'faz essas pessoas voltarem'],
    ['A cartela faz as pessoas voltarem antes.', 'faz as pessoas voltarem'],
    ['O selo faz os clientes voltar na terça.', 'faz os clientes voltar'],
    ['Esse recado faz eles voltarem.', 'faz eles voltarem'],
    ['O prêmio vai fazer voltar quem sumiu.', 'fazer voltar'],
    ['A mensagem vai trazer de volta quem sumiu.', 'vai trazer'],
    ['Com a cartela, a terça vai encher.', 'vai encher'],
    ['O combo enche a casa na terça.', 'enche a casa'],
    ['O combo enche a sua casa na terça.', 'enche a sua casa'],
    ['O cupom lota a casa no almoço.', 'lota a casa']
  ]

  for (const [frase, trecho] of causais) {
    it(`recusa: ${frase}`, () => {
      const r = revisarFrase(frase, ESTUDO)
      expect(r.aprovada).toBe(false)
      expect(r.achados).toContainEqual({ motivo: 'promessa', trecho })
    })
  }

  it('o exemplo real reprova pelas duas construções, não só pela primeira', () => {
    const r = revisarFrase('Isso faz essas pessoas voltarem mais vezes e enche a sua casa.', ESTUDO)
    expect(r.achados.filter((a) => a.motivo === 'promessa').map((a) => a.trecho)).toEqual([
      'faz essas pessoas voltarem',
      'enche a sua casa'
    ])
  })

  const legitimas = [
    'Quem está perto do prêmio tende a voltar antes.',
    'Mande a eles pelo app do Comer Fora.',
    'A cartela faz parte do que a casa já oferece.',
    'Faz sentido começar pela terça.'
  ]

  for (const frase of legitimas) {
    it(`aprova: ${frase}`, () => {
      const r = revisarFrase(frase, fichasPara('cartela'))
      expect(r.achados).toEqual([])
    })
  }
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

  it('aceita magnitude quando ela vem de um marcador medido do motor', () => {
    const r = revisarFrase(
      'A cartela trouxe {{controle_visitas_a_mais}} visitas a mais na terça.',
      ESTUDO,
      { controle_visitas_a_mais: nomear('controle_visitas_a_mais', 12, 'pessoa', 0, 'visitas a mais') }
    )
    expect(r.aprovada).toBe(true)
  })
})

describe('o revisor barra verbo de ganho com número que não foi medido', () => {
  const estimado = { beneficio_pior_caso: nomear('beneficio_pior_caso', -120, 'BRL', 2, 'pior caso da semana') }
  const contado = { cartela_a_um_do_premio: nomear('cartela_a_um_do_premio', 12, 'contagem', 0, 'clientes a um selo') }

  it('estimativa com "trouxe" vira achado', () => {
    const r = revisarFrase('O cupom trouxe {{beneficio_pior_caso}} para a casa.', ESTUDO, estimado)
    expect(r.achados.map((a) => a.motivo)).toContain('ganho_sem_medida')
  })

  it('contagem da casa com "aumentou" vira achado: contar não é medir efeito', () => {
    const r = revisarFrase('A cartela aumentou para {{cartela_a_um_do_premio}} os clientes perto do prêmio.', ESTUDO, contado)
    expect(r.achados.map((a) => a.motivo)).toContain('ganho_sem_medida')
  })

  it('nome que ninguém classificou conta como premissa e também vira achado', () => {
    const r = revisarFrase('A cartela trouxe {{clientes_a_mais}} clientes a mais.', ESTUDO)
    expect(r.achados.map((a) => a.motivo)).toContain('ganho_sem_medida')
  })

  it('medida que atravessa o zero não sustenta ganho', () => {
    const numeros = {
      controle_visitas_a_mais: nomear('controle_visitas_a_mais', 3, 'pessoa', 0, 'visitas a mais'),
      controle_f_baixo: nomear('controle_f_baixo', -2, 'pp', 0, 'piso do intervalo'),
    }
    const r = revisarFrase('O benefício trouxe {{controle_visitas_a_mais}} visitas.', ESTUDO, numeros)
    expect(r.achados.map((a) => a.motivo)).toContain('ganho_sem_medida')
  })

  it('estimativa dita como possibilidade passa', () => {
    const r = revisarFrase('No pior caso, o cupom custa {{beneficio_pior_caso}} na semana.', ESTUDO, estimado)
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

// As duas famílias abaixo nasceram da medição de 07/12/2026
// (`docs/medicao-do-agente-de-escrita-2026-12-07.md`): dois dos oito textos
// produzidos contra a API de verdade saíram defeituosos e passaram pelas
// quatro travas com `achados nenhum`, porque as quatro conferem **verdade do
// número** e nenhuma confere a frase como frase.

describe('o revisor recusa frase que se contradiz sozinha', () => {
  // O caso de verdade, da casa `cantina-sem-perto-do-premio`: o marcador diz
  // 116 clientes com cartela, e a mesma frase diz que nenhum começou.
  const comCartela = {
    clientes_com_cartela: nomear('clientes_com_cartela', 116, 'pessoa', 0, 'clientes com cartela começada')
  }

  it('recusa negar o que o número da própria frase afirma', () => {
    const r = revisarFrase(
      'A casa já tem {{clientes_com_cartela}} clientes com cartela começada, mas nenhum cliente começou a cartela ainda nos horários com pouco movimento.',
      ESTUDO,
      comCartela
    )
    expect(r.aprovada).toBe(false)
    expect(r.achados.map((a) => a.motivo)).toContain('contradicao_na_frase')
  })

  it('aprova negar coisa diferente da que o número conta', () => {
    // "nenhum horário com pouco movimento" não contradiz "116 clientes com
    // cartela": são duas coisas, e a frase está certa.
    const r = revisarFrase(
      'A casa já tem {{clientes_com_cartela}} clientes com cartela começada, e nenhum horário com pouco movimento nesta semana.',
      ESTUDO,
      comCartela
    )
    expect(r.aprovada).toBe(true)
  })

  it('aprova negar o que o número da frase conta como zero', () => {
    // A casa do café: ninguém começou a cartela, e o número diz zero. A frase
    // está certa, e barrá-la seria o falso positivo que mata a trava.
    const r = revisarFrase(
      'Nenhum cliente começou a cartela ainda, e {{clientes_com_cartela}} clientes estão na casa.',
      ESTUDO,
      { clientes_com_cartela: nomear('clientes_com_cartela', 0, 'pessoa', 0, 'clientes com cartela começada') }
    )
    expect(r.aprovada).toBe(true)
  })
})

describe('o revisor recusa sujeito no plural com verbo no singular', () => {
  // O caso de verdade, da casa `pizzaria`.
  it('recusa: Muitos clientes ainda não conheça o benefício', () => {
    const r = revisarFrase('Muitos clientes ainda não conheça o benefício.', ESTUDO)
    expect(r.aprovada).toBe(false)
    expect(r.achados.map((a) => a.motivo)).toContain('concordancia')
  })

  it('aprova a mesma frase com o sujeito no singular, que foi a que o prompt deu de exemplo', () => {
    const r = revisarFrase('Quem está na mesa talvez ainda não conheça o benefício.', ESTUDO)
    expect(r.aprovada).toBe(true)
  })

  it('aprova plural com verbo no plural, inclusive o que só o acento distingue', () => {
    for (const frase of [
      'Os clientes ainda não conhecem o benefício.',
      'Muitos clientes ainda não têm cartela.',
      '3 horários da semana ficam abaixo do movimento normal.'
    ]) {
      expect(revisarFrase(frase, ESTUDO).aprovada).toBe(true)
    }
  })

  it('não reprova a frase do texto reserva, que precisa passar sempre', () => {
    // 'a cartela de N selos começa do zero' é de lib/agente/reserva.ts e está
    // certa: quem rege 'começa' é 'a cartela'. Uma versão anterior desta
    // regra a reprovou, e o que mostrou isso foi scripts/medir-escritor.ts
    // contra a API, não teste.
    const r = revisarFrase('Hoje a cartela de {{cartela_total_selos}} selos começa do zero.', ESTUDO)
    expect(r.achados.map((a) => a.motivo)).not.toContain('concordancia')
  })

  it('não confunde plural dentro de preposição com sujeito', () => {
    // Esta frase está gravada na base e está certa: quem rege 'pode' é 'um
    // cupom', não 'horários'. A primeira versão desta regra a reprovou, e foi
    // 'evals/saidas/falso-positivo.ts' contra as 27 frases do produto que
    // mostrou isso.
    const r = revisarFrase(
      'Um cupom nesses horários pode trazer gente para mesa que estaria vazia.',
      ESTUDO
    )
    expect(r.achados.map((a) => a.motivo)).not.toContain('concordancia')
  })

  it('não confunde plural que é objeto da frase com sujeito', () => {
    for (const frase of [
      'Peça ao garçom para lembrar os clientes na hora da conta.',
      'Mande uma mensagem para os clientes já cadastrados no app.',
      'O cliente já começa a cartela com selos de presente.'
    ]) {
      expect(revisarFrase(frase, ESTUDO).aprovada).toBe(true)
    }
  })
})
