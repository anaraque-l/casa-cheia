# Documentação do Casa Cheia

Aqui fica o porquê de cada escolha. O produto, a demonstração e como rodar estão no
[`README.md`](../README.md) da raiz.

## Como a pasta está organizada

```
docs/
├── README.md         este índice
├── pesquisa/         Discover e Define: para quem é, qual é o problema, quais indicadores servem
├── produto/          Develop: o que o produto é, como se mede o sucesso, a descrição e o design system
├── engenharia/       Deliver: a spec que manda na construção, a avaliação do texto e a auditoria técnica
└── historico/        registro do processo, que não vale mais como especificação
    └── proposta-anterior/   o primeiro desenho, o copiloto de salão, substituído em 05/12/2026
```

**Regra:** o que está em `pesquisa/`, `produto/` e `engenharia/` descreve o produto como ele é. O que
está em `historico/` foi verdade num momento e fica como registro; quando um documento de `historico/`
contradiz um dos outros, vale o outro.

**As etiquetas de evidência são parte do método, não enfeite.** Cada afirmação carrega como ela foi
conhecida: `[FATO]` e `[FATO-IFOOD]` para o que tem fonte pública, `[FICTÍCIO]` para os números da
premissa de partida, `[OBS-ANA]` para o que foi observado no app, `[INFERÊNCIA]` e `[HIPÓTESE]` para
o que foi deduzido, `[CÓDIGO]` e `[SIMULAÇÃO]` para o que foi conferido no repositório ou por conta
reproduzível, e `[LACUNA]` para o que não foi possível confirmar. Quem escrever depois mantém a
etiqueta.

## `pesquisa/` — Discover e Define

| Documento | A pergunta que ele responde |
|---|---|
| [`double-diamond.md`](pesquisa/double-diamond.md) | Como o produto saiu do problema e chegou ao link: Discover, Define, Develop e Deliver, com o que foi descartado. **Comece por ele** |
| [`pesquisa-comer-fora-discover-define.md`](pesquisa/pesquisa-comer-fora-discover-define.md) | Para quem é e qual é o problema, com as fontes públicas, o que cada uma sustenta e o que ficou sem fonte |
| [`validacao-3B3-indicadores.md`](pesquisa/validacao-3B3-indicadores.md) | Quais indicadores dizem se um benefício de salão funcionou. Testa a hipótese 3B.3 contra 16 fontes |

## `produto/` — Develop

| Documento | A pergunta que ele responde |
|---|---|
| [`decisao-final.md`](produto/decisao-final.md) | O que o produto é, por que ganhou do desenho anterior, as travas e os riscos declarados |
| [`metricas-de-sucesso.md`](produto/metricas-de-sucesso.md) | Como medir o sucesso: a norte, a métrica do case, a prova do negócio, os contrapesos, os dados e a LGPD |
| [`descricao-do-produto-casa-cheia.md`](produto/descricao-do-produto-casa-cheia.md) | O produto descrito para quem não vai ler código |
| [`design-system-casa-cheia.md`](produto/design-system-casa-cheia.md) | Cores, tipografia, componentes e tom. Os tokens moram em `estilos/tokens.css` |
| [`public/proposta-final.html`](../public/proposta-final.html) | A tela de referência da decisão. Fica em `public/` porque é servida pelo próprio app |

## `engenharia/` — Deliver

| Documento | A pergunta que ele responde |
|---|---|
| [`spec-implementacao-casa-cheia.md`](engenharia/spec-implementacao-casa-cheia.md) | Como construir: blocos, schema, assinaturas, invariantes. **Manda na construção** |
| [`avaliacao-do-texto.md`](engenharia/avaliacao-do-texto.md) | Se o texto da semana é bom para o dono ler: a régua do juiz, as notas e o que a nota não prova |
| [`auditoria-tecnica-2026-12-07.md`](engenharia/auditoria-tecnica-2026-12-07.md) | O que estava provado e o que estava só escrito em 07/12/2026, e as prioridades que saíram disso |
| [`../evals/README.md`](../evals/README.md) | O dataset de avaliação, o gabarito do juiz e o placar de regressão |

## `historico/` — registro do processo

| Documento | O que registra |
|---|---|
| [`configuracao-inicial.md`](historico/configuracao-inicial.md) | A lista de contas, chaves e variáveis de 05/12/2026 (antigo `COMECE-AQUI.md`). O provedor do modelo mudou depois; o estado atual está no README, §8 |
| [`avaliacao-do-case.md`](historico/avaliacao-do-case.md) | Nota interna do produto contra os cinco critérios do briefing, medida em 05/12/2026 |
| [`proposta-anterior/`](historico/proposta-anterior/README.md) | O primeiro desenho, que media o display sorteando turnos: o que era, por que foi substituído e o que sobreviveu |

Os documentos da proposta anterior:

| Documento | O que registra |
|---|---|
| [`escopo-mvp-casa-cheia.md`](historico/proposta-anterior/escopo-mvp-casa-cheia.md) | O escopo do copiloto de salão |
| [`revisao-gargalos-escopo.md`](historico/proposta-anterior/revisao-gargalos-escopo.md) | Doze gargalos e o corte de escopo |
| [`proposta-controle-acoes-mcp-visao.md`](historico/proposta-anterior/proposta-controle-acoes-mcp-visao.md) | Sorteio de turnos, cartão de ação, MCP e foto |
| [`stack-recomendada.md`](historico/proposta-anterior/stack-recomendada.md) | A primeira escolha de stack |
| [`proposta-tdd-casa-cheia.md`](historico/proposta-anterior/proposta-tdd-casa-cheia.md) | A estratégia de testes daquele desenho |
| [`testes-automatizados-casa-cheia.md`](historico/proposta-anterior/testes-automatizados-casa-cheia.md) | A lista de testes daquele desenho |
| [`BACKEND_DESIGN_REVIEW.md`](historico/proposta-anterior/BACKEND_DESIGN_REVIEW.md) | A revisão do backend e do contrato com o front |
| [`prompt-lovable-front.md`](historico/proposta-anterior/prompt-lovable-front.md) | O prompt do front |
| [`prompt-lovable-padrao-visual.md`](historico/proposta-anterior/prompt-lovable-padrao-visual.md) | O padrão visual pedido ao front |

## Em que ordem ler

**Para entender o produto:** `pesquisa/double-diamond.md`, depois `produto/decisao-final.md`. Quem quer
as fontes desce para a pesquisa e a validação dos indicadores.

**Para avaliar o negócio:** `produto/metricas-de-sucesso.md`, depois a §6 do
[`README.md`](../README.md#6-visão-de-negócio).

**Para construir:** `engenharia/spec-implementacao-casa-cheia.md` primeiro, porque é ela que manda.
Depois a seção [Estrutura do repositório](../README.md#estrutura-do-repositório) do README. Os testes
estão em `tests/`, separados pela mesma área do código que testam.

**Para entender uma escolha que o código não conta:** `produto/decisao-final.md`, §7, e o README da
proposta anterior.
