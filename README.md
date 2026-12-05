# Casa Cheia

Copiloto de salao para o iFood Comer Fora. Responde "quanto de gente nova o
beneficio trouxe", com o nivel de evidencia e o fator pessoas por comanda ao lado
de cada numero. Prototipo tecnico, com dados sinteticos: nenhum numero vem de
restaurante real.

**Congelamento: 07/12/2026.** Depois da tag `demo-07-12` nada e tocado, e o link
precisa sobreviver sozinho por tempo indeterminado.

## Por onde comecar

- **`COMECE-AQUI.md`** — o que precisa ser feito fora do codigo (contas, chaves,
  variaveis), em ordem, com custo, tempo e qual bloco cada item desbloqueia.
- **`docs/spec-implementacao-casa-cheia.md`** — manda na construcao. Doze blocos,
  schema, assinaturas e invariantes.
- **`docs/proposta-tdd-casa-cheia.md`** — como o laco de teste roda.
- **`docs/testes-automatizados-casa-cheia.md`** — os 107 testes nomeados, por bloco.
- **`docs/README.md`** — o indice da pesquisa e das decisoes, com a ordem de leitura.
- **`prompt-lovable-front.md`** — o prompt do front, para colar no Lovable.

## Comandos

```bash
npm run dev            # servidor local
npm test               # suite inteira. Nao toca a rede nem a chave
npm run test:watch     # o laco vermelho-verde
npm run build          # build de producao, com TypeScript
npm run db:generate    # migrations do Drizzle (depende do schema, bloco 4)
npm run db:migrate
```

`npm test` nao tem rede nem chave, por construcao: `vitest.config.mts` deixa
`ANTHROPIC_API_KEY` vazia e `tests/setup/sem-rede.ts` troca `globalThis.fetch`
por uma funcao que lanca. Teste que precisa de API roda em `npm run avaliar`,
que ainda nao existe (bloco 8).

## Estado da construcao

| Bloco | Estado |
|---|---|
| 0 Esqueleto no ar | Repositorio, Next, Tailwind, Vitest sem rede, Drizzle, PGlite e os dois testes de ambiente. **Falta**: deploy vazio na Vercel, Neon e a chave no workspace (veja `COMECE-AQUI.md`) |
| 1 a 11 | Nao comecados |

## Conferencias manuais, exigidas pelos blocos 0 e 9

Registrar aqui, com data, quando cada uma for feita. Nenhuma e codigo, e por
isso nenhuma tem teste automatico.

| Conferencia | Exigida por | Feita em | Resultado |
|---|---|---|---|
| Deploy vazio abre numa aba anonima | Bloco 0 | — | — |
| Limite de gasto configurado no workspace `casa-cheia-demo`, abaixo do credito | Bloco 0 e bloco 9 | — | — |
| A chave em uso pertence ao workspace `casa-cheia-demo` | Bloco 9 | — | — |
| Recarga automatica de credito **desligada** | §5.1.1 da stack | — | — |
| A tag `demo-07-12` aponta para o ultimo deploy bom, e a volta de deploy esta testada | Bloco 9 | — | — |

## Limites deste produto

A dor **nao** foi validada com donos de restaurante. O diagnostico vem de fonte
publica e da observacao do app, e a validacao com donos esta em Escalabilidade.
As oito linhas completas aparecem na tela de limites, nao so aqui.
