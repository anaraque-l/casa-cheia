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

## O ruído do juiz, medido

<!-- MEDIDA-DO-JUIZ -->
Medição em andamento no dia 07/12/2026. Até esta seção trazer número e data,
`placar.json` fica com `juiz: null` e a comparação não cobra nada do juiz.
<!-- /MEDIDA-DO-JUIZ -->
