# Pesquisa e decisões do Casa Cheia

Tudo o que foi pesquisado e decidido antes da primeira linha de código, escrito
em 05/12/2026. A raiz do repositório guarda o material de construção
(`README.md`, `COMECE-AQUI.md`, `prompt-lovable-front.md`, configuração); aqui
fica o porquê de cada escolha.

**As etiquetas de evidência são parte do método, não enfeite.** Cada afirmação
carrega como ela foi conhecida: `[FATO]` e `[FATO-IFOOD]` para o que tem fonte
pública, `[FICTÍCIO]` para os números da premissa de partida, `[OBS-ANA]` para o
que foi observado no app, `[INFERÊNCIA]` e `[HIPÓTESE]` para o que foi deduzido,
e `[LACUNA]` para o que não foi possível confirmar. Quem ler pode conferir cada
uma. Quem escrever depois mantém a etiqueta.

## O que cada documento responde

| Documento | A pergunta que ele responde |
|---|---|
| [`pesquisa-comer-fora-discover-define.md`](pesquisa-comer-fora-discover-define.md) | Para quem é e qual é o problema. Discover e Define completos, com as fontes públicas, o que cada uma sustenta e o que ficou sem fonte |
| [`validacao-3B3-indicadores.md`](validacao-3B3-indicadores.md) | Quais indicadores servem para dizer se um benefício de salão funcionou. Testa uma hipótese específica da pesquisa, a 3B.3 |
| [`escopo-mvp-casa-cheia.md`](escopo-mvp-casa-cheia.md) | O que entra e o que fica de fora do MVP, e por quê. Congelado em 05/12 |
| [`revisao-gargalos-escopo.md`](revisao-gargalos-escopo.md) | O que pode dar errado. Doze gargalos do mais grave ao menos grave, cada um com o custo de tratar e o custo de ignorar |
| [`stack-recomendada.md`](stack-recomendada.md) | Com quais ferramentas se constrói, quanto custa e como a chave e o crédito ficam protegidos |
| [`proposta-controle-acoes-mcp-visao.md`](proposta-controle-acoes-mcp-visao.md) | Como medir sem grupo de controle de verdade, o que o produto manda o dono fazer, e por que o MCP entra com três ferramentas de leitura |
| [`spec-implementacao-casa-cheia.md`](spec-implementacao-casa-cheia.md) | Como construir. Doze blocos, schema, assinaturas, invariantes. Manda na construção |
| [`proposta-tdd-casa-cheia.md`](proposta-tdd-casa-cheia.md) | Por que o teste vem antes e como o laço vermelho-verde roda, bloco a bloco |
| [`testes-automatizados-casa-cheia.md`](testes-automatizados-casa-cheia.md) | Cada teste que precisa existir, com nome de arquivo, o que prova e **o que deixa de fora** |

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
