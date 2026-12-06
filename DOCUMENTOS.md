# Pesquisa e decisões do Casa Cheia

Índice dos documentos de pesquisa e de decisão, todos na pasta `docs/`,
escritos em 05/12/2026. Eles guardam o porquê de cada escolha; o material de
construção é o `README.md`, o `COMECE-AQUI.md` e o `prompt-lovable-front.md`.

**As etiquetas de evidência são parte do método, não enfeite.** Cada afirmação
carrega como ela foi conhecida: `[FATO]` e `[FATO-IFOOD]` para o que tem fonte
pública, `[FICTÍCIO]` para os números da premissa de partida, `[OBS-ANA]` para o
que foi observado no app, `[INFERÊNCIA]` e `[HIPÓTESE]` para o que foi deduzido,
e `[LACUNA]` para o que não foi possível confirmar. Quem ler pode conferir cada
uma. Quem escrever depois mantém a etiqueta.

## O que cada documento responde

| Documento | A pergunta que ele responde |
|---|---|
| [`docs/pesquisa-comer-fora-discover-define.md`](docs/pesquisa-comer-fora-discover-define.md) | Para quem é e qual é o problema. Discover e Define completos, com as fontes públicas, o que cada uma sustenta e o que ficou sem fonte |
| [`docs/validacao-3B3-indicadores.md`](docs/validacao-3B3-indicadores.md) | Quais indicadores servem para dizer se um benefício de salão funcionou. Testa uma hipótese específica da pesquisa, a 3B.3 |
| [`docs/escopo-mvp-casa-cheia.md`](docs/escopo-mvp-casa-cheia.md) | O que entra e o que fica de fora do MVP, e por quê. Congelado em 05/12 |
| [`docs/revisao-gargalos-escopo.md`](docs/revisao-gargalos-escopo.md) | O que pode dar errado. Doze gargalos do mais grave ao menos grave, cada um com o custo de tratar e o custo de ignorar |
| [`docs/stack-recomendada.md`](docs/stack-recomendada.md) | Com quais ferramentas se constrói, quanto custa e como a chave e o crédito ficam protegidos |
| [`docs/proposta-controle-acoes-mcp-visao.md`](docs/proposta-controle-acoes-mcp-visao.md) | Como medir sem grupo de controle de verdade, o que o produto manda o dono fazer, e por que o MCP entra com três ferramentas de leitura |
| [`docs/spec-implementacao-casa-cheia.md`](docs/spec-implementacao-casa-cheia.md) | Como construir. Doze blocos, schema, assinaturas, invariantes. Manda na construção |
| [`docs/proposta-tdd-casa-cheia.md`](docs/proposta-tdd-casa-cheia.md) | Por que o teste vem antes e como o laço vermelho-verde roda, bloco a bloco |
| [`docs/testes-automatizados-casa-cheia.md`](docs/testes-automatizados-casa-cheia.md) | Cada teste que precisa existir, com nome de arquivo, o que prova e **o que deixa de fora** |
| [`docs/avaliacao-do-texto.md`](docs/avaliacao-do-texto.md) | Se o texto da semana é bom para o dono ler: a régua do juiz, as notas por rodada e o que a nota não prova |

## Em que ordem ler

**Para entender o produto** (4 documentos, nesta ordem): a pesquisa dá o
problema e a pessoa; a validação dos indicadores mostra como a medição foi
checada; o escopo diz o que virou MVP; a revisão de gargalos diz o que ainda
dói.

**Para construir**: a spec primeiro, porque é ela que manda — o escopo é a base
dela e os dois não repetem regra um do outro. Depois a proposta de TDD, que
explica o laço, e a lista de testes, que é o que se escreve antes de cada
função. A stack entra quando chegar a hora de instalar, deployar ou mexer na
chave.

**Para discutir uma decisão**: a proposta de controle, ações e MCP guarda o
raciocínio de três escolhas que ninguém adivinha pelo código — o sorteio de
turnos no lugar de um grupo de controle, o cartão de ação, e por que só três
ferramentas de leitura entram no MCP.
