# Pesquisa e decisões do Casa Cheia

Índice dos documentos de pesquisa e de decisão, todos na pasta `docs/`. Eles guardam o porquê de
cada escolha; o produto em si está no [`README.md`](README.md).

A documentação está dividida em duas partes:

- **A proposta escolhida, a semana do Comer Fora:** o que está construído, completa, na ordem do
  Double Diamond.
- **A proposta anterior, o copiloto de salão:** o primeiro desenho, substituído em 05/12/2026,
  guardado como registro do processo em [`docs/proposta-anterior/`](docs/proposta-anterior/README.md).

**As etiquetas de evidência são parte do método, não enfeite.** Cada afirmação carrega como ela foi
conhecida: `[FATO]` e `[FATO-IFOOD]` para o que tem fonte pública, `[FICTÍCIO]` para os números da
premissa de partida, `[OBS-ANA]` para o que foi observado no app, `[INFERÊNCIA]` e `[HIPÓTESE]` para
o que foi deduzido, `[CÓDIGO]` e `[SIMULAÇÃO]` para o que foi conferido no repositório ou por conta
reproduzível, e `[LACUNA]` para o que não foi possível confirmar. Quem escrever depois mantém a
etiqueta.

## A proposta escolhida: a semana do Comer Fora

| Fase | Documento | A pergunta que ele responde |
|---|---|---|
| Todas | [`docs/double-diamond.md`](docs/double-diamond.md) | Como o produto saiu do problema e chegou ao link: Discover, Define, Develop e Deliver, com o que foi descartado |
| Discover e Define | [`docs/pesquisa-comer-fora-discover-define.md`](docs/pesquisa-comer-fora-discover-define.md) | Para quem é e qual é o problema, com as fontes públicas, o que cada uma sustenta e o que ficou sem fonte |
| Discover | [`docs/validacao-3B3-indicadores.md`](docs/validacao-3B3-indicadores.md) | Quais indicadores dizem se um benefício de salão funcionou. Testa a hipótese 3B.3 contra 16 fontes |
| Develop | [`docs/decisao-final.md`](docs/decisao-final.md) | O que o produto é, por que ganhou do desenho anterior, as travas e os riscos declarados |
| Develop | [`public/proposta-final.html`](public/proposta-final.html) | A tela de referência da decisão |
| Deliver | [`docs/spec-implementacao-casa-cheia.md`](docs/spec-implementacao-casa-cheia.md) | Como construir: blocos, schema, assinaturas, invariantes. Manda na construção |
| Deliver | [`docs/spec-api-conexao-comer-fora.md`](docs/spec-api-conexao-comer-fora.md) | Como o cartão aprovado fecha o laço com o Comer Fora: as rotas, a idempotência, a assinatura e o que é simulado |
| Deliver | [`docs/metricas-de-sucesso.md`](docs/metricas-de-sucesso.md) | Como medir o sucesso: a norte, a métrica do case, a prova do negócio, os contrapesos, os dados e a LGPD |
| Deliver | [`docs/avaliacao-do-texto.md`](docs/avaliacao-do-texto.md) | Se o texto da semana é bom para o dono ler: a régua do juiz, as notas e o que a nota não prova |

Na raiz, fora de `docs/`:

| Documento | O que é |
|---|---|
| [`descricao-do-produto-casa-cheia.md`](descricao-do-produto-casa-cheia.md) | O produto descrito para quem não vai ler código |
| [`design-system-casa-cheia.md`](design-system-casa-cheia.md) | Cores, tipografia, componentes e tom |
| [`avaliacao-do-case.md`](avaliacao-do-case.md) | O produto contra os critérios de avaliação do case |
| [`COMECE-AQUI.md`](COMECE-AQUI.md) | Guia de quem chega para construir |

## A proposta anterior: o copiloto de salão

Registro do primeiro desenho, que media o display sorteando turnos. O que ele era, por que foi
substituído e o que sobreviveu estão em [`docs/proposta-anterior/README.md`](docs/proposta-anterior/README.md).

| Documento | O que registra |
|---|---|
| [`escopo-mvp-casa-cheia.md`](docs/proposta-anterior/escopo-mvp-casa-cheia.md) | O escopo do copiloto de salão |
| [`revisao-gargalos-escopo.md`](docs/proposta-anterior/revisao-gargalos-escopo.md) | Doze gargalos e o corte de escopo |
| [`proposta-controle-acoes-mcp-visao.md`](docs/proposta-anterior/proposta-controle-acoes-mcp-visao.md) | Sorteio de turnos, cartão de ação, MCP e foto |
| [`stack-recomendada.md`](docs/proposta-anterior/stack-recomendada.md) | A primeira escolha de stack |
| [`proposta-tdd-casa-cheia.md`](docs/proposta-anterior/proposta-tdd-casa-cheia.md) | A estratégia de testes daquele desenho |
| [`testes-automatizados-casa-cheia.md`](docs/proposta-anterior/testes-automatizados-casa-cheia.md) | A lista de testes daquele desenho |
| [`BACKEND_DESIGN_REVIEW.md`](docs/proposta-anterior/BACKEND_DESIGN_REVIEW.md) | A revisão do backend e do contrato com o front |
| [`prompt-lovable-front.md`](docs/proposta-anterior/prompt-lovable-front.md) | O prompt do front |
| [`prompt-lovable-padrao-visual.md`](docs/proposta-anterior/prompt-lovable-padrao-visual.md) | O padrão visual pedido ao front |

## Em que ordem ler

**Para entender o produto:** o `double-diamond.md`, depois a `decisao-final.md`. Quem quer as
fontes desce para a pesquisa e a validação dos indicadores.

**Para avaliar o negócio:** as `metricas-de-sucesso.md`, depois a §6 do `README.md`.

**Para construir:** a spec primeiro, porque é ela que manda. Os testes estão em `tests/`, por área.

**Para entender uma escolha que o código não conta:** a `decisao-final.md`, §7, e o README da
proposta anterior.
