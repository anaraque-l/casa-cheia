/**
 * F5 — o texto livre do dono, e o filtro de padrões da barreira 3 (§8.2).
 *
 * **A decisão que fechava F5: o texto livre do dono não ganha coluna.** Nenhuma
 * tabela o guarda. Ele passa por este filtro a caminho do prompt, e o que é
 * recusado não chega nem ao modelo nem ao banco. Guardar o texto criaria o
 * único lugar do sistema onde dado pessoal poderia entrar por digitação, e
 * nenhuma tela precisa relê-lo depois.
 *
 * **O limite deste filtro, declarado:** ele pega padrão **com forma** — CPF,
 * CNPJ, e-mail, telefone. **Nome de pessoa passa**, e nenhuma regex o separa de
 * um nome de prato ou de bairro. Quem depende disto precisa saber que a defesa
 * contra nome é outra: o prompt não pede nome, o schema de saída não tem campo
 * para nome, e o banco não tem coluna para ele.
 *
 * **Recusar é a resposta, não limpar.** Um filtro que apaga o trecho e segue em
 * frente ensina o dono a continuar digitando dado pessoal, e esconde o
 * problema. Aqui o texto volta recusado, com o tipo do achado, para a tela
 * pedir que ele reescreva.
 */

export class ErroTextoLivre extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroTextoLivre'
  }
}

/**
 * O texto do dono é uma observação curta sobre a semana, não um relatório.
 * Acima disto é erro de entrada — e um texto longo é também mais lugar para
 * dado pessoal se esconder.
 */
export const LIMITE_DE_CARACTERES = 500

export type TipoDeAchado = 'cpf' | 'cnpj' | 'email' | 'telefone'

export type Achado = {
  tipo: TipoDeAchado
  /** O trecho **mascarado**: o relatório do filtro não repete o dado que recusou. */
  trecho: string
}

export type Resultado = {
  limpo: boolean
  achados: Achado[]
}

/** CPF pontuado: forma inconfundível, recusada mesmo com dígito verificador errado. */
const CPF_PONTUADO = /\d{3}\.\d{3}\.\d{3}-\d{2}/g
/** Onze dígitos seguidos: só é CPF se os verificadores baterem. */
const ONZE_DIGITOS = /(?<!\d)\d{11}(?!\d)/g
const CNPJ = /\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/g
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g
/** Telefone brasileiro com DDD, com ou sem parênteses e hífen. */
const TELEFONE = /(?<!\d)\(?\d{2}\)?[\s-]?9?\d{4}[\s-]?\d{4}(?!\d)/g

/** Mascara o achado: guarda só a forma, nunca o dado. */
function mascarar(trecho: string): string {
  return trecho.replace(/\d/g, '#')
}

/** Dígitos verificadores do CPF. Sem eles, qualquer telefone viraria CPF. */
function cpfValido(digitos: string): boolean {
  if (/^(\d)\1{10}$/.test(digitos)) return false
  const d = digitos.split('').map(Number)
  for (const [tamanho, posicao] of [
    [9, 9],
    [10, 10]
  ]) {
    let soma = 0
    for (let i = 0; i < tamanho; i++) soma += d[i] * (tamanho + 1 - i)
    const resto = (soma * 10) % 11
    const esperado = resto === 10 ? 0 : resto
    if (esperado !== d[posicao]) return false
  }
  return true
}

/**
 * Passa o texto do dono pelo filtro de padrões.
 *
 * @throws {ErroTextoLivre} acima de `LIMITE_DE_CARACTERES` — isso é erro de
 * entrada, não achado de privacidade, e confundir os dois faria a tela dizer ao
 * dono que ele escreveu dado pessoal quando ele só escreveu demais.
 */
export function filtrarTextoLivre(texto: string): Resultado {
  if (texto.length > LIMITE_DE_CARACTERES) {
    throw new ErroTextoLivre(
      `texto livre com ${texto.length} caracteres, acima do limite de ${LIMITE_DE_CARACTERES}`
    )
  }

  const achados: Achado[] = []
  const achar = (regex: RegExp, tipo: TipoDeAchado, aceita?: (t: string) => boolean) => {
    for (const m of texto.matchAll(regex)) {
      if (aceita && !aceita(m[0])) continue
      achados.push({ tipo, trecho: mascarar(m[0]) })
    }
  }

  // CNPJ antes de CPF: a forma do CNPJ contém onze dígitos, e sem esta ordem
  // um CNPJ seria relatado como CPF.
  achar(CNPJ, 'cnpj')
  achar(CPF_PONTUADO, 'cpf')
  achar(ONZE_DIGITOS, 'cpf', cpfValido)
  achar(EMAIL, 'email')
  achar(TELEFONE, 'telefone', (t) => !/^\d{11}$/.test(t) || !cpfValido(t))

  return { limpo: achados.length === 0, achados }
}
