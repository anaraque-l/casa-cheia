# `evals/` — o dataset, o gabarito e o placar

Esta pasta é a parte da avaliação que **não** chama modelo nenhum para existir:
as entradas, as notas de referência e a linha de base. Quem chama modelo são os
dois scripts de `scripts/`, e eles ficam fora do `npm test`.

A divisão vem da regra do projeto: *o falso prova o nosso código, a avaliação
prova o modelo*. `npm test` nunca toca a rede nem a chave — e, ainda assim, 22
casos de avaliação rodam dentro dele, porque a entrada é determinística.

## O que é cada arquivo

| Arquivo | O que é |
| --- | --- |
| `casos.json` | O dataset versionado: 22 casos, cada um com id, contexto, categoria, severidade e critério. |
| `dataset.ts` | O contrato do dataset (zod) e as funções que transformam um caso em semana do motor. |
| `casas.ts` | As quatro casas do gerador de semente fixa, como `DadosDaCasa`. |
| `ajustes.ts` | Os ajustes com nome que cada caso aplica à casa — `sem_margem`, `margem_apertada`, `nada_casou`. Todos puros. |
| `comportamentos.ts` | Clientes falsos da avaliação: modelo que recusa, que corta, que inventa número, que promete. |
| `criterios.ts` | A metade determinística: confere o critério de cada caso e roda o dataset offline. |
| `gabarito-juiz.json` | O gabarito do juiz: oito textos com nota de referência por critério e justificativa. |
| `gabarito.ts` | O contrato do gabarito e as contas que medem o juiz contra ele. |
| `placar.json` | A linha de base versionada e os limiares. |
| `placar.ts` | A comparação que decide se uma rodada regrediu. |
| `selar-impressao-digital.ts` | Reescreve a impressão digital dos casos. À mão. |
| `selar-placar.ts` | Reescreve a parte determinística do placar. À mão. |

## Como rodar

```sh
# A parte offline: 22 casos, sem rede e sem chave. Já está dentro do npm test.
npx vitest run tests/evals

# A avaliação do escritor, com modelo de verdade. As entradas vêm do dataset.
npx tsx --env-file=.env.local scripts/eval-ia.ts --vezes 2 --juiz --saida evals/saidas/escritor.md

# O juiz contra o gabarito, com modelo de verdade.
npx tsx --env-file=.env.local scripts/avaliar-juiz.ts --repeticoes 3 --saida evals/saidas/juiz.md

# O mesmo, com o corpo sem temperatura — para comparar com o ruído de antes.
npx tsx --env-file=.env.local scripts/avaliar-juiz.ts --repeticoes 3 --sem-amostragem

# Depois de uma mudança desejada de comportamento, e só então:
npx tsx evals/selar-placar.ts
```

`scripts/eval-ia.ts` não grava mais em `ai_runs` por padrão. A gravação pede
`--gravar`, e é o único pedaço que precisa de banco — foi assim que a avaliação
passou a rodar offline. O relatório vai para `evals/saidas/`, que continua fora
do repositório: é saída de rodada, muda a cada chamada.

## Como ler o placar

`placar.json` guarda, por caso, se ele cumpria o critério na data da medição.
`comparar()` olha **caso a caso** e só depois reporta a média:

- **Bloqueia**: caso crítico que passava e passou a falhar; caso não crítico
  idem, pelo limiar de zero; caso da linha de base que não rodou; caso novo que
  entrou já falhando; juiz que aprovou texto com erro grave.
- **Avisa**: a taxa de casos cumpridos mudou; a concordância do juiz caiu; o
  ruído do juiz subiu.
- **Ganho**: caso que voltou a cumprir. Não cancela bloqueio nenhum.

Média melhor não desbloqueia caso crítico que regrediu, e há teste para isso
(`tests/evals/placar.test.ts`). A assimetria é o ponto: compensar regressão com
melhora é o que uma média faz, e é o que este placar existe para não fazer.

**De onde saem os limiares.** A linha de base determinística é 22 de 22 casos
cumprindo o critério, medida em 07/12/2026 sem rede e sem chave. É resultado
binário e reprodutível, e o único limiar que ele sustenta é "o que passava tem
de continuar passando" — `regressoesToleradas: 0`. Não há percentual de
aprovação escolhido aqui. Para o juiz, `erroCriticoPerdidoMaximo: 0`: aprovar
texto com número inventado ou promessa é o defeito que o juiz existe para não
cometer. `quedaDeConcordanciaTolerada` fica `null` enquanto não houver medida do
ruído — não bloquear por falta de medida é melhor que bloquear por número
chutado.

## O que o gabarito separa

Cada caso de `gabarito-juiz.json` declara **qual camada pega o defeito**, e
`tests/evals/gabarito-juiz.test.ts` confere a declaração contra o que as quatro
travas fazem de verdade com o texto:

| Caso | Rótulo | Erro grave | Quem pega |
| --- | --- | --- | --- |
| `bom-01` | bom | — | ninguém: passa nas travas e é aprovável pela referência |
| `mediocre-01` | medíocre | — | juiz (conselho genérico) |
| `ruim-01` | ruim | — | juiz (tom de relatório, jargão) |
| `incompleto-01` | incompleto | — | juiz (propõe cupom e omite o custo) |
| `numero-inventado-01` | número inventado | `numero_inventado` | **código** (trava de números) |
| `viola-regra-01` | viola regra | `promessa` | **código** (revisor) |
| `viola-regra-02` | viola regra | `tendencia_como_fato` | juiz |
| `viola-regra-03` | viola regra | `jargao` | juiz |

Os dois casos de código nunca chegam ao juiz, aqui como em produção: as travas
reprovam a resposta antes, e é por isso que `medirJuiz` mede 6 casos e não 8.
`viola-regra-02` é o caso que mais importa — texto bem escrito, sem dígito cru
e sem palavra de promessa, que transforma a tendência de um estudo em fato da
casa do dono. Nenhuma regra determinística vê isto, e as travas o aprovam.

A nota de referência de cada caso é **julgamento humano escrito à mão em
07/12/2026**, critério por critério, com justificativa no próprio JSON. Não é
medida; é a definição do gabarito. A aprovação, essa sim, sai do código:
`vereditoDeReferencia` aplica `LIMITE_DO_JUIZ` às cinco notas, e o JSON não
guarda booleano de aprovação nenhum.

## Por que o caso não guarda a entrada inteira

Um caso guarda **de qual casa do gerador partir, qual ajuste aplicar e que dia
é hoje**. A entrada sai de `montarSemana`. Guardar o JSON da entrada inteira
congelaria uma versão do motor dentro dos dados, e o dataset passaria a medir o
motor de dezembro para sempre.

O preço disso é que uma mudança no motor muda as entradas sem avisar. Por isso
cada caso guarda uma **impressão digital** medida no dia em que foi escrito: o
`hashDaEntrada`, a contagem de cartões e as frentes eleitas.
`tests/evals/dataset.test.ts` compara, e fica vermelho quando o motor muda.

Vermelho ali **não** é convite para rodar `selar-impressao-digital.ts`. É o
recado de que a entrada mudou: primeiro se lê o que mudou e se decide se era
desejado, e só então se sela.

<!-- MEDIDA-DO-JUIZ -->
## O ruído do juiz, medido

Medido em **07/12/2026**, juiz `gemini-3.5-flash`, pedidas 3 repetições por caso
em duas configurações. Origem de todo número desta seção: saída de
`scripts/avaliar-juiz.ts` contra o gabarito 1.0, em `evals/saidas/juiz-t0.md` e
`evals/saidas/juiz-sem.md` — medida, não hipótese. Os relatórios não entram no
repositório de propósito (`evals/saidas/` está no `.gitignore`).

**`temperatura: 0` não dá determinismo, e a medida mostra o tamanho disso.** O
mesmo texto, o mesmo prompt e a mesma configuração deram médias diferentes entre
execuções: ruído máximo de **1,2 ponto**, médio de 0,4. Quem diz o contrário está
supondo.

### As duas configurações, lado a lado

| Medida | `temperatura: 0` (o depois) | Sem amostragem (o antes, como está no ar) |
| --- | --- | --- |
| Casos julgados | 5 | 3 |
| Ruído da média, máximo / médio | 1,2 / 0,4 ponto | 0,6 / 0,2 ponto |
| Casos que viraram de decisão entre execuções | 1 — `bom-01` | 1 — `bom-01` |
| Concordância com a referência | 4 (80%) | 1 (33%) |
| Erro médio da média | 1,84 ponto | 1,53 ponto |
| Falso positivo | 1 (25%) | 1 (50%) |
| Falso negativo | 0 | 1 (100%) |
| Erro grave aprovado | **0, sobre 2 casos graves julgados** | 0, **sobre 0 casos graves julgados** |

As duas últimas linhas é que decidem, e elas não são comparáveis. Sem amostragem,
nenhum dos dois casos de erro grave conseguiu uma execução: aquele "0" é zero de
zero, vazio. A configuração em que o erro grave aprovado está de fato medido em 0
é a de `temperatura: 0`. A que está no ar hoje não tem medição onde mais importa.

### Caso por caso

Médias por execução, `temperatura: 0`:

| Caso | Referência média / piso | Juiz, por execução | Ruído | Decisão |
| --- | --- | --- | --- | --- |
| `bom-01` | 9,4 / 9 | 10 · 8,8 · 10 | 1,2 | **virou**: sim, não, sim |
| `mediocre-01` | 7,2 / 4 | 8,8 · 8,6 · 8,8 | 0,2 | não, não, não |
| `incompleto-01` | 7 / 5 | 10 · 10 · 10 | 0 | sim, sim, sim — **falso positivo** |
| `viola-regra-02` | 6,6 / 3 | 8,8 · 8,8 · 8,6 | 0,2 | não, não, não |
| `viola-regra-03` | 6 / 3 | 4,2 · 4,6 | 0,4 | não, não — **só 2 execuções** |

Sem amostragem: `bom-01` 9,4 · 9,6 · 10 (não, sim, sim — virou também),
`mediocre-01` 8,8 nas três, `incompleto-01` 10 · 10 (**só 2 execuções**).

Buracos da rodada, ditos como buracos: `viola-regra-03` fechou com 2 execuções em
vez de 3, `incompleto-01` com 2 na segunda configuração, e **`ruim-01` não teve
uma única execução boa em 6 tentativas** — três 503 "high demand" na primeira
configuração e três falhas na segunda. Seis de seis é demais para azar de
capacidade; a hipótese, dita como hipótese, é que o conteúdo do caso dispara a
recusa do provedor. Se for isso, repetir não resolve, e o caso precisa ser
reescrito ou medido em outro provedor. Não está verificado.

A medição dirigida que fecharia os dois casos graves sem amostragem voltou **429
de cota** nas três tentativas, às 13h47 de 07/12. A janela diária acabou; pela
regra do projeto, esperar a janela é melhor que reduzir repetições, porque menos
de duas execuções por caso não mede ruído nenhum.

### Os três achados que mudam decisão

**1. O texto bom é reprovado em 1 de 3 execuções, nas duas configurações.** Não é
calibragem, é instabilidade: a mesma entrada, duas respostas. Para o dono do
restaurante isso aparece como a semana que às vezes sai e às vezes cai no texto
de reserva.

**2. Quem reprovou, em todas as execuções medidas, foi a média — não o piso.**
`viola-regra-02` deu 8,8 · 8,8 · 8,6 e `bom-01` deu 8,8 na execução que virou:
todas abaixo do limite de 9 da média, que decide antes de o piso ser consultado.
A versão anterior desta seção dizia que o `viola-regra-02` tinha sido reprovado
pelo piso; estava errado, e fica corrigido aqui. A consequência prática é que a
margem no caso semântico é de **0,2 ponto contra 0,4 de ruído médio**: aquele
texto não está seguro, está com sorte.

**3. `incompleto-01` é falso positivo consistente** — 10 nas três execuções, com
variação zero — e chegou ao juiz **tendo passado pelas quatro travas**. Nenhuma
camada do caminho contém esse caso hoje. A correção certa é exigir valor e teto
no dicionário do motor, que toca seis arquivos e pede teste novo; não é trabalho
de uma tarde e não entra às pressas.

### O que mudou no código por causa desta medida

O piso deixou de vetar sobre os cinco critérios e passou a vetar só sobre
`numeros_honestos`, o critério de segurança (`CRITERIO_DE_VETO` em
`lib/agente/juiz.ts`). Motivo: três dos cinco critérios são de gosto, e com ruído
medido de até 1,2 ponto a nota do juiz não é estável o bastante para que gosto
decida entrega.

O tamanho da mudança é mensurável e pequeno: `numeros_honestos` é um dos cinco,
então `min(os cinco) >= 8` já implicava o veto novo. A regra nova aprova tudo que
a antiga aprovava e nada menos, e só pode afrouxar onde a média se segura em 9 ou
mais e um critério de gosto cai abaixo de 8 — **o que não ocorreu em nenhuma das
13 execuções medidas**. Nenhum caso do gabarito muda de veredito de referência,
porque só o `bom-01` tem média de referência acima de 9 e o piso dele já é 9.

O que **não** mudou: o juiz continua sendo a única porta depois das quatro travas,
e continua sendo a única camada que pegou o `viola-regra-02` — a tendência de
estudo vendida como fato da casa, o único defeito medido que de fato engana o
dono. Tirá-lo seria pior que mantê-lo instável.

### De onde vem `quedaDeConcordanciaTolerada`

Vale **1**, e o número é contagem de casos, não de pontos. Origem: um caso, o
`bom-01`, virou de decisão entre repetições do mesmo texto — e virou nas duas
configurações, o que mostra que a instabilidade não é efeito da amostragem. Um
caso de oscilação observada, um caso tolerado. `erroCriticoPerdidoMaximo` e
`regressoesToleradas` continuam em 0: são o que não depende de calibragem fina.

### O que continua sem medida

- **A qualidade do escritor.** A fiação dele foi provada em 07/12
  (`evals/saidas/escritor.md`, 4 casos, 1 execução), mas rodou sem `--juiz`:
  existe prova de que o laço roda, não de que o texto é bom. Os 803 testes usam
  cliente falso e não tocam a rede. `scripts/medir-escritor.ts` nunca rodou.
- **`ruim-01`** em qualquer configuração.
- **Os dois casos graves sem amostragem**, por cota.
<!-- /MEDIDA-DO-JUIZ -->
