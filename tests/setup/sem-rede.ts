// Setup global do Vitest. Roda antes de todo arquivo de teste.
//
// Camada 1 da §5 da proposta de TDD: a chave fica vazia no ambiente de teste.
// Quem esquecer de injetar o cliente falso do LLM recebe erro de autenticacao,
// que e um vermelho claro, e nao uma cobranca silenciosa.
//
// As duas chaves, uma por provedor. `clienteDoModelo` escolhe o provedor pelo
// nome do modelo, e desde 07/12/2026 o modelo em uso e um `gemini-...`: zerar
// so a da Anthropic deixava a porta do Gemini aberta.
process.env.ANTHROPIC_API_KEY = ''
process.env.GEMINI_API_KEY = ''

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
