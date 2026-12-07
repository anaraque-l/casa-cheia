# Bateria de ponta a ponta em produção — 07/12/2026

Alvo: `https://casa-cheia-ebon.vercel.app`, no estado promovido para `main` (69b11e6).
Tudo leitura: nenhuma rota desta bateria escreve no banco.

## 1. O que a visitante vê

| Caso | Esperado | Medido |
| --- | --- | --- |
| `GET /` | 200, tela de entrada | 200 |
| `GET /casa/cantina-do-bairro` | 200, três ações na tela | 200, três cartões com números e botões |
| `GET /casa/cafe-da-praca` | 200 | 200 |
| `GET /casa/bistro-da-vila` | 200 | 200 |
| `GET /casa/pizzaria-do-largo` | 200 | 200 |
| `GET /casa/nova-bbb585fa` (casa cadastrada) | 200 | 200 |

A casa de exemplo abre com "Três ações pra esta semana", o painel de números
(3 horários, 12 clientes a um selo, 61 de uma visita só, 148 com cartela começada) e
os três cartões escritos pelo agente, cada um com "Aprovar" e "Agora não".

## 2. Fora do caminho feliz

| Caso | Esperado | Medido |
| --- | --- | --- |
| `GET /casa/nao-existe-mesmo` | tela "Não achamos esta casa" | tela correta, HTTP 200 |
| `GET /casa/CANTINA-DO-BAIRRO` (caixa alta) | idem | idem |
| `GET /casa/<300 caracteres>` | idem | idem |
| `GET /casa/..%2f..%2fetc%2fpasswd` | recusa | 400 |
| `GET /api/rota-que-nao-existe` | 404 | 404 |
| `POST /api/saude` | 405 | 405 |

O HTTP 200 na casa inexistente **é o desenho, não defeito**. A rota embrulha quem lê
`params` num `<Suspense>` por exigência do `cacheComponents`; com isso o cabeçalho da
resposta sai antes de `notFound()` resolver, e o status já foi escrito. A pessoa vê a
tela certa — "Não achamos esta casa", com o prazo de 7 dias e o botão de voltar —
conferida no navegador, não só no HTML cru.

Registro de medição: a primeira passada marcou este caso como defeito. O erro foi do
teste: ele procurava no corpo a frase "não encontrada", que a tela não usa. A tela diz
"Não achamos esta casa". Conferir HTML cru de página com PPR não decide nada, porque o
conteúdo chega em payload escapado; quem decide é ler a página renderizada.

## 3. As três rotas do Comer Fora

`SEGREDO_COMER_FORA` ainda não está posto na Vercel, então as três respondem 503 — que é
o comportamento desenhado para a ausência do segredo.

| Caso | Medido |
| --- | --- |
| `GET /api/comer-fora/acoes` | 405 |
| `POST /api/comer-fora/acoes` | 503 |
| `GET /api/comer-fora/acoes/<id>` | 503 |
| `PATCH /api/comer-fora/acoes/<id>` | 405 |
| `GET /api/comer-fora/eventos` | 405 |
| `POST /api/comer-fora/eventos` | 503 |
| `POST /api/comer-fora/acoes` com corpo que não é JSON | 503 |

A última linha responde, por medição, a pergunta de precedência que estava aberta com a
sessão da API: **o 503 vem antes do 400**. A ausência do segredo é verificada antes de o
corpo ser lido. Verbo errado (405) é decidido pelo roteador do Next, antes das duas.

Enquanto o segredo não estiver posto, o laço com o Comer Fora não fecha em produção.
Isso não afeta nenhuma tela: a publicação roda depois da gravação e volta sem fazer nada
quando o segredo falta.

## 4. Saúde

```
{"ok":true,"versaoPrompt":"semana-n6-v13","versaoMotor":"motor-2026-12-06",
 "modelo":"gemini-2.5-flash","banco":{"respondeu":true,"casas":5}}
```

Bate com o que foi promovido: prompt v13 em todos os cartões da semana corrente.

## 5. Nenhum vazamento

Nenhuma das respostas de erro traz rastro de pilha, caminho de arquivo do servidor, nome
de tabela ou texto de exceção do banco. As de 503 trazem só a frase de indisponibilidade.

## 6. O que fica aberto

1. **`SEGREDO_COMER_FORA` na Vercel.** Até ele existir, as três rotas ficam em 503. Quem
   põe é a Ana; o valor não passa por aqui.
2. **Falha de publicação é invisível.** `publicarNoComerFora`, em `app/acoes-do-dono.ts`,
   está envolvida em `try { … } catch { }` sem registro. Em produção, uma publicação que
   falha não deixa linha em `ai_runs`, nem contador, nem log. A decisão do dono grava
   certo — o que some é a notícia de que o Comer Fora não recebeu.
3. **Estado em memória.** `lib/comer-fora/repositorio.ts` guarda uma instância por
   processo. Em serverless, um POST numa instância e um GET noutra dão 404. Para demo ao
   vivo, vale fixar a mesma instância ou aceitar que o laço só fecha dentro de uma
   chamada.

Nenhum dos três é defeito de tela. Os três são do laço com o Comer Fora, que é a parte
que ainda não foi exercitada em produção.
