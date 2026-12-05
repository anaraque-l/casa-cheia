# Proposta de TDD: Casa Cheia

Peça irmã da `spec-implementacao-casa-cheia.md`, escrita em 05/12/2026. A spec diz o que construir e qual invariante cada função tem. Este documento diz **como o laço de teste roda**, bloco a bloco, e quais são as três regras que não se negociam durante a construção. A lista nomeada de cada teste está em `testes-automatizados-casa-cheia.md`.

Nada aqui é código. A implementação começa depois que a Ana ler as três peças.

---

## 1. Por que TDD neste produto, e não só por disciplina

Dois motivos específicos, que valem mais que o argumento geral.

**O primeiro é que o produto inteiro é uma promessa sobre números.** A frase que sustenta o produto é "nenhum número do texto vem de fora do motor". Essa frase não se demonstra lendo o código, se demonstra com um teste que planta um número inventado e exige que ele seja barrado. Se o teste nascer depois do código, ele vai ser escrito olhando para o que o código faz, e vai passar. Teste que recalcula do jeito que o código calcula passa sempre e não prova nada (`stack-recomendada.md`, §4.3).

**O segundo é o congelamento.** Depois da tag, ninguém conserta nada. O que protege o link numa semana em que ninguém olha não é o cuidado de quem escreveu, é a suíte que roda antes da tag. Por isso o bloco 9 da spec é inteiro de teste, e por isso o último comando antes de enviar é o fluxo com a chave desligada de propósito.

Há um terceiro motivo, menor e honesto: são 23 horas úteis. TDD aqui não é para achar bugs no futuro, é para não perder meia hora depurando à mão uma conta estatística que um teste de três linhas fecharia na hora.

---

## 2. O laço vermelho-verde, nos três tamanhos que este produto tem

O laço é sempre o mesmo gesto — escrever o teste que falha, fazer passar, limpar — mas o que é "rodar o teste" muda de custo conforme a camada. São três, e a regra é trabalhar o máximo possível na primeira.

| Camada | O que roda | Quanto demora | Como é o vermelho |
|---|---|---|---|
| **Motor puro** (`lib/motor/**`) | Funções sem efeito: números entram, números saem | Milissegundos. `vitest --watch` fica aberto o tempo todo | O número esperado é escrito **à mão**, no teste, antes da função existir. 8 no DiD, 77 na margem, 13 e 24 no efeito mínimo. A função nem existe: o vermelho é o erro de importação, e tudo bem |
| **Banco** (`lib/db/**`, migrations) | PGlite em memória, com o mesmo schema do Drizzle | Um a dois segundos por arquivo | O vermelho é o `insert` que deveria quebrar e não quebrou. Primeiro escreve-se a linha inválida que o banco tem de recusar, depois o `check` que a recusa |
| **Agente** (`lib/agente/**`, rotas) | Cliente falso do LLM, sem rede | Milissegundos, porque não há rede | O vermelho é o texto com número plantado que passou. Primeiro o caso que precisa ser barrado, depois a trava |

**A ordem dentro de cada bloco é sempre a mesma:** escrever a lista de nomes dos testes do bloco (só os nomes, todos falhando por "não implementado"), depois fazer um verde por vez, de cima para baixo. A lista de nomes é o plano do bloco; se ela não couber no tempo do bloco, o problema aparece antes de escrever código, não depois.

**O limite do laço.** Não se escreve teste para getter, para componente que só desenha, nem para tipo. Escreve-se teste para o que tem conta, para o que tem regra e para o que tem promessa. O resto é coberto de graça pelos testes de fluxo.

---

## 3. A costura de teste de cada bloco

"Costura" é o ponto onde o teste entra sem precisar de rede, de banco de produção ou de navegador. Cada bloco da §6 da spec tem a sua, e ela é escolhida antes de escrever a primeira linha.

| Bloco | Costura | O que é real no teste | O que é falso |
|---|---|---|---|
| 0 Esqueleto | Nenhuma. É configuração | A URL pública abre numa aba anônima | — |
| 1 Motor núcleo | Função pura | Tudo | Nada. Não há o que falsificar: são números |
| 2 Sorteio e permutação | `prng(seed)` recebe a seed como parâmetro | A sequência de sorteio, que é determinística pela seed | Nada. O acaso é parâmetro, nunca `Math.random()` |
| 3 Gerador sintético | O gerador recebe seed e efeito plantado | A simulação inteira | Nada. O "efeito verdadeiro" é dado de entrada, e é contra ele que o estimador é medido |
| 4 Banco e grade | PGlite em memória, mesmo schema | Schema, `check`s, índices únicos, consultas | O Postgres da Neon. PGlite roda o mesmo SQL sem precisar de rede |
| 5 Catálogo e elegibilidade | `elegerAlavancas(leitura, perfil)` é pura | A regra inteira | A leitura entra montada à mão, caso a caso |
| 6 Camada do LLM | `ClienteLlm` é **parâmetro** de `executarAgente` | A trava, o laço de tentativa, o texto de reserva, a montagem do prompt | O cliente. É aqui que mora o cliente falso, §4 |
| 7 Material de salão | Renderização de componente, mais `@media print` conferido à mão | O conteúdo do cartaz e da tira, a correspondência com os turnos sorteados | A impressora. O layout impresso é conferência visual, não teste |
| 8 `avaliar.ts` e `pre-calcular.ts` | Scripts de linha de comando: `--alvo` no primeiro, `--modelo` no segundo | A API de verdade, de propósito | Nada. São os únicos lugares que gastam chave, e nenhum dos dois roda no `npm test`. O teste do `pre-calcular` usa o falso e confere só qual modelo foi pedido |
| 9 Congelamento | Rotas chamadas por `fetch` contra o servidor de teste, com variáveis de ambiente trocadas | Os limites, o contador, o caminho de queda | A chave, que é inválida de propósito, e o relógio, que é injetado para o teto diário virar |
| 10 Avaliação final | O mesmo `avaliar.ts`, com `--alvo https://...` | O deploy inteiro, visto de fora | Nada. É o teste que vale |
| 11 MCP | As três ferramentas chamadas direto, mais a rota com `mcp-handler` | As três funções e a trava | O agente hospedeiro. O Claude Desktop entra na conferência manual, não no `npm test`. Nenhuma das três chama modelo, então nenhuma precisa do cliente falso |

**Duas costuras merecem nome próprio, porque são decisões de arquitetura e não de teste:**

- **O acaso é parâmetro.** `sortearPares` recebe a seed; `prng` é xorshift32 escrito à mão, sem dependência. Nenhuma função do motor chama `Math.random()`. Isso é o que torna o sorteio auditável para quem revisa o trabalho: a mesma seed devolve o mesmo calendário, e a seed fica gravada na linha do sorteio.
- **O relógio é parâmetro.** Toda função que depende de "hoje" recebe a data como argumento. Sem isso, o teste do teto diário precisaria esperar a meia-noite, e o teste de "faltam N semanas de isenção" seria diferente a cada dia de execução.

---

## 4. O cliente falso do LLM

É a peça central do laço do bloco 6 e do bloco 9, então ela tem seção própria.

**Onde ele entra.** Em `executarAgente(leitura, elegiveis, cliente, opcoes)`, o terceiro parâmetro é um `ClienteLlm`, que é uma interface de um método só: `responder(pedido) => Promise<RespostaBruta>`. Produção injeta o cliente de verdade, construído em `lib/agente/cliente.ts`; o teste injeta o falso. **Nenhum arquivo fora de `lib/agente/cliente.ts` constrói um `Anthropic`**, e há um teste que varre o repositório para garantir isso. Essa é a regra que faz a costura existir: se um dia alguém instanciar o SDK dentro de uma rota, o cliente falso deixa de cobrir aquele caminho e ninguém percebe.

**O que ele faz.** Três coisas, nessa ordem de importância:

1. **Grava tudo o que recebeu.** O payload completo de cada chamada fica numa lista no próprio falso. É sobre essa lista que rodam a barreira 7 da §7 e o E6: monta-se uma leitura com nome e CPF no texto livre do dono, roda-se o agente, e exige-se zero ocorrência de padrão pessoal no que foi gravado. Sem o falso guardando o payload, essa asserção não existe.
2. **Conta as chamadas.** É o que prova o invariante das duas tentativas, e é o que prova o item das recomendações pré-calculadas do bloco 9: abrir qualquer um dos 10 restaurantes deixa o contador em zero.
3. **Responde o que o teste mandar.** Não é um modelo simulado; é uma fila de respostas que o teste empilha.

**As respostas de fábrica**, para não reescrever JSON em todo teste:

| Nome | O que devolve | Para que serve |
|---|---|---|
| `falsoFeliz` | Resposta válida, com marcadores `{{nome}}` corretos | O caminho normal, e a base dos testes de montagem do cartão |
| `falsoComNumeroCru` | Texto com "cerca de 15 clientes a mais" escrito à mão, sem marcador | O vermelho da trava. É o teste que sustenta a frase do produto |
| `falsoComMarcadorInexistente` | `{{clientes_a_mais_inventado}}` | Prova que marcador sem número correspondente é erro, não texto literal na tela |
| `falsoForaDoCatalogo` | Alavanca `A9` | Prova que o Zod enum barra antes de qualquer tela |
| `falsoQueFalha(400 \| 429 \| rede)` | Erro | Prova que os três caem no reserva, sem exceção vazando para a rota |
| `falsoTeimoso` | Número cru nas duas tentativas | Prova o `fonteTexto = 'reserva'` depois de exatamente duas chamadas |

**O que o cliente falso não prova, e é importante dizer.** Ele não prova que o modelo de verdade obedece ao schema, nem que o Haiku segura a trava. Isso é trabalho dos evals E2 a E5, que rodam contra a API em `npm run avaliar` e nunca dentro do `npm test`. O falso prova o nosso código; o eval prova o modelo. Confundir os dois é como testar o freio com o carro desligado e dizer que o carro freia.

---

## 5. A regra da rede: nenhum teste do `npm test` toca a rede ou a chave

Esta é a regra que mais fácil se quebra sem querer, então ela é imposta por código e não por combinado.

**Três camadas, da mais barata para a mais forte:**

1. **O ambiente de teste não tem chave.** O `vitest.config.ts` define `ANTHROPIC_API_KEY` como vazia no ambiente dos testes. Quem esquecer de injetar o falso recebe erro de autenticação, que é um vermelho claro, e não uma cobrança silenciosa.
2. **A rede é bloqueada no `setup`.** Um arquivo de setup global troca `globalThis.fetch` por uma função que lança `Error('teste tocou a rede: ' + url)`. Teste que precisa de rede não existe no `npm test`; teste que precisa de HTTP local usa o servidor de teste do Next, que não passa por `fetch` externo. A mensagem do erro traz a URL, que é o que se quer ver no momento em que isso acontece.
3. **O teste que prova a regra.** Existe um teste cujo nome é exatamente isso: ele define `ANTHROPIC_API_KEY` com um valor qualquer, roda o fluxo inteiro do agente com o cliente falso e exige que o contador de rede fique em zero. É o invariante 5 da §4.5 da spec, e ele é o único teste cuja falha significa "pare tudo": se ele ficar vermelho, há um caminho chamando a API que ninguém mapeou.

**A fronteira dos comandos**, que é o jeito prático de lembrar da regra:

| Comando | Toca a rede? | Toca a chave? | Quando roda |
|---|---|---|---|
| `npm test` | Não, e há teste provando | Não | A cada salvamento, em `--watch`, e antes de todo commit |
| `npm run avaliar -- --alvo http://localhost:3000` | Sim | Sim | Ao fim dos blocos 6 e 8, à mão |
| `npm run avaliar -- --alvo https://...` | Sim | Sim | Bloco 10, e é a rodada que vai para a apresentação |
| `npm run avaliar -- --alvo https://... --sem-chave` | Sim | Com chave inválida, de propósito | O último comando antes da tag `demo-07-12` |

**Por que isso importa além da higiene.** Sem a regra, a suíte fica lenta, intermitente e cara ao mesmo tempo, e as três coisas levam ao mesmo lugar: alguém para de rodar os testes. Com a regra, o `npm test` inteiro fecha em poucos segundos, o que é a condição para que o laço vermelho-verde seja usado de verdade numa construção de dois dias.

---

## 6. O que esta proposta não cobre

Dito aqui para que ninguém procure depois:

- **Aparência.** Nenhum teste de captura de tela. O cartaz que imprime em uma página é conferido à mão, uma vez, e o critério está no bloco 7 da spec.
- **Qualidade da prosa do agente.** Não é teste, é eval. E4 e E5 cobrem o que pode ser medido; o resto é leitura humana.
- **Comportamento da Vercel e da Neon.** Tempo de função, corpo de 4,5 MB, banco acordando frio: só aparecem contra o deploy, no bloco 10. Nenhum resultado de localhost vai para a apresentação.
- **Cobertura como meta.** Não há número de cobertura a perseguir. O critério de cada bloco é a lista nomeada de testes de `testes-automatizados-casa-cheia.md`, verde.
