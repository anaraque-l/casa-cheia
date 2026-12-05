# Casa Cheia

**"Quanta gente nova o Comer Fora trouxe para o meu salão — em reais, e com que margem de erro."**

Protótipo de case para o processo seletivo **iFood GenAI 2027, trilha AI Builder**. Não é produto
oficial do iFood. Opção 2 do briefing: o restaurante que ganha.

---

> ## ▶︎ Demonstração ao vivo
>
> # `<link a publicar>`
>
> **Como ler o resultado**, dentro do app: `<link>/metodo`
> **O que este produto não sabe**, dentro do app: `<link>/limites`
>
> Abre sem login e sem e-mail, em dez restaurantes de exemplo já com histórico.
> Se o link estiver fora do ar, a seção [Como rodar](#como-rodar) sobe tudo em três comandos.

<!-- PRINTS DA DEMO: inserir aqui 2 ou 3 imagens — leitura conclusiva, leitura inconclusiva, cartão de ação -->

**Estado em 05/12/2026.** O esqueleto está em pé e a construção começa nos doze blocos da spec. O que
está no ar hoje é a página vazia com o rodapé de dados sintéticos. **Nada neste README descreve tela
que já funciona** — descreve o produto que os doze blocos constroem até o congelamento de
**07/12/2026**. A tabela de [Estado da construção](#estado-da-construção) diz, bloco a bloco, o que
mudou.

**Todos os dados são sintéticos.** Nenhum número vem de restaurante real, nenhum vem do iFood, e não
há dado pessoal em lugar nenhum do banco. O produto demonstra o método; ele não prova o efeito.

---

## Como avaliar isto em cinco minutos

O briefing pede cinco coisas. Aqui está onde cada uma está respondida, em ordem de leitura.

| O que você quer ver | Onde está | Em uma frase |
|---|---|---|
| **Diagnóstico do problema** | [§1](#1-o-problema) e [§2](#2-a-pesquisa) | 80% não divulgam, e nós não fingimos saber por quê: cada hipótese tem o número que a testa |
| **Solução funcionando** | O link acima, e [§3](#3-a-resposta) | Perfil → leitura → cartão de ação → material de salão, em ciclos semanais |
| **Profundidade da construção** | [§5](#5-a-medição-é-o-produto) e [§7](#7-como-isto-foi-construído) | Inferência por permutação, calibragem do próprio estimador, e uma trava que barra número inventado |
| **Visão de negócio** | [§6](#6-visão-de-negócio) | A métrica do produto é a retenção no 5º mês, que é a mensalidade que o restaurante decide pagar de novo |
| **Domínio da solução** | [§9](#9-o-que-este-produto-não-sabe) e [`DOCUMENTOS.md`](DOCUMENTOS.md) | Toda afirmação carrega como foi conhecida, e as lacunas estão nomeadas |

**Se você só tem um minuto:** abra o link e procure uma leitura que diga *"inconclusivo, faltam N dias
de contagem"*. Um painel sempre mostra um número. Este prefere calar a boca.

---

## 1. O problema

O desafio escolhido é a **opção 2**: fazer o dono do restaurante entrar, divulgar no salão e ter mais
retorno com isso.

Os números de partida do briefing são **fictícios**, e estão marcados como tal em todo o repositório.
Eles não provam nada; eles dizem o que o iFood quer discutir.

| Número de partida | Rótulo |
|---|---|
| Só **20%** dos parceiros ativos divulgam o Comer Fora no salão | `[FICTÍCIO]` |
| **75%** dos 400 mil parceiros são só delivery | `[FICTÍCIO]` |
| Meta de **2,5 → 5 milhões** de usuários ativos até 2028 | `[FICTÍCIO]` |

O que **não** é fictício, e sustenta o diagnóstico:

- A margem do setor é apertada, e o que derruba a casa é o cliente que falta. Entre as casas com
  prejuízo em abril de 2024, **73%** apontaram queda nas vendas e **65%** redução do número de
  clientes, contra **38%** que apontaram o custo de alimentos. `[FATO 🇧🇷, 2.072 associados da Abrasel]`
- O Comer Fora **não ganha dinheiro com a reserva**. Segundo o CEO, o iFood cobra só uma mensalidade.
  `[FATO-IFOOD]` Então o produto só sobrevive se o restaurante **ficar**.
- A IA que o iFood já entrega ao parceiro — Toqan e iFood IA, anunciadas no iFood Move de 16 e
  17/09/2026 — é voltada ao delivery. Nenhuma fonte pública as liga ao salão. `[FATO-IFOOD]`
- A orientação de medição disponível ao parceiro é **"antes vs depois"**. `[FATO-IFOOD]`

### A pergunta que o diagnóstico realmente responde

A leitura fácil é "falta material de divulgação". A nossa é outra, e é a tese deste case:

> **O dono não divulga porque não consegue provar que funciona — e o jeito que hoje ele é orientado a
> medir, antes vs depois, é exatamente o que não prova nada.** Antes e depois não separa o efeito do
> benefício de chuva, de estação, de feriado ou de dia de pagamento. Quem mede assim vê um número que
> sobe e não sabe se foi ele. Na dúvida, não investe de novo.

**Por que 80% não divulgam? Não sabemos.** Essa é a pergunta que a pesquisa não fechou, e o produto
não finge que fechou. Cada hipótese tem a funcionalidade que a testa e o número que a mede:

| Hipótese | O que o produto faz | Como mede |
|---|---|---|
| **H1 · falta material** | Display de mesa com QR, frase do garçom e tira do garçom, gerados a partir do perfil | Check-ins por QR por turno, contra os turnos sem o kit |
| **H2 · o dono não vê retorno** | Sorteio de turnos em pares, com intervalo e efeito mínimo detectável | Primeiras visitas a mais, convertidas em margem incremental |
| **H3 · a equipe não engaja** | Tira do garçom com os turnos sorteados marcados; um toque no fim do turno | Taxa de cumprimento do sorteio, por turno |
| **H4 · o custo assusta** | Cartão de ação com "quanto custa" antes de aplicar; canibalização medida depois | Margem incremental mediana, que é a contrametrica do produto |
| **H5 · desconfia de divulgar o iFood na própria casa** | O material vende a cartela do restaurante, não o desconto | Abandono por passo do ciclo semanal |

**Para quem é:** o **dono de restaurante independente com salão, já parceiro do iFood**. Secundários:
o cliente sentado à mesa, que lê o QR, e o garçom — que é quem de fato orienta o cliente, e por isso a
frase dele é a peça central do material, não o cartaz.

---

## 2. A pesquisa

Discover e Define do Double Diamond, completos, em
[`docs/pesquisa-comer-fora-discover-define.md`](docs/pesquisa-comer-fora-discover-define.md).

**O método é a etiqueta.** Cada afirmação carrega como ela foi conhecida, e quem lê pode conferir uma
por uma:

`[FATO]` fonte pública · `[FATO-IFOOD]` declaração do próprio iFood · `[FICTÍCIO]` número de partida
do briefing · `[OBS-ANA]` observado por mim no app, com data · `[INFERÊNCIA]` deduzido · `[HIPÓTESE]`
suposto, a validar · `[LACUNA]` **não foi possível confirmar**

| O que foi pesquisado | O que trouxe |
|---|---|
| **Linha do tempo do Comer Fora** | Anúncio em 29/04/2026, compra da Get In, reserva em SP em 10/06, expansão para mais de 50 cidades e investimento na Tagme em 16–17/09 `[FATO]` |
| **Literatura de escolha de restaurante** 🇧🇷 | Revisão em *Food Research International* (2024) e o estudo de contexto em *CBTH* (2026): a ocasião muda o critério de escolha `[FATO 🇧🇷]` |
| **Saúde financeira do setor** 🇧🇷 | Abrasel: o que derruba a casa é o cliente que falta, não o custo do insumo `[FATO 🇧🇷]` |
| **Quais indicadores dizem que uma promoção funcionou** | Validação própria da hipótese 3B.3, em [`docs/validacao-3B3-indicadores.md`](docs/validacao-3B3-indicadores.md): visita nova e retorno se sustentam; gasto do cliente **não** `[FATO, EUA]` |
| **Benchmark e casos internacionais** | O #Logout de 2019 como o que acontece quando o desconto come a margem e ninguém mede `[FATO]` |
| **Uso do app** | O benefício aparece sem separar "vale agora" de "vale outro dia"; a janela de reserva é curta `[OBS-ANA, 1 sessão]` |

### O conflito central, que decide o produto

> O **consumidor** quer benefício quando quer sair, muitas vezes no pico. O **restaurante** quer dar
> benefício quando está vazio. O **iFood** quer volume. Uma solução que só aumenta conversão no pico
> **piora** o restaurante. `[INFERÊNCIA]`

Por isso o público principal é o restaurante, e não o consumidor: num marketplace de dois lados, o
benefício irrelevante na vitrine é sintoma de benefício mal desenhado na origem. A matriz de
priorização dos seis problemas, com pesos e notas, está na §9.4 da pesquisa — o problema do
restaurante fecha em **4,30** contra **3,45** do melhor alternativo.

### A lacuna que não dá para esconder

**A dor do dono não foi validada com donos de restaurante.** `[LACUNA]` O diagnóstico vem de fonte
pública e da observação do app. Não houve entrevista, não houve survey.

O roteiro de 3 a 5 entrevistas de 20 minutos está escrito na §8.3 da pesquisa, com o critério de
refutação definido **antes**: se 3 de 5 donos disserem que não precisam disso ou que já têm no Portal,
este produto está resolvendo o problema errado e a prioridade vira o consumidor.

Isso está dito aqui, está dito na tela de limites e está dito na apresentação. É a maior fraqueza
deste case, e eu prefiro apontá-la a ser pega por ela.

---

## 3. A resposta

O salão cheio de sábado vira a prova de que a terça à tarde pode encher — e a prova é **medida**, não
afirmada.

```mermaid
flowchart LR
  A["Dono informa o perfil<br/>turnos, ocupação, dias do benefício"] --> B["O app sorteia os turnos<br/>com seed registrada"]
  B --> C["Turno LIGADO<br/>display na mesa + frase do garçom"]
  B --> D["Turno DESLIGADO<br/>kit guardado"]
  C --> E["Cliente lê o QR<br/>check-in"]
  D --> E
  E --> F["Motor compara os pares<br/>intervalo e nível de evidência"]
  F --> G["Cartão de ação<br/>o quê · quem · quanto custa · como saber"]
  G --> H["Dono aplica<br/>e o ciclo recomeça na semana seguinte"]
  F -.->|"faltam N dias"| I["INCONCLUSIVO<br/>nenhum número é mostrado"]
```

1. **Perfil.** O dono informa os turnos, a ocupação estimada de cada um ("cheio", "metade", "vazio") e
   em que dias o benefício vale. Ticket médio, CMV e número de lugares são opcionais — só com o
   obrigatório já sai a leitura básica.
2. **Resultado.** Clientes a mais, canibalização e margem incremental em reais, com status
   **positivo, negativo ou inconclusivo** e o nível de evidência ao lado. Os check-ins aparecem em três
   grupos: primeira visita, retorno pela cartela, e quem já pedia delivery.
3. **Recomendação, como cartão de ação.** Não é um parágrafo de conselho. São cinco campos fixos:
   **o quê · quem faz e quando · quanto custa · como vamos saber · pronto quando.** O motor preenche os
   cinco. O agente escolhe a alavanca e escreve só a frase de abertura.
4. **Material de salão.** Display de mesa com QR, frase do garçom, tira do garçom com os turnos
   sorteados da semana marcados, e a prévia de como o cliente vê a cartela. **O material vende a
   cartela, não o desconto** — pelo QR o 2 por 1 deixa de aparecer. `[FATO-IFOOD]`
5. **Ciclo semanal.** O total de clientes dos dias que o dono tiver, mais um toque por turno sorteado:
   *"o display ficou na mesa?"*. Só esse toque tem hora marcada, porque é a prova de cumprimento do
   sorteio e não dá para responder depois. O resto entra quando entrar.
6. **Fim da isenção.** Duas semanas antes, um resumo do trimestre e o plano dos próximos três meses.

### O catálogo é fechado, e cada alavanca declara sua base

O agente **não inventa recomendação**. Ele escolhe entre seis, e cada uma carrega se é sustentada por
fonte pública ou se depende de uma regra de configuração que nenhuma fonte confirma:

| | Alavanca | Base |
|---|---|---|
| **A1** | Concentrar o 2 por 1 nos dias ociosos, tirando-o do pico vizinho | `inferido` |
| **A2** | Pôr a recompensa da cartela no prato de menor CMV | `confirmado` |
| **A3** | Ajustar a meta da cartela | `inferido` |
| **A4** | Divulgar no salão nos turnos sorteados | `confirmado` |
| **A5** | Restringir os dias do 2 por 1 quando a canibalização passa do limite | `inferido` |
| **A6** | **Não mexer e esperar a leitura fechar** | `confirmado` |

**Só alavanca `confirmado` vira recomendação principal.** A `inferido` entra atrás, como alternativa,
sempre com a frase de conferir a regra da casa no Portal. O campo é do motor, vem da tabela acima, e
**o LLM não pode mudá-lo**. Sem essa separação, uma única pergunta sobre o que realmente dá para
configurar derrubaria três alavancas de uma vez.

E a **A6 é uma recomendação de verdade**: quando a leitura não fecha, *"não mexa ainda, faltam N pares,
a próxima leitura é em DD/MM"* é a resposta certa.

### O que já existe no Comer Fora, e o que é novo aqui

| Já existe | Novo aqui |
|---|---|
| Benefício de 1ª visita, cartela de selos, benefício por dia e turno | **Sorteio de turnos em pares com seed registrada**: quem sorteia é o app, não o dono |
| Check-in do cliente ao chegar | **Check-in virando unidade de medida**, com a unidade — comanda ou pessoa — declarada em cada número |
| Histórico de consumo no Portal do Parceiro | **Intervalo por permutação e efeito mínimo detectável**, em vez de "antes vs depois" |
| Toqan e iFood IA, voltadas ao delivery | **Agente de salão com catálogo fechado**, e trava que barra número que o motor não produziu |
| Sugestões de campanha anunciadas, sem detalhe público | **Custo simulado antes de aplicar**, e canibalização medida depois |

---

## 4. Onde a IA entra, e onde ela não entra

Esta é a separação mais importante do projeto, e ela é estrutural — não é promessa de prompt.

| Peça | Quem faz |
|---|---|
| Toda conta: efeito, intervalo, canibalização, margem, custo | **Motor determinístico.** Sem I/O, sem relógio, sem `Math.random` |
| Escolher 1 ou 2 alavancas do catálogo de seis | **LLM** |
| A frase de abertura do cartão | **LLM**, e ela passa pela trava |
| Os cinco campos do cartão | **Motor e template** |
| O campo `base: confirmado \| inferido` | **Motor.** O LLM não alcança |

### A trava de números

> **Todo número que sai na prosa do modelo tem de existir, idêntico, na saída do motor. Se não
> existir, o texto é barrado e cai para o template.**

São duas camadas: substituição por marcador, e uma varredura por expressão regular em formato pt-BR
para pegar o que escapou. Validar o **esquema** da resposta é comum — valida a forma. Isto valida o
**conteúdo numérico contra a fonte**, que é outra coisa.

O modelo em produção é o **Haiku 5.5**; o **Sonnet 5.5** entra só na avaliação final. A decisão tem
número atrás: com o link no ar por tempo indeterminado, 30 dias custam **US$ 1,43** no Haiku contra
**US$ 28,50** no Sonnet. Se a avaliação reprovar o Haiku, o valor muda antes do congelamento.

**Depois do corte das fotos, a IA não lê imagem em lugar nenhum.** O briefing avisa que uma conversa
com IA, sozinha, não é produto — o aviso é contra o chat solto, não a favor de visão computacional. O
que a IA faz aqui é o que ela faz bem e o motor não faz: escolher a alavanca que cabe nesta casa nesta
semana, diante de um resultado que pode ser inconclusivo; e transformar intervalo de confiança,
canibalização e margem em três frases que um dono lê entre um almoço e um jantar.

---

## 5. A medição é o produto

Não dá para fazer grupo de controle por usuário: quem não vê o benefício não tem motivo para fazer
check-in, e a visita fica invisível. Dá para sortear **turnos**, onde a alavanca é do dono.

### A escada de evidência, que aparece na tela

| Nível | Quando vale | Como mede |
|---|---|---|
| **Forte** | A4, divulgar no salão — depende só do restaurante | **Sorteio de turnos em pares.** O mesmo turno em duas semanas seguidas; o app sorteia em qual delas o kit fica ligado |
| **Média** | O benefício vale em alguns dias e não em outros | **Diferença em diferenças** contra um dia parecido sem benefício |
| **Fraca** | O benefício vale todos os dias | Antes e depois — e **a tela diz que isso não separa o efeito de estação, clima ou evento** |

### Quatro decisões de método que valem a pena olhar

1. **O intervalo sai por permutação, não por fórmula.** Em cada par,
   `d = primeiras visitas no turno ligado − no desligado`. O motor refaz o sorteio milhares de vezes,
   trocando o sinal de cada `d` ao acaso. Não supõe distribuição nenhuma, e o produto publica o
   **efeito mínimo detectável** — ou seja, diz de antemão o tamanho de efeito que ele conseguiria
   enxergar.
2. **O estimador é calibrado, e a calibragem é um teste.** A avaliação E1c planta efeito zero e confere
   que o intervalo exclui o zero em cerca de 5% das vezes. Um produto que mede precisa provar que o
   próprio medidor não mente.
3. **Intenção de tratar.** A análise conta pelo sorteio, não pelo que o dono cumpriu, e mostra a taxa
   de cumprimento ao lado. O vazamento — quem viu o display num turno ligado e volta num desligado —
   **diminui** o efeito medido: o erro é conservador, nunca a favor do produto.
4. **A unidade é declarada, sempre.** Comanda e pessoa não são a mesma coisa. Uma casa com três pessoas
   por comanda infla o resultado em três vezes se uma for lida como a outra. Toda contagem declara sua
   unidade, o motor converte por um fator por restaurante, e **mostra o fator ao lado do número que ele
   gerou**.

### O "antes" é construído, não exigido

O produto não pede histórico para começar, porque pedir histórico a quem não tem sistema de caixa é
pedir o que não existe. A linha de base sai das próprias semanas coletadas. O sorteio de turnos não
precisa de "antes" nenhum, porque a comparação acontece dentro do par.

---

## 6. Visão de negócio

**O Comer Fora cobra mensalidade e não cobra pela reserva** `[FATO-IFOOD]`. Então o único resultado que
importa é o restaurante continuar pagando. É nisso que a métrica do produto está amarrada.

| | Métrica | Por quê |
|---|---|---|
| **Principal** | **Retenção no 5º mês** | É o primeiro mês em que o dono paga **já tendo visto a cobrança anterior**. Antes disso, retenção é inércia |
| **Antecedente** | Check-ins por QR por turno | Move semanas antes da retenção, e é o sinal de que o salão está de fato divulgando |
| **Contrametrica** | Margem incremental mediana | Impede o produto de ganhar retenção queimando a margem da casa. Se ela cair, o produto está vencendo errado |

**O que explicitamente não é métrica:** recomendações geradas, cartões abertos, mensagens trocadas. São
uso de software, e nenhuma delas diz se o restaurante ganhou dinheiro.

### Por que isto escala

- **Não depende de integração com o caixa.** A entrada mínima é a ocupação estimada por turno e um
  toque por turno sorteado. Casa sem PDV entra na primeira semana.
- **O custo marginal por restaurante é de centavos.** O motor é determinístico e local; o LLM escreve
  uma frase por ciclo.
- **O gargalo da operação é físico, não digital**: o kit impresso e o garçom. Por isso a tira do garçom
  existe, e por isso o cumprimento é medido em vez de suposto.
- **O dado agregado volta para o iFood** como leitura de quais alavancas funcionam por categoria e por
  região, sem dado pessoal em nenhum momento.

---

## 7. Como isto foi construído

O briefing pede um slide de processo com **prompts, APIs e riscos**. O caminho inteiro está versionado
aqui: a pesquisa, as decisões descartadas, o escopo congelado e a spec.

### O caminho, em ordem

| Etapa | Produto | Onde |
|---|---|---|
| Discover e Define | Pesquisa com fontes públicas, etiquetadas uma a uma | [`docs/pesquisa-comer-fora-discover-define.md`](docs/pesquisa-comer-fora-discover-define.md) |
| Validação de uma hipótese | A 3B.3, sobre quais indicadores servem | [`docs/validacao-3B3-indicadores.md`](docs/validacao-3B3-indicadores.md) |
| Escopo congelado | O que entra, o que fica de fora, e por quê | [`docs/escopo-mvp-casa-cheia.md`](docs/escopo-mvp-casa-cheia.md) |
| O que pode dar errado | Doze gargalos, com custo de tratar e custo de ignorar | [`docs/revisao-gargalos-escopo.md`](docs/revisao-gargalos-escopo.md) |
| Decisões que o código não conta | Sorteio em vez de grupo de controle, cartão de ação, MCP de leitura | [`docs/proposta-controle-acoes-mcp-visao.md`](docs/proposta-controle-acoes-mcp-visao.md) |
| Spec de implementação | Doze blocos, schema, assinaturas, invariantes | [`docs/spec-implementacao-casa-cheia.md`](docs/spec-implementacao-casa-cheia.md) |
| Teste antes do código | O laço vermelho-verde, bloco a bloco | [`docs/proposta-tdd-casa-cheia.md`](docs/proposta-tdd-casa-cheia.md) |
| Os testes, nomeados | 107 testes, com o que cada um prova **e o que deixa de fora** | [`docs/testes-automatizados-casa-cheia.md`](docs/testes-automatizados-casa-cheia.md) |

### Sobre os prompts

O prompt do agente **encolheu** a cada rodada. Começou explicando como calcular, e terminou proibido de
calcular: hoje ele recebe a saída do motor já pronta e escolhe entre seis alavancas. Cada corte veio de
uma falha observada numa avaliação, não de intuição.

O prompt é **testado como código**: a avaliação E6 é uma asserção estrutural sobre o texto do prompt, e
roda sem chamar a API. Se alguém reintroduzir uma instrução de cálculo, o teste fica vermelho.

### Como o teste separa o nosso código do modelo

Três camadas, e a fronteira entre elas é deliberada:

- **Motor puro** — função pura, sem rede, sem banco.
- **Banco com PGlite** — Postgres de verdade, em memória.
- **Agente com cliente falso** — um duplo que grava cada payload, conta chamadas e devolve respostas de
  fábrica: resposta feliz, resposta com número cru, com marcador inexistente, fora do catálogo, e uma
  que falha.

> **O falso prova o nosso código; a avaliação prova o modelo. Confundir os dois é como testar o freio
> com o carro desligado e dizer que o carro freia.**

`npm test` **não toca a rede nem a chave**, por construção: `tests/setup/sem-rede.ts` troca
`globalThis.fetch` por uma função que lança. As avaliações que precisam do modelo real rodam em
`npm run avaliar`, separadas.

### Riscos, e o que foi feito sobre cada um

| Risco | Mitigação, no código |
|---|---|
| **O modelo inventa número** | A trava de números, em duas camadas, com queda para o template |
| **Recomendação que destrói margem** | Catálogo fechado de seis alavancas, custo simulado antes, canibalização medida depois |
| **Afirmar efeito que não existe** | Permutação, efeito mínimo detectável, e a calibragem testada na E1c |
| **Prometer configuração que o Portal não permite** | `base: confirmado \| inferido`, com `check` no banco impedindo alavanca `inferido` como principal |
| **Estouro de custo da API** | Workspace com teto de gasto abaixo do crédito, recarga automática desligada, Haiku em produção |
| **Chave vazando para o navegador** | A chave só existe no servidor; nada leva o prefixo `NEXT_PUBLIC_` |
| **LGPD** | Nenhum dado pessoal entra no banco. O check-in é contagem agregada por turno |
| **O link cair depois da entrega** | Tag de congelamento apontando para o último deploy bom, com volta de deploy testada |

---

## 8. Técnico

### Stack

**Next.js (App Router) + TypeScript** na Vercel · **Neon Postgres + Drizzle** · **`@anthropic-ai/sdk`**
(Haiku 5.5 em produção, Sonnet 5.5 na avaliação) · **Zod** nos contratos · **Tailwind** · **`qrcode`** ·
**Vitest + PGlite** nos testes.

### Como rodar

```bash
npm install
npm run dev            # servidor local
npm test               # suíte inteira. Não toca a rede nem a chave
npm run test:watch     # o laço vermelho-verde
npm run build          # build de produção, com TypeScript
npm run db:generate    # migrations do Drizzle
npm run db:migrate
npm run avaliar        # avaliações contra o modelo real. Consome crédito
```

Três variáveis de ambiente: `DATABASE_URL`, `MODELO_AGENTE` e `ANTHROPIC_API_KEY`. O arquivo `.env*`
está no `.gitignore` desde o primeiro commit, e a chave nunca leva o prefixo `NEXT_PUBLIC_`.

### Estado da construção

| Bloco | Estado |
|---|---|
| **0 · Esqueleto no ar** | Repositório, Next, Tailwind, Vitest sem rede, Drizzle, PGlite e os dois testes de ambiente. **Falta**: deploy vazio na Vercel e o banco |
| **1 a 11** | Não começados |

Doze blocos, **24,5 horas** contra um orçamento de 23. A conta não fecha por 1,5 h, e isso está escrito
de propósito na spec: a ordem de corte já está decidida, para não ser discutida de madrugada. Primeiro
sai a leitura de arquivo; depois, o MCP.

### Conferências manuais

Nenhuma é código, e por isso nenhuma tem teste automático. Registradas aqui, com data.

| Conferência | Feita em | Resultado |
|---|---|---|
| Deploy vazio abre numa aba anônima | — | — |
| Limite de gasto configurado no workspace, abaixo do crédito | — | — |
| A chave em uso pertence a esse workspace | — | — |
| Recarga automática de crédito desligada | — | — |
| A tag de congelamento aponta para o último deploy bom, e a volta de deploy está testada | — | — |

---

## 9. O que este produto não sabe

Esta seção não é rodapé. Ela é parte do produto: as mesmas linhas aparecem numa tela, não só aqui.

1. **A dor do dono não foi validada com donos.** `[LACUNA]` Sem as entrevistas da §8.3 da pesquisa, a
   escolha do público é aposta informada.
2. **Todos os dados são sintéticos.** O produto demonstra o método. Ele não prova o efeito.
3. **Os números de partida são fictícios** e não medem o mercado.
4. **O sorteio de turnos mede o salão, não a pessoa.** Ele responde se a campanha encheu o salão — que é
   o que o dono paga para acontecer —, não se o convite funcionou para quem o recebeu.
5. **Há vazamento entre turnos**, e ele está declarado: diminui o efeito medido.
6. **Três das seis alavancas dependem de regra de configuração que nenhuma fonte pública confirma.** Por
   isso elas são `inferido`, e nunca viram recomendação principal.
7. **Não há integração com PDV nem com o caixa.** A contagem é a que o dono informa.
8. **A retenção no 5º mês não é medível no MVP** — ela precisa de cinco meses de história. A tela mostra
   a lacuna, sem número ilustrativo.

---

## Documentos

[`DOCUMENTOS.md`](DOCUMENTOS.md) é o índice da pesquisa e das decisões, com a ordem de leitura sugerida
para cada objetivo: entender o produto, construir, ou discutir uma decisão.

---

**Congelamento: 07/12/2026.** Depois da tag `demo-07-12` nada é tocado, e o link precisa sobreviver
sozinho por tempo indeterminado.
