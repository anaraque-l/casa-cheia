// lib/privacidade/origem-do-pedido.ts — o endereço e o dia de quem escreve
//
// Funções puras, sem `next/headers`, para o teste exercitar sem servidor.

/**
 * O endereço de quem chamou, dos cabeçalhos do pedido.
 *
 * Na Vercel, `x-real-ip` e `x-forwarded-for` são escritos pela própria
 * plataforma, que descarta o valor que o visitante tentar mandar; o primeiro
 * item do `x-forwarded-for` é o visitante. Fora dela (máquina local), os dois
 * podem faltar, e aí a resposta é `null`: quem chama decide o que fazer.
 */
export function ipDosCabecalhos(cabecalhos: Pick<Headers, 'get'>): string | null {
  const real = cabecalhos.get('x-real-ip')?.trim()
  if (real) return real
  const primeiro = cabecalhos.get('x-forwarded-for')?.split(',')[0]?.trim()
  return primeiro || null
}

/**
 * O dia, AAAA-MM-DD, no horário de Brasília: o limite vira à meia-noite de
 * quem usa o link, e não à meia-noite de Londres.
 */
export function diaEmBrasilia(agora: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(agora)
}
