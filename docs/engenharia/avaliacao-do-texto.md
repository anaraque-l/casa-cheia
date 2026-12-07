# Avaliação do texto da semana

A trava de números e o revisor respondem se o texto é **seguro**. Este documento responde a outra
pergunta: o texto é **bom** para o dono ler? E diz com franqueza até onde essa resposta vai.

**Todos os números aqui são sintéticos.** Saem de `scripts/avaliar-textos.ts`, rodado sobre as cinco
casas de exemplo (bistrô, café, cantina, pizzaria e a casa nova), que são geradas com semente fixa.
Nenhum dado vem de restaurante real nem do iFood.

## A régua

Um segundo modelo, o juiz, lê o texto com os números do motor ao lado e dá nota de 0 a 10 em cinco
critérios. A régua está em [`lib/agente/juiz.ts`](../../lib/agente/juiz.ts).

| Critério | A pergunta |
|---|---|
| `clareza` | O dono entende na primeira leitura, sem fração nem decimal para decifrar? |
| `acao_concreta` | Cada cartão diz quem faz, onde e quando, nesta semana? |
| `numeros_honestos` | O número está explicado em palavras e respeita a confiança (medido, estimado, contado)? |
| `tom_do_dono` | Fala com "você", como quem trabalha junto, sem tom de relatório ou de vendedor? |
| `sem_promessa_nem_jargao` | Nenhuma promessa e nenhum termo interno? |

**A aprovação é calculada no código, não pelo juiz:** média 9 ou mais e nenhum critério abaixo de 8
(`LIMITE_DO_JUIZ`). O juiz só dá as notas e as correções.

O juiz não vê a origem do texto. Ele recebe o texto já com os números no lugar e não sabe se veio do
modelo ou do texto reserva.

## As três rodadas

Juiz: o modelo mais forte disponível. Escritores: o reserva (texto fixo), o modelo pequeno e o modelo
médio, com e sem o laço do juiz. A nota de cada linha é a média das cinco casas.

| Rodada | O que mudou | Escritor | Média | Pior critério |
|---|---|---|---|---|
| v5 | Ponto de partida | Reserva | 4,5 | — |
| v5 | | Modelo pequeno | 5,6 | — |
| v5 | | Modelo médio | 6,2 | — |
| v6 | Prompt com frase curta, proporção em palavras, sem jargão de marketing | Reserva | 4,9 | — |
| v6 | | Modelo pequeno | 6,6 | — |
| v6 | | Modelo médio | 7,0 | — |
| v6 | | Modelo médio + juiz | 7,4 | — |
| v7 | Diagnóstico com uma ideia, "de cada 10", fechamento único nos cartões | Modelo pequeno + juiz | 7,4 | 4 |
| v7 | | Modelo médio + juiz | **8,4** | 6 |

Na v7 com o modelo médio e o juiz, por critério: clareza 7,2; ação concreta 8,2; números honestos 8,2;
tom do dono 8,6; sem promessa nem jargão 10,0. **Uma casa de cinco passou na régua**, a pizzaria, com
9,4. O texto reserva foi reescrito depois da última rodada e ainda não tem nota nova.

**O que ainda separa o texto da régua:** frase longa com duas ideias, que derruba a clareza, e o
cartão de horários da cantina, onde o texto ainda explica o horário fraco de um jeito difícil de seguir.

### O texto que está no ar, e a v8

O texto das casas de exemplo foi gerado com a v7, o modelo médio e o juiz. O limite de uso da API
acabou no meio da geração. Ficaram com texto do modelo o bistrô (8,2, pior critério 6) e o café (7,2,
pior critério 5). A cantina e a pizzaria ficaram com o texto reserva, que passa pelas mesmas travas.
Nenhum chegou a 9.

A v8 ataca o que o juiz repetiu nessas notas:

- o diagnóstico abre pelo recado de maior peso, em uma ou duas frases curtas;
- o cartão de troca do benefício usa uma medida só, a meta em "de cada 10", sem "um quarto" ao lado;
- o cartão fecha dizendo o que acontece quando o dono aceita, e não "se fizer sentido";
- dois cartões não pedem a mesma coisa ao garçom;
- a mensagem ao cliente perto do prêmio vem com o conteúdo sugerido.

O texto reserva seguiu as mesmas regras. **A v8 ainda não tem nota:** ela depende de a API voltar.

## A escolha do modelo, e o custo

**Desde 07/12/2026 o provedor é o Gemini, na camada gratuita**, porque o crédito da Anthropic acabou.
Escritor `gemini-2.5-flash`, juiz `gemini-3.5-flash`. A escolha foi medida na máquina, na semana do Café
de exemplo (dados sintéticos): o 2.5 Flash escreveu em cerca de 2 segundos e passou nas travas; o 3.5
Flash levou cerca de 25 segundos, porque raciocina antes, e ficou para o juiz, que roda fora da tela. O
Pro não entra na camada gratuita. As notas da tabela acima ainda não foram refeitas com o Gemini.

Nas rodadas acima, com o Claude: escritor o modelo médio, juiz o modelo mais forte. As casas de
exemplo têm **o texto pré-calculado uma vez por semana**, fora da tela. A casa nova criada no link chama
o modelo uma vez, atrás do limite de escritas do link, com tempo limite de 20 segundos e o reserva se
ele falhar. O que gastou o crédito da API não foi a semana das casas: foram as rodadas de avaliação,
com várias versões do prompt, vários escritores e o juiz mais forte lendo cada texto, todas no mesmo
dia. Por isso a avaliação agora roda uma vez por casa, a não ser que se peça mais com `--vezes`.

O modelo é variável de ambiente (`MODELO_AGENTE` e `MODELO_JUIZ`), e o provedor sai do nome dele: um
modelo `gemini-…` usa o Gemini, os outros a Anthropic. Trocar de provedor não pede código novo. As
notas das rodadas acima são do Claude; com outro modelo, elas valem só depois de rodar de novo.

Cada chamada fica registrada na tabela `ai_runs`, com o agente, o modelo, a versão do prompt, a
latência e o status. O README explica em "Observabilidade do agente".

## O que esta nota não prova

- **O juiz é um substituto, não o dono.** A nota mede o quanto o texto segue a régua que nós
  escrevemos. Se a régua estiver errada, a nota sobe e o dono continua sem entender.
- **Há ruído entre chamadas.** O mesmo texto julgado duas vezes pode variar alguns décimos. Com cinco
  casas, uma diferença menor que meio ponto entre escritores não deve ser lida como melhora.
- **O juiz e o escritor são da mesma família de modelos.** Isso pode favorecer o texto do modelo. O
  reserva, que não é do modelo, tirou a menor nota, e isso é coerente com o esperado, mas não descarta
  o viés.
- **Nota alta não é efeito no restaurante.** O texto ser claro não diz se o dono aceita o cartão, nem
  se a ação muda o movimento.

## Como provar de verdade

1. **Teste com pessoas.** Mostrar o mesmo cartão em duas versões, a de nota alta e a de nota baixa, para
   donos ou gerentes de restaurante, e perguntar o que fariam esta semana. A medida é se a pessoa diz
   a ação certa, sem ajuda.
2. **Piloto.** Com restaurantes reais, medir a taxa de aceite dos cartões e a avaliação da semana que o
   próprio dono dá na tela. Esses dois números já são gravados pelo produto.
3. **Juiz calibrado pelo dono.** Quando houver avaliações reais, comparar a nota do juiz com a do dono.
   Se não andarem juntas, a régua muda.

## Como rodar

```bash
npx tsx --env-file=.env.local scripts/avaliar-textos.ts --escritores <modelo>,<modelo>+juiz --juiz <modelo>
```

`<modelo>+juiz` roda o escritor com o laço do juiz. O script não grava texto nenhum na semana das
casas. Ele só registra as execuções na `ai_runs`, com origem `avaliacao`, e imprime a tabela.
