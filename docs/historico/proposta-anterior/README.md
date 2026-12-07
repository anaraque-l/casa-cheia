# A proposta anterior: o registro do primeiro caminho

Os documentos desta pasta descrevem o **primeiro desenho** do Casa Cheia, de 05/12/2026: um
copiloto de salão que media se o display do Comer Fora funcionava sorteando **turnos** em pares.
Esse desenho foi substituído no mesmo dia pela proposta escolhida, **a semana do Comer Fora**,
descrita em [`../decisao-final.md`](../../produto/decisao-final.md).

Eles ficam aqui como registro do processo, e não como especificação. Quem quer saber o que o
produto faz hoje lê a [`../decisao-final.md`](../../produto/decisao-final.md) e a
[`../spec-implementacao-casa-cheia.md`](../../engenharia/spec-implementacao-casa-cheia.md).

## O que era

- **A pergunta motriz era "vale a pena?"**: o dono tirava o display em metade dos turnos, o motor
  comparava os pares e devolvia o efeito com intervalo por permutação e efeito mínimo detectável.
- **A IA explicava** o resultado do teste. Não preparava ação.
- **A foto do cardápio e a do fechamento de caixa** entraram no escopo e foram cortadas em
  05/12/2026. O motivo não foi custo: com a imagem inteira indo ao modelo, a frase "a IA nunca
  recebe dado pessoal" dependia de um recorte acertar. Sem foto, ela virou regra de código.
- **O servidor MCP** de leitura, para que os assistentes do restaurante lessem os números do motor
  como fonte única, foi desenhado e cortado em 05/12/2026.

## Por que foi substituída

| Critério | Anterior: sorteio de turnos | Escolhida: semana do Comer Fora |
|---|---|---|
| Uso depois de 30 dias | Acaba quando o teste fecha | Toda segunda tem ação nova |
| Pergunta motriz | "Vale a pena?" | "O que fazer pra encher o salão?" |
| Efeito no Comer Fora | Pede tirar o display em metade dos turnos | Mais cupom, cartela e peça no salão |
| Trabalho do dono | Trocar display e contar turnos | Aprovar três ações |
| Papel da IA | Explica o resultado | Lê as métricas e prepara a ação, com travas |

A tabela completa, com força da prova e risco de entrega, está na §7 da
[`../decisao-final.md`](../../produto/decisao-final.md).

## O que sobreviveu

- O **motor determinístico** e a regra de que a IA não escreve número.
- O **sorteio de turnos**, como módulo opcional (`lib/motor/pareado.ts`, `lib/motor/emd.ts`): é o
  único jeito de medir o display na mesa, que não dá para sortear por cliente. Está em espera desde
  06/12/2026.
- A disciplina de etiquetar cada afirmação (`[FATO]`, `[INFERÊNCIA]`, `[LACUNA]`).

## Os documentos

| Documento | O que registra |
|---|---|
| [`escopo-mvp-casa-cheia.md`](escopo-mvp-casa-cheia.md) | Escopo do copiloto de salão |
| [`revisao-gargalos-escopo.md`](revisao-gargalos-escopo.md) | O corte de escopo: o que saiu e por quê |
| [`proposta-controle-acoes-mcp-visao.md`](proposta-controle-acoes-mcp-visao.md) | Controle de ações, MCP e foto, avaliados e descartados |
| [`stack-recomendada.md`](stack-recomendada.md) | A primeira escolha de stack |
| [`proposta-tdd-casa-cheia.md`](proposta-tdd-casa-cheia.md) | A estratégia de testes do primeiro desenho |
| [`testes-automatizados-casa-cheia.md`](testes-automatizados-casa-cheia.md) | A lista de testes daquele desenho; alguns arquivos citados não existem mais |
| [`BACKEND_DESIGN_REVIEW.md`](BACKEND_DESIGN_REVIEW.md) | Revisão do backend e das divergências de contrato com o front |
| [`prompt-lovable-front.md`](prompt-lovable-front.md) | O prompt do front daquele desenho |
| [`prompt-lovable-padrao-visual.md`](prompt-lovable-padrao-visual.md) | O padrão visual pedido ao front |
