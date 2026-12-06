// scripts/conferir-validade.ts
//
// Confere a validade do acervo de fichas e devolve código de saída.
//
// **Por que isto é um script e não um teste.** A primeira versão era um teste
// que chamava `fichasVencidas` com a data de hoje e quebrava a suíte no dia em
// que uma fonte vencesse. A intenção estava certa — acervo que apodrece em
// silêncio é o modo de falhar mais provável deste desenho — mas o mecanismo
// estava errado: build que quebra sozinho por causa do calendário, numa branch
// que não encostou em ficha nenhuma, treina a equipe a ignorar vermelho.
//
// Agora são dois remédios, cada um no seu lugar:
//
// 1. **Comportamento:** ficha vencida não vai para o prompt (`fichasPara` com
//    data). O agente não consegue citar fonte velha, e isso vale todo dia,
//    sem ninguém rodar nada.
// 2. **Aviso:** este script, que alguém roda — na esteira, no começo da
//    semana, antes de uma demonstração. Ele fala alto e não atrapalha quem
//    está mexendo noutra parte.
//
// Uso:
//   npx tsx scripts/conferir-validade.ts            # usa a data de hoje
//   npx tsx scripts/conferir-validade.ts 2030-01-01 # simula uma data
//
// Sai com 1 se houver ficha vencida, 0 se não houver. O relógio é lido aqui,
// na borda, e nunca dentro de `lib/`.

import { FICHAS, fichasVencidas } from '../lib/agente/fichas'

const DIA_EM_MS = 86_400_000
const JANELA_DE_AVISO_EM_DIAS = 60

function principal(): number {
  const argumento = process.argv[2]
  const hoje = argumento ?? new Date().toISOString().slice(0, 10)

  const vencidas = fichasVencidas(FICHAS, hoje)
  const limite = new Date(Date.parse(hoje) + JANELA_DE_AVISO_EM_DIAS * DIA_EM_MS)
    .toISOString()
    .slice(0, 10)
  const vencendo = fichasVencidas(FICHAS, limite).filter(
    (f) => !vencidas.some((v) => v.id === f.id)
  )

  console.log(`Acervo: ${FICHAS.length} fichas. Data de referência: ${hoje}.`)

  if (vencendo.length > 0) {
    console.log(`\nVencem nos próximos ${JANELA_DE_AVISO_EM_DIAS} dias:`)
    for (const f of vencendo) {
      console.log(`  ${f.id}  ${f.revisarEm}  ${f.tipo}  ${f.fonte}`)
    }
  }

  if (vencidas.length === 0) {
    console.log('\nNenhuma ficha vencida.')
    return 0
  }

  console.log(`\nVENCIDAS (${vencidas.length}) — não vão mais para o prompt:`)
  for (const f of vencidas) {
    console.log(`  ${f.id}  venceu em ${f.revisarEm}  ${f.tipo}`)
    console.log(`      fonte: ${f.fonte}`)
    console.log(`      é preciso reabrir a fonte e confirmar que a afirmação segue valendo`)
  }
  return 1
}

process.exit(principal())
