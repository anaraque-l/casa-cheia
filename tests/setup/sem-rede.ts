// Setup global do Vitest. Roda antes de todo arquivo de teste.
//
// Camada 1 da §5 da proposta de TDD: a chave fica vazia no ambiente de teste.
// Quem esquecer de injetar o cliente falso do LLM recebe erro de autenticacao,
// que e um vermelho claro, e nao uma cobranca silenciosa.
process.env.ANTHROPIC_API_KEY = ''

// Camada 2: a rede e bloqueada. A mensagem traz a URL, que e exatamente o que se
// quer ver no momento em que um teste tenta sair da maquina. Lanca de forma
// sincrona de proposito: assim um `.catch()` esquecido nao engole o aviso.
function urlDoPedido(entrada: unknown): string {
  if (typeof entrada === 'string') return entrada
  if (entrada instanceof URL) return entrada.toString()
  if (entrada && typeof entrada === 'object' && 'url' in entrada) {
    return String((entrada as { url: unknown }).url)
  }
  return String(entrada)
}

globalThis.fetch = ((entrada: unknown): never => {
  throw new Error('teste tocou a rede: ' + urlDoPedido(entrada))
}) as unknown as typeof fetch
