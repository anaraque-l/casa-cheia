# Medição do agente de escrita — 07/12/2026

Pergunta desta medição: **o agente de escrita funciona de ponta a ponta, acerta, se mede e cabe no
tempo?** Não é revisão de código: toda linha abaixo saiu de um comando rodado hoje, e o comando está
nomeado. O que não foi medido está dito como não medido.

Alvo: o escritor (`lib/agente/`) na versão de prompt `semana-n6-v13`, provedor Gemini, modelo
`gemini-2.5-flash`. A régua do produto está em [`docs/avaliacao-do-texto.md`](avaliacao-do-texto.md);
a arquitetura, em [`docs/auditoria-tecnica-2026-12-07.md`](auditoria-tecnica-2026-12-07.md).

## Como isto foi medido

| O que | Comando | Quando |
|---|---|---|
| Suíte, lint e build | `npx vitest run`, `npm run lint`, `npm run build`, no merge `4aedc28` | 07/12, 15h17 |
| Acertividade e eficiência do escritor | `scripts/eval-ia.ts --vezes 1` sobre os 22 casos de `evals/casos.json` | 07/12, 15h30 |
| Ponta a ponta na configuração do link | `scripts/medir-escritor.ts --casas exemplo` e `--casas variadas`, `--vezes 1` | 07/12, 15h22 |
| Observabilidade | consulta de leitura à tabela `ai_runs` da Neon de produção | 07/12, 15h10 |
| O que está no ar | `GET https://casa-cheia-ebon.vercel.app/api/saude` | 07/12, 15h14 |
| Ruído do juiz | medida anterior do projeto, em `evals/README.md`, não refeita hoje | 07/12, manhã |

## O veredito em uma linha

**O agente funciona de ponta a ponta e não erra número.** Em 27 execuções contra a API de verdade,
hoje, nenhuma caiu no texto reserva e nenhuma inventou valor. O que ele não tem é guarda de
**língua**: dois dos oito textos medidos no caminho do link saíram com defeito de português ou de
coerência, e passaram pelas quatro travas com `achados nenhum`. Era o único achado que a banca veria
na tela, e foi fechado nesta rodada com uma quinta família de trava (§7.1) — depois de duas versões
que reprovavam texto certo, inclusive o do reserva.

## 1. Acertividade

### 1.1 Contra o conjunto de casos

`scripts/eval-ia.ts --vezes 1`, prompt `semana-n6-v13`, modelo `gemini-2.5-flash`.

| Medida | Valor |
|---|---|
| Execuções | 19 |
| Texto do modelo ficou | 19 (100%) |
| Caiu no reserva | 0 |
| Erro da API | 0 |
| Reprovações por etapa | esquema 0 · ordem 0 · **trava 1** · fichas 0 · **revisor 2** |

As três reprovações foram corrigidas na segunda chamada e o texto do modelo ficou: `sei-01` reprovou
na trava de número, `ext-02` e `rec-03` no revisor. **A trava funciona como pretendido:** ela não
deixou passar e não derrubou a execução para o reserva.

### 1.2 Os três casos que o relatório não conta

O cabeçalho do relatório diz `Dataset 1.0, 19 casos`, mas `evals/casos.json` tem **22**. Os três que
faltam — `fes-01` (nada casou), `ins-01` (margem fora da faixa) e `ins-02` (resgates impossíveis) —
são semanas que não geram cartão: o contrato do dado ou o motor para antes, e o escritor nunca é
chamado. **Isso é o comportamento certo**, e os três são provados em `tests/evals/dataset.test.ts`,
offline, sem rede. O defeito é de rótulo: `scripts/eval-ia.ts:202` imprime `casos.length` já
filtrado em `:158-161`, e some com três casos de severidade `critico` sem dizer que sumiu. Quem lê o
relatório sozinho acha que o conjunto tem 19 casos.

### 1.3 O que as travas não pegam

Lendo as oito frases que o escritor produziu no caminho do link, duas têm defeito e nenhuma foi
barrada:

| Casa | Trecho | O que está errado |
|---|---|---|
| `pizzaria` | "Muitos clientes ainda não **conheça** o benefício" | concordância |
| `cantina-sem-perto-do-premio` | "A casa já tem 116 clientes com cartela começada, **mas nenhum cliente começou a cartela ainda** nos horários com pouco movimento" | a frase se contradiz sozinha |

`revisarFrase` (`lib/agente/revisor.ts:189`) confere promessa, magnitude sem medida, ganho sem medida
e generalização sobre premissa. Tudo isso é sobre **verdade do número**. Nenhuma das quatro travas
olha a língua, e nenhuma confere se a frase de abertura contradiz o cartão que vem embaixo. Dois em
oito é 25% dos textos medidos hoje.

**Isto foi corrigido nesta rodada**, depois de decidido construir. O revisor ganhou duas famílias,
`contradicao_na_frase` e `concordancia`, descritas em §7.1. Ambas são deliberadamente estreitas, e o
caminho até elas é o que vale registrar: **as duas primeiras versões reprovaram texto certo.**

| Versão | Frase certa que reprovou | De onde veio | O que faltava |
|---|---|---|---|
| 1ª | "Um cupom nesses horários **pode** trazer gente" | gravada na base, achada por `evals/saidas/falso-positivo.ts` | quem rege o verbo é "um cupom"; "horários" está dentro de adjunto |
| 2ª | "a cartela de N **selos começa** do zero" | do próprio `lib/agente/reserva.ts`, achada rodando contra a API | mesma coisa, e a preposição não estava colada no plural |

A segunda é a mais séria das duas: o texto reserva **precisa** passar sempre, e uma trava que o
reprova derruba a casa que já tinha caído. As duas viraram teste de regressão.

## 2. Funciona de ponta a ponta

`scripts/medir-escritor.ts`, que roda o agente com o tempo limite e as novas tentativas do link —
20 s por chamada, 1 nova tentativa, espera até 2 s — e não com os do pré-cálculo. **Nunca tinha sido
rodado.**

| Conjunto | Casas | Texto do modelo | Reserva | p50 | p95 |
|---|---|---|---|---|---|
| exemplo (as quatro das telas) | 4 | 4 (100%) | 0 | 2,4 s | 8,8 s |
| variadas (sem horário vazio, sem perto do prêmio, sem histórico, casa nova do link) | 4 | 4 (100%) | 0 | 3,7 s | 12,4 s |

A casa nova do link entra pelo mesmo caminho que o cadastro usa: cadastro, leitura, motor, escritor,
travas. Passou em 3,7 s. **O caminho do dono de verdade está fechado.**

O cartão de retorno saiu no tom que o produto pede, sem o valor negativo e sem adjetivo:

> A casa já tem 258 clientes com cartela, mas o benefício atual pode render ainda mais.

## 3. Eficiência

| Medida | Caminho do link | Fora da tela (pré-cálculo e avaliação) |
|---|---|---|
| Tempo limite por chamada | 20 s | 90 s |
| Novas tentativas em 429/503 | 1, espera até 2 s | 3, espera até 60 s |
| p95 medido hoje | 12,4 s | 68,3 s |
| Tokens por execução (entrada/saída) | — | 5991,5 / 405,8 |

Dois tetos declarados não batem com o teto real:

1. **No link, o comentário de `lib/agente/cliente.ts:383-388` diz que "a espera nunca passa de 40
   segundos".** Com `TENTATIVAS.semJuiz = 2` (`lib/agente/agente.ts:309`) e uma nova tentativa por
   chamada, o teto é 2 × (20 + 2 + 20) = **84 s**, com alguém parado na tela. O p95 medido hoje foi
   12,4 s, então ninguém esperou isso — mas o número escrito no código está errado pela metade.
2. **Fora da tela, `TENTATIVAS_FORA_DA_TELA` põe até 3 × 60 s de sono fora do tempo limite de cada
   chamada.** É daí que vêm as duas execuções de **188 s e 189 s marcadas `sucesso`** na `ai_runs`,
   contra um `TEMPO_LIMITE_DA_CHAMADA_MS` de 90 s. O limite não está quebrado: ele limita a chamada
   HTTP, não a execução. Só que é a execução que a `ai_runs` grava, e quem lê a tabela compara os
   dois.

## 4. Observabilidade

Consulta de leitura à `ai_runs` da base de produção, 90 linhas.

| Campo | Linhas sem valor |
|---|---|
| `tokens_entrada` / `tokens_saida` | 33 |
| `hash_entrada` | 15 |
| `detalhe` | 26 |
| `modelo` | 3 |

As 33 linhas sem token são, na maior parte, chamadas que falharam: o provedor não devolve contagem
quando devolve erro, e a linha grava zero. **O custo de uma rodada que deu errado não aparece em
lugar nenhum** — e uma rodada que esgota as três novas tentativas gasta quatro chamadas. A tabela
também não tem coluna de custo: dá para contar token, não dá para somar dinheiro sem tabela de preço
por fora.

As 15 linhas sem `hash_entrada` são o buraco que mais dói no rastreio: sem ele não dá para dizer se
dois textos diferentes vieram da mesma entrada, que é a pergunta que se faz quando o dono reclama.

**O que a tabela faz bem:** grava versão de prompt, versão de motor, modelo, origem, número de
chamadas e latência por execução, e amarra tudo a restaurante e semana. É mais do que a maioria
grava.

## 5. Utilidade no escopo

O que está no ar hoje, lido de fora por `GET /api/saude`, diz `semana-n6-v13`. A tabela `acao`, que
é de onde o texto sai para a tela, tinha **12 cartões ainda em `semana-n6-v11`** na semana
`2026-W49`, todos `pendente`. Ou seja: **o número da versão subiu, o texto no ar não.** Isso foi
corrigido nesta rodada, com a regeração das casas na v13.

Dos 12 cartões que estavam em produção, **3 eram do texto reserva** — 25%, contra 0% nas 27
execuções medidas hoje. A diferença é de quando foram gerados, não de qualidade do prompt: a rodada
antiga pegou a cota do provedor cheia. Serve de lembrete de que o reserva não é teórico. Depois da
regeração, os 12 são texto do modelo.

Três linhas de `2026-W42` e `2026-W48` ficaram na `v1`, mas são de semanas passadas e estão
`aprovada`: a regeração não as toca, e isso está certo — ação que o dono já decidiu não se reescreve.

## 6. O que não foi medido

- **O juiz.** Foi medido antes, e esta rodada é do escritor. A rodada com `--juiz` foi começada e
  interrompida: cada chamada do juiz levava de 20 s a 180 s e a rodada não terminaria em tempo útil.
- **Mais de uma repetição por caso.** Tudo aqui é `--vezes 1`. Não há medida de variação do escritor
  entre rodadas do mesmo caso nesta data.
- **Custo em dinheiro.** Não existe fonte no projeto; qualquer número aqui seria inventado.
- **Carga.** Nenhuma medida de várias casas ao mesmo tempo.

## 7. O que foi corrigido nesta rodada

### 7.1 A trava de língua e de coerência

`revisarFrase` ganhou duas famílias de achado, as primeiras que olham a frase como frase:

- **`contradicao_na_frase`** — só reprova com as três coisas juntas: uma negação de existência, um
  marcador na mesma frase com valor **maior que zero**, e pelo menos duas palavras de conteúdo em
  comum entre o trecho negado e o nome do marcador. "Nenhum cliente começou a cartela" com o
  marcador em zero é verdade e passa; "nenhum horário com pouco movimento" ao lado de um marcador de
  clientes fala de outra coisa e passa.
- **`concordancia`** — substantivo plural governando verbo no singular, com no máximo três advérbios
  entre os dois, e **só quando o plural vem com determinante solto na frente** ("muitos clientes",
  "os clientes", "34 clientes"). Determinante contraído com preposição ("nesses", "dos") marca
  adjunto e fica de fora. O acento não é normalizado, de propósito: "tem" e "têm" só se distinguem
  por ele.

O preço escolhido é deixar passar plural sem determinante. É o lado certo para errar: falso negativo
sai como já saía hoje, e falso positivo queima uma chamada e empurra a casa para o reserva.

**Medida depois de pronta:** 0 reprovações nas 27 frases que o produto já tem gravadas, e 8 de 8
casas com texto do modelo rodando `scripts/medir-escritor.ts` contra a API com a trava ligada — a
mesma marca de antes dela. A única execução que precisou de duas chamadas foi barrada pela trava de
número, não por esta.

### 7.2 O resto

1. As casas de produção foram regeradas na `semana-n6-v13`: os 12 cartões da semana `2026-W49`
   passaram de `semana-n6-v11` para `semana-n6-v13`, e os 3 que eram texto reserva viraram texto do
   modelo. O que `/api/saude` declara e o que a tela serve passaram a bater.
2. O relatório de `scripts/eval-ia.ts` passou a dizer quantos casos o conjunto tem e quantos o
   escritor executou, em vez de só o segundo número.
3. O comentário de `lib/agente/cliente.ts` passou a dizer o teto de espera que o código tem.

## 8. O que fica aberto

1. **Token de chamada que falhou** (§4), que hoje some.
2. **`hash_entrada` faltando em 15 linhas** (§4).
3. **O que a trava de língua não pega** (§7.1): plural sem determinante, e qualquer erro de
   português fora das duas famílias. Fechar isso de verdade pede revisor por modelo, que é custo de
   latência na tela do dono — decisão para depois do congelamento, não para agora.

