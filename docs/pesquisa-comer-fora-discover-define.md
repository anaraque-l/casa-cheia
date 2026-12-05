# iFood Comer Fora — Pesquisa de Product Discovery (Discover + Define)

**Contexto:** produto digital para restaurantes parceiros do iFood com salão.
**Data da pesquisa:** 05/12/2026
**Escopo desta versão:** fases **Discover** e **Define** do Double Diamond, completas. As seções 9 a 19 ficam em aberto e só serão escritas depois da escolha do problema (ver §9).

---

## Como ler este documento

Cada afirmação importante leva uma etiqueta que diz o tipo de evidência:

| Etiqueta | Significado |
|---|---|
| **[FATO]** | Está numa fonte identificada (artigo, matéria, documento oficial). A fonte vem junto. |
| **[FATO-IFOOD]** | É um número ou afirmação da própria empresa, repetido pela imprensa. É fato que o iFood disse isso, não que é verdade auditada. |
| **[FICTÍCIO]** | Número da premissa fictícia de partida. Serve para entender o desafio. **Não é dado real.** |
| **[OBS-ANA]** | Observação sua no app. Vale para a sua sessão, num endereço e num dia. Não vale para todos os usuários. |
| **[INFERÊNCIA]** | Conclusão minha a partir de fatos. Pode estar errada. |
| **[HIPÓTESE]** | Afirmação que precisa de teste antes de virar base de decisão. |
| **[LACUNA]** | Procurei e não achei evidência suficiente. |

Evidência **brasileira** vem marcada com 🇧🇷. Evidência de outro país vem com o país entre parênteses.

---

## 1. Resumo executivo

**O que o Comer Fora é hoje.** O iFood anunciou o "iFood para Comer Fora" em 29/04/2026, com piloto em Campinas e Curitiba [FATO]. Junto veio a compra da Get In, startup de reservas e filas [FATO]. Em 10/06/2026 lançou reserva de mesa em São Paulo, com mais de mil restaurantes e três modalidades (Simples, Paga e Experiências) [FATO]. Em 16 e 17/09/2026 anunciou expansão para mais de 50 cidades e investimento na Tagme [FATO]. O consumidor acha restaurantes com desconto ou cashback, faz check-in ao chegar para liberar o benefício e avalia depois. O restaurante cria ofertas de primeira visita e cartela de selos, e vê o histórico de consumo no Portal do Parceiro [FATO]. Segundo o CEO, o iFood cobra só uma mensalidade [FATO-IFOOD].

**O que a pesquisa mudou nas suas premissas:**

1. **O benefício que vale de segunda a quinta, mostrado num sábado, provavelmente não é defeito.** O produto foi desenhado para "reduzir a ociosidade em horários de menor movimento" [FATO-IFOOD]. O benefício fora do dia é a intenção do restaurante. O problema real pode ser outro: o app trata como "agora" algo que deveria ser "planeje para terça". Isso se junta à sua outra observação, a reserva só para hoje ou amanhã. Juntas, as duas sugerem um **descompasso de tempo**: o restaurante quer deslocar a demanda para outro dia, e o produto só ajuda a decidir para já. [INFERÊNCIA]
2. **Avaliações presenciais existem no desenho do produto.** As matérias de lançamento descrevem avaliação depois do check-in e página do restaurante com avaliações e imagens [FATO]. Você não achou avaliações. A hipótese mais provável é falta de volume (cold start) ou exibição limitada, não ausência da função. [HIPÓTESE]
3. **Busca conversacional por ocasião já é do Google.** Em 01/12/2026 o Google lançou reserva de mesa no Modo IA no Brasil. O usuário descreve gastronomia, bairro, horário e número de pessoas, e os parceiros são TagMe e GetIn [FATO]. A GetIn é do próprio iFood. Um "chat para escolher restaurante" não diferencia o iFood. O que o Google não tem é o **benefício**, o **histórico de delivery** e a **fidelidade** do iFood. [INFERÊNCIA]
4. **O iFood já anunciou que vai sugerir campanhas ao restaurante** (atrair cliente novo, recuperar quem parou, migrar do delivery para o salão) [FATO-IFOOD]. Desde 09/2026, o restaurante também tem de graça o **Toqan**, que responde perguntas sobre o negócio, e o **iFood IA**, que sugere cardápio, preço e combos (§2.2). Nenhum dos dois cita o Comer Fora, e o próprio iFood orienta o parceiro a medir por "antes vs depois". Um "copiloto de campanhas" sem diferencial claro repete o que já existe.
5. **O risco de negócio central é a incrementalidade, não a adoção.** Desconto que paga a visita de quem viria de qualquer jeito destrói margem e não cria valor. Há evidência fora do Brasil de que ofertas de desconto atraem cliente menos fiel e pior avaliador [FATO, EUA]. É a pergunta que quem olha o negócio vai fazer.

**Recomendação de público principal (Define):** o **restaurante independente que já é parceiro do iFood e tem salão**, com o problema: *não sabe desenhar e ajustar um benefício que traga visita nova em horário ocioso sem queimar margem, nem ler se funcionou*. O consumidor entra como beneficiário secundário, porque o benefício bem desenhado é o que ele vê no app. A alternativa mais forte, voltada ao consumidor, é a **descoberta orientada a ocasião e tempo** ("agora" contra "planeje"). A justificativa e o que mudaria esta escolha estão na §9.

**Antes de construir, valide três coisas** (custo de algumas horas cada, ver §8.3):

- (a) Em 3 restaurantes, compare a janela de reserva no iFood, no app da Get In e no Modo IA do Google.
- (b) Converse com 3 a 5 donos de restaurante sobre como decidem promoção e se olham o Portal do Parceiro.
- (c) Grave com data a tela do app em dia útil e em fim de semana, em 2 ou 3 endereços.

> ⚠️ **Prazo.** O congelamento é **07/12**. Hoje é 05/12/2026. Sobram cerca de dois dias para Develop, Deliver e construção. A Define precisa fechar hoje. As validações do item anterior cabem numa manhã.

---

## 2. Contexto do Comer Fora e estratégia do negócio

### 2.1 Linha do tempo verificada

| Data | Evento | Fonte |
|---|---|---|
| 2025 | Canais de WhatsApp com cupons para restaurantes em SP, Goiânia, Sorocaba, RJ, Brasília e Curitiba. O canal de SP tinha "mais de 47 mil inscritos". Pagamento na Maquinona. | 55content, 30/04/2026 [FATO] |
| 02/06/2025 | iFood compra a divisão de software de alimentação da Videosoft (totens), parceira do **iFood Salão**, lançado no fim de 2024. | Bloomberg Línea, 02/06/2025 [FATO] |
| 29/04/2026 | Anúncio do "iFood para Comer Fora" no iFood Move+, em Salvador. Piloto em Campinas e Curitiba. Compra de 100% da Get In, valor não revelado. | Exame; InfoMoney; Bloomberg Línea; CNN Brasil; Mobile Time, todos de 29/04/2026 [FATO] |
| 10/06/2026 | Reserva de mesa em São Paulo, véspera do Dia dos Namorados. "Mais de mil" restaurantes, incluindo casas que nunca tinham entrado no iFood por não fazer delivery (D.O.M., Mocotó, Maní). Três modalidades. | Mobile Time, 10/06/2026; GiroNews, 15/06/2026 [FATO] |
| 16/09/2026 | Comer Fora "chegou à capital paulista". O CEO fala em cobrar "apenas uma mensalidade". | InfoMoney/Agência O Globo, 16/09/2026 [FATO] |
| 17/09/2026 | Expansão para "mais de 50 cidades", incluindo RJ e BH. Investimento na Tagme, que está em "3 mil restaurantes". Selos e primeira visita. | Central do Varejo; 55content, 17/09/2026 [FATO] |
| 01/12/2026 | Google lança reserva de mesa no Modo IA no Brasil, com parceiros TagMe e GetIn. | GiroNews, 01/12/2026 [FATO] |

**Divergência de nome:** as matérias de abril usam "iFood para Comer Fora"; as de setembro, "iFood Pra Comer Fora". A relação entre o produto "Reservas", lançado em junho, e o "Comer Fora" não é clara nas fontes. A GiroNews de 15/06 diz que a reserva "integra o projeto iFood para Comer Fora". [FATO]

### 2.2 O que o produto faz, segundo as fontes

**Consumidor:**

- Seção com restaurantes participantes e promoções (desconto ou cashback).
- Check-in no local para liberar o benefício.
- Reserva, fila digital e tempo estimado de espera.
- Avaliação depois da visita. [FATO: Exame, InfoMoney, Canaltech, Diário Indústria & Comércio, 29–30/04/2026]

**Reserva**, segundo a Mobile Time de 10/06/2026 [FATO]:

- O usuário escolhe restaurante, horário e número de pessoas.
- O restaurante **valida** a reserva.
- A confirmação fica salva no perfil.
- Modalidades:
  - **Simples:** sem taxa de conveniência.
  - **Paga:** para casas de alta procura em horário de pico.
  - **Experiências:** menu pago antecipadamente no app.

**Restaurante:**

- Vê pedidos no último ano, pratos preferidos e frequência, no delivery e no salão.
- Cria oferta de **primeira visita** para perfis escolhidos, por exemplo quem pede delivery e mora ou trabalha perto.
- Cria **cartela digital de selos**, com cashback opcional.
- Tem ferramentas de comunicação e "acompanhamento de resultados". [FATO: Central do Varejo, 55content, 17/09/2026]
- Uma matéria de 13/11/2026 lista os tipos de benefício: primeira visita, selos digitais, cashback, "descontos na conta" e "pague um e leve dois". Diz que o restaurante usa frequência de visitas, histórico de pedidos e pratos preferidos para "campanhas personalizadas" [FATO, ref. 51]. Não diz quem paga o desconto, se há teto ou mínimo, nem como se restringe dia e horário [LACUNA].
- **O que o próprio iFood diz ao parceiro** (blog oficial de parceiros, 26/11/2026, ref. 57) [FATO-IFOOD]:
  - Benefício de entrada: **2 por 1 na primeira visita**, lançado "conforme a regra da casa". A **cartela de selos** tem recompensa definida pelo restaurante, liberada "na mesma visita do último selo". Os dois são contratados juntos.
  - Preço: "não há comissão sobre os pedidos do salão, apenas uma mensalidade" de **R$ 99**, com os três primeiros meses isentos.
  - Check-in pelo app ou por QR Code na mesa. Pelo QR, "o 2 por 1 deixa de aparecer".
  - **Não há integração com o caixa.** O iFood não vê o valor da conta do salão por esse canal [INFERÊNCIA a partir do texto].
  - Só para restaurante com salão físico. Kit de salão chega em 5 a 7 dias.
  - O que o restaurante acompanha: "quantos clientes novos vieram, quantos voltaram" e como os benefícios são usados. **Nenhum método de comparação é citado.**
  - O texto não diz quem paga o 2 por 1, se há teto ou mínimo, nem se o restaurante escolhe dia e horário [LACUNA].
- **Divergência entre fontes.** A imprensa lista desconto na conta, cashback e 2 por 1 (ref. 51); o blog oficial cita só o 2 por 1 e os selos. Pode ser que o cardápio de benefícios tenha mudado ou que o blog resuma. Para o protótipo, vale o blog oficial, que é o mais recente [INFERÊNCIA].
- **Dia e horário.** Um benefício "de segunda a quinta" aparece no app [OBS-ANA, 05/12/2026], e o iFood diz que o produto serve para horários de menor movimento [FATO-IFOOD]. Um resumo que circula com fontes do Instagram afirma que o restaurante "define os horários disponíveis". Nem a página de ferramentas (ref. 52) nem o blog do Comer Fora (ref. 57) dizem isso. A escolha por dia é [OBS-ANA]. **Atualização de 05/12/2026, depois de conferir as fontes:**
  - O blog oficial diz que o restaurante define o programa de selos e a recompensa, que as duas mecânicas "ficam sempre ligadas ao mesmo tempo" e que a contratação é conjunta. Diz também que a recompensa sai na visita do último selo, sem outro momento configurável, e que existe uma palavra-chave do dia opcional contra fraude [FATO-IFOOD, ref. 57].
  - Não há menção a pausar o benefício, horário, feriado nem limite de quantidade [LACUNA].
  - A "pausa programada" do Portal, recomendada para feriados, fecha a loja de delivery e não cita o Comer Fora [FATO-IFOOD, ref. 64]. O efeito dela sobre o benefício é [LACUNA].
  - A imprensa do piloto fala em "promoções específicas para horários de baixa demanda", como plano (ref. 65).
  - Não temos acesso a conta de restaurante.
- **Como a promoção é decidida hoje.** A página de parceiros oferece "consultoria gratuita" de 30 dias com especialistas em performance. Num depoimento, um dono diz que um consultor do iFood o ajuda a "definir quais promoções participar" [FATO, ref. 52, sobre delivery]. A decisão de promoção hoje passa por um consultor humano e por tempo limitado [INFERÊNCIA]. É o trabalho que o assistente do restaurante escalaria.
- **O que o Portal já mostra.** As imagens de divulgação do Portal do Parceiro mostram um menu com "Desempenho e vendas" e "Marketing", e um painel com total de vendas, ticket médio e cancelamentos, "comparando com período anterior" [FATO, imagem de divulgação de loja fictícia; pode estar desatualizada]. A comparação de antes e depois já existe no Portal; o grupo de controle não aparece [INFERÊNCIA].

**IA que o iFood já oferece ao restaurante** (lançada no iFood Move, 16 e 17/09/2026; refs. 58 e 59) [FATO-IFOOD]:

| | Toqan para Restaurantes | iFood IA |
|---|---|---|
| O que é | Assistente conversacional da Prosus: o dono pergunta em português e recebe resposta com os dados da operação | Camada proativa que acompanha a operação e sugere ações sem o dono perguntar |
| Onde | Navegador, com login do Portal; relatórios por WhatsApp | Portal, App do Parceiro, Gestor de Pedidos e WhatsApp |
| O que faz | Performance, operação, reputação e inteligência de mercado; lê cardápio em PDF; cruza planilha de custo com vendas; monta painéis e apps simples; cria campanha para rede social | Sugere ajuste de cardápio, preço e combos; compara com concorrentes da região; tira dúvida financeira |
| Custo | Gratuito | Gratuito, incluso na taxa contratual |
| Escala | Piloto com "mais de 3.800 restaurantes"; integração com PDV do salão prevista "nos próximos meses" | "Mais de 170 modelos de IA em produção" |
| Comer Fora | Não citado | Não citado |

- **Como o próprio iFood manda medir:** "compare o resultado com o período anterior" e registre "antes vs depois" (ref. 58). É comparação de antes e depois, que confunde o efeito da sugestão com sazonalidade, clima e feriado [INFERÊNCIA].
- O mesmo texto diz que 71% dos parceiros usam alguma IA, mas só 11% a aplicam em análise de vendas, preço ou demanda [FATO-IFOOD, "dados internos" publicados pela empresa, sem método].
- **Implicação** [INFERÊNCIA]: um assistente de conversa ou de sugestões para o restaurante **já existe e é gratuito**. Um protótipo que repita isso compete com o Toqan. O que nenhum dos dois cobre, pelo que foi publicado, é o **salão** e a **prova de que a ação funcionou**.

**Dados:** segundo a VP de Novos Negócios, "os dados ficam com o restaurante", que decide como usar [FATO-IFOOD].

**Sugestões do iFood:** o iFood diz que "pode sugerir campanhas para atrair novos clientes, recuperar quem parou de comprar e estimular a migração entre delivery e salão" [FATO-IFOOD, 55content 17/09/2026].

### 2.3 Modelo de negócio e estratégia

- **Receita direta:** o CEO Diego Barreto disse: "Não é um negócio para que a gente ganhe dinheiro, vamos receber apenas uma mensalidade" [FATO-IFOOD, InfoMoney 16/09/2026]. O blog oficial de parceiros dá o valor: **R$ 99 por mês**, com os três primeiros meses isentos [FATO-IFOOD, ref. 57]. O fim da isenção, no quarto mês, é o momento em que o dono decide se o produto se paga [INFERÊNCIA].
- **Ambição do "salão":** o iFood quer que o salão chegue a 10% da receita, saindo de cerca de 1,5% [FATO-IFOOD, Bloomberg Línea 29/04/2026]. A própria matéria se contradiz no prazo: dois anos no subtítulo, três no corpo. O "salão" inclui iFood Salão, totens, Maquinona e software de PDV, não só o Comer Fora. [INFERÊNCIA]
- **Tamanho do mercado presencial:** segundo a Euromonitor, citada pela Bloomberg Línea em 02/06/2025, as vendas presenciais foram 66,5% da receita dos estabelecimentos em 2024 [FATO, fonte secundária].
- **Estado da reserva no Brasil:** "menos de 45%" dos restaurantes oferecem reserva, e "cerca de 5 mil" usam app especializado [FATO-IFOOD, "pesquisas internas"]. Não há metodologia publicada.
- **Por que o Comer Fora existe, se não dá receita direta.** [INFERÊNCIA] Há quatro motivos plausíveis:
  1. Prender o restaurante ao ecossistema (Portal do Parceiro, Maquinona, iFood Pago, totem, PDV).
  2. Ganhar dado de consumo presencial, que hoje o iFood não vê.
  3. Usar a base de 65 milhões para gerar fluxo e justificar a mensalidade.
  4. Defender-se de concorrentes de delivery. A imprensa de 2026 fala em "guerra do delivery" com rivais chineses (Bloomberg Línea e Canaltech, set/2026). Não verifiquei esses textos.

  Se o motor é ecossistema e dado, a métrica de negócio que importa para o iFood é a **retenção e expansão do restaurante na plataforma**, não o desconto concedido.

### 2.4 Conferência dos números de partida

A premissa de partida marca todos os números como fictícios. A tabela mostra o que existe publicamente.

| Premissa de partida [FICTÍCIO] | Número público | Situação |
|---|---|---|
| 65 mi usuários do iFood | "mais de 65 milhões de clientes" (Forbes Brasil 16/09/2026; 55content 17/09/2026) [FATO-IFOOD] | Coincide com o público |
| 400 mil restaurantes parceiros | "500 mil estabelecimentos" no total (Forbes 16/09/2026); "380 mil bares e restaurantes" (Bloomberg Línea 02/06/2025) [FATO-IFOOD] | Ordem de grandeza compatível |
| 75% operam só com delivery | Não achei número público | [LACUNA] |
| 2,5 → 5 mi usuários ativos do Comer Fora até 2028 | Nenhum número público de usuários do Comer Fora | [LACUNA] |
| +500 mil reservas/mês | Nenhum número público | [LACUNA] |
| Só 20% dos restaurantes divulgam o Comer Fora no salão | Nenhum número público | [LACUNA] |
| +15% de faturamento no totem; 50% compartilharam telefone | Nenhum número público | [LACUNA] |
| "Giftback" e "CRM" na etapa de Retorno | Não aparecem nas matérias lidas. Cashback e selos aparecem. | [LACUNA] |

**Leitura dos números de partida como sinal** [INFERÊNCIA]. Os números são fictícios, mas a escolha deles diz o que o iFood quer discutir:

- "Só 20% divulgam no salão" e "75% só delivery" apontam a **ativação do lado da oferta** como gargalo.
- "2,5 → 5 mi" aponta **crescimento de usuários ativos**.
- O "totem" com "50% compartilham telefone" aponta **captura de identidade no salão**: sem ela não há CRM.

---

## 3. Pesquisa de mercado e comportamento do consumidor

### 3.1 Como as pessoas escolhem restaurante

**Revisão integrativa** 🇧🇷 (autores brasileiros, estudos de vários países). Zanetta, Xavier, Hakim, Stedefeldt, Zanin, Medeiros, da Cunha. *How does the consumer choose a restaurant? An overview of the determinants of consumer satisfaction.* **Food Research International**, v. 186, art. 114369, 2024 (on-line em 19/04/2024). DOI: [10.1016/j.foodres.2024.114369](https://doi.org/10.1016/j.foodres.2024.114369). PubMed: [38729728](https://pubmed.ncbi.nlm.nih.gov/38729728/).

- **Método:** revisão integrativa, não sistemática formal, de **111 estudos**, com **117 fatores ou indicadores**.
- **Resultado:** organiza os fatores em quatro atributos: ambiente, comida, serviço e preço e valor. Conclui que **comida** é a categoria mais importante para escolha e experiência. [FATO, resumo]
- **Limite:** li só o resumo; o texto completo é pago.

**Contexto muda o peso dos atributos** 🇧🇷. Zanetta, Hakim, Cherfan, Araújo, Stedefeldt, Zanin, Medeiros, da Cunha. *What matters when and where: contextual dynamics of restaurant selection in everyday dining.* **Consumer Behavior in Tourism and Hospitality**, v. 21, n. 3, p. 461–480, 2026 (on-line em 28/11/2025). DOI: [10.1108/CBTH-06-2025-0151](https://doi.org/10.1108/CBTH-06-2025-0151).

- **Método:** misto sequencial. 20 entrevistas, 384 cenários gerados por LLM e survey com vinheta de **247 consumidores brasileiros urbanos** em 8 cenários controlados.
- **Resultados:**
  - "Across all methods, cleanliness, taste and value emerged as the most important attributes." [FATO]
  - Saúde, rapidez e custo pesam mais no **almoço de dia útil** e no delivery.
  - Ambiente e apresentação pesam mais no **jantar de fim de semana** e no consumo no salão. [FATO, resumo e snippet indexado]
- **Limites:**
  - Amostra pequena e urbana.
  - Vinheta é escolha declarada, não comportamento observado.
  - Parte dos cenários veio de LLM.
  - O link do ScienceDirect que você mandou deu 403. O artigo foi confirmado pela página da Emerald. Pelo identificador, deve ser o mesmo.
- **Uso neste trabalho:** é a melhor evidência brasileira para a sua intuição de que **ocasião e dia da semana mudam o critério**. Ela sustenta o critério, não o tamanho do efeito.

**Atributos em Belo Horizonte** 🇧🇷. Azevedo, Moura, Souki. *Escolhendo um restaurante: atributos importantes e suas respectivas dimensões consideradas no processo de decisão do consumidor.* **Revista Turismo em Análise**, v. 28, n. 2, p. 224–244, 2017. DOI: [10.11606/issn.1984-4867.v28i2p224-244](https://doi.org/10.11606/issn.1984-4867.v28i2p224-244).

- 23 entrevistas e 438 questionários válidos (de 600) em BH, em março de 2014.
- 46 atributos em 12 grupos.
- Higiene, qualidade da comida, serviço e preço aparecem como centrais (conforme indexação). [FATO]
- **Limite:** os dados são de 2014.

### 3.2 Custo-benefício em cada ocasião

- **Pressão de preço agora** 🇧🇷. Pesquisa Galunion, campo de 4 a 21 de setembro (o ano está implícito: matéria de 26/10/2026), 1.057 entrevistados [FATO: NC News, 26/10/2026]:
  - **74%** reduziram gasto com alimentação fora do lar nos últimos seis meses.
  - Entre esses, **30%** apontam preço e piora do custo-benefício.
  - Um em três que sai de casa de 5 a 7 dias por semana leva marmita.
  - **Limite:** é uma matéria sobre a pesquisa, sem acesso ao questionário.
- **O que isso implica.** Custo-benefício no almoço de dia útil é sobretudo **preço e rapidez** (Zanetta 2026). No fim de semana, o valor percebido inclui **experiência**. Um benefício de R$ 10 pesa diferente num PF de R$ 35 e num jantar de R$ 300. [INFERÊNCIA]
- **[LACUNA]** Não achei estudo brasileiro que meça disposição a pagar ou sensibilidade a desconto **por ocasião**.

### 3.3 Avaliações e reputação

- **Avaliação muda demanda** (EUA). Anderson & Magruder. *Learning from the Crowd: Regression Discontinuity Estimates of the Effects of an Online Review Database.* **The Economic Journal**, v. 122, n. 563, p. 957–989, 2012 ([RePEc](https://econpapers.repec.org/RePEc:ecj:econjl:v:122:y:2012:i:563:p:957-989); DOI não conferido nesta pesquisa).
  - Desenho de regressão descontínua sobre o arredondamento do Yelp.
  - **Meia estrela a mais faz o restaurante esgotar as reservas 19 pontos percentuais (49%) mais vezes.**
  - O efeito é maior quando há menos informação alternativa. [FATO]
  - **Relevância:** o desenho é causal, não correlacional.
- **Avaliação muda receita** (EUA). Luca, M. *Reviews, Reputation, and Revenue: The Case of Yelp.com.* Harvard Business School Working Paper 12-016, 2011 ([RePEc](https://econpapers.repec.org/RePEc:hbs:wpaper:12-016)).
  - **Uma estrela a mais está associada a 5% a 9% de receita**, só em restaurantes **independentes**, não em redes. [FATO]
  - **Relevância para este trabalho:** o efeito aparece no independente, que é o público típico do Comer Fora.
- **Desconto e reputação** (EUA). Byers, Mitzenmacher, Zervas. *Daily Deals: Prediction, Social Diffusion, and Reputational Ramifications.* arXiv, 07/09/2011. DOI: [10.48550/arXiv.1109.1530](https://doi.org/10.48550/arXiv.1109.1530).
  - Avaliadores que mencionam oferta de Groupon ou LivingSocial dão notas **em média 10% mais baixas** que os demais. [FATO]
  - **Relevância:** sustenta o **risco de desconto atrair público menos satisfeito**. É correlação: o estudo não separa se é o perfil do caçador de desconto ou a experiência pior no dia da oferta.
- **Influência digital no Brasil** 🇧🇷:
  - Pesquisa Tanjerin, 1.312 brasileiros; método e datas não informados [FATO: Central do Varejo, sem data; Rádio Senado, 13/08/2026]. Em casual dining, a descoberta vem de amigos e família (57%), Instagram (51%), Google (40%) e site do restaurante (39%).
  - Pesquisa Brazil Panels, 2.548 entrevistados: 70,2% já decidiram ir a um restaurante depois de vê-lo no Instagram [FATO, via snippet; a página-fonte deu 403].
  - **Limite:** são pesquisas de empresa, com metodologia pouco descrita. Use como indício.
- **[LACUNA]** Não achei estudo brasileiro com desenho causal sobre efeito de avaliação na demanda de restaurante.

### 3.4 Tempo gasto para decidir

**[LACUNA]** Não achei estudo com metodologia identificável que meça quanto tempo o brasileiro leva para escolher onde comer. Os números que circulam ("X minutos por dia decidindo o que comer") vêm de pesquisas de marketing sem método publicado e não devem ir para a apresentação. Se o tempo de decisão for central na sua solução, **meça você**: teste de usabilidade com tarefa cronometrada (§8.3).

### 3.5 Localização, companhia, orçamento e disponibilidade

- **Ocasião move a decisão** 🇧🇷 (Tanjerin, ver limites acima). Motivos para sair: celebração e data especial (55%), descanso (52%), família (48%), socialização (45%). [FATO]
- **Companhia e ocasião** entram em Zanetta 2026 como variáveis de cenário. O texto completo não foi lido; os efeitos por companhia ficam como [LACUNA].
- **Disponibilidade e espera:**
  - O no-show típico numa noite comum fica entre 10% e 20%, e chega a 40% em ocasião especial (Kellogg Insight, sobre o trabalho de Alexandrov & Lariviere; EUA) [FATO, fonte secundária].
  - Dados de um fornecedor de software de reservas, sem revisão por pares, sobre 3,77 milhões de reservas: no-show de 2,33%. É maior entre 2 e 6 dias de antecedência (2,67%) e menor a 30 dias ou mais (1,96%). Com garantia de pagamento, cai para 0,80% (resos.com, internacional) [FATO de fornecedor, interesse comercial].
  - **Brasil 🇧🇷: não há taxa medida com metodologia** [LACUNA]. O que existe são relatos de restaurantes à imprensa, sem método:
    - Ama.zo Peruano, SP, 160 lugares: "abrimos as reservas com, no máximo, duas semanas de antecedência a fim de reduzir o 'no show'", e ainda assim o não comparecimento "chega a 25%" (gerente Leonardo Aponte, CNN Brasil, 08/02/2023, atualizada em 02/04/2024) [FATO, declaração].
    - D.O.M., SP, 53 lugares: uma mesa de cinco que não aparece "representa 10% do faturamento da noite" (chef Rubens Salfer, mesma matéria) [FATO, declaração].
    - Empório São Pedro, Embu das Artes, 35 lugares: "pelo menos 50% de no-show" antes de cobrar R$ 50 por pessoa e limitar as reservas a metade da casa (Revista Assaí Bons Negócios nº 75, out/2026) [FATO, declaração, caso extremo].
    - Casa do Porco, SP: comparecimento 26% maior depois de ajustar o calendário de reservas e cobrar taxa de no-show (GiroNews, 18/11/2025) [FATO, declaração; a matéria não diz se são pontos percentuais ou variação relativa].
    - A faixa de "15% a 20%" que circula em blogs brasileiros vem de fornecedores de software de reserva e não cita fonte. Não usar.
  - **Relevância:** o caso do Ama.zo é a primeira evidência brasileira de que **restaurante limita a antecedência de propósito para reduzir no-show**. Isso torna plausível que a janela curta vista no iFood venha da configuração do restaurante, mas não prova. A janela observada (hoje e amanhã) é bem mais curta que duas semanas. [HIPÓTESE]

### 3.6 Insegurança antes da visita

[INFERÊNCIA], a partir da teoria de avaliações (§3.3) e da lógica de serviço. As incertezas prováveis são:

- Vai ter lugar? Quanto tempo de espera?
- O benefício vai valer **mesmo** na hora da conta?
- O ambiente serve para a ocasião (date, criança, trabalho)?
- Quanto vou gastar?

O risco do benefício não aplicado tem indício anedótico: reclamações de usuários do TheFork em Portugal sobre desconto de 50% não honrado no restaurante (Portal da Queixa) [FATO, anedótico, sem amostra sistemática]. É o mesmo tipo de falha possível no check-in do Comer Fora. **[LACUNA]** Não há pesquisa sobre o check-in do iFood.

### 3.7 O que faz a pessoa voltar

- **Efeito de progresso em programas de selos** (EUA, experimentos de campo):
  - Kivetz, Urminsky & Zheng. *The Goal-Gradient Hypothesis Resurrected.* **Journal of Marketing Research**, v. 43, n. 1, p. 39–58, 2006 (DOI não conferido). Num cartão real de café ("compre 10, ganhe 1"), a pessoa **compra com mais frequência quanto mais perto está da recompensa**. Um cartão de 12 selos com 2 já carimbados é completado mais rápido que um de 10 vazio. [FATO]
  - Nunes & Drèze. *The Endowed Progress Effect.* **Journal of Consumer Research**, v. 32, n. 4, p. 504–512, 2006. DOI: [10.1086/500480](https://doi.org/10.1086/500480). Num lava-jato, **34%** de quem recebeu cartão com progresso dado resgatou a recompensa, contra **19%** de quem começou do zero. [FATO]
  - **Relevância:** sustenta a sua hipótese de gamificação e mostrar progresso, com base causal. **Atenção:** são estudos de 2006 com cartão físico, num contexto de compra frequente e barata. O efeito em restaurante de ticket alto e visita mensal não está provado.
- **Oferta personalizada como motivo de retorno** 🇧🇷 (Tanjerin, limites acima): 53% citam ofertas personalizadas como o principal fator para nova visita [FATO, autodeclarado].
- **Atendimento e comida** dominam satisfação e intenção de voltar na revisão de Zanetta 2024 [FATO].

### 3.8 Dia útil e fim de semana

- Zanetta 2026 🇧🇷: no almoço de dia útil pesam fatores utilitários (saúde, rapidez, custo); no jantar de fim de semana, hedônicos (ambiente, apresentação). [FATO]
- Galunion 🇧🇷: a marmita ocupa o almoço de quem vai ao trabalho presencial [FATO].
- **Implicação** [INFERÊNCIA]: um mesmo restaurante tem dois produtos, o almoço rápido de terça e o jantar de sábado. O benefício certo e a comunicação certa são diferentes para cada um.

---

## 3B. Comportamento e operação dos restaurantes

### 3B.1 Saúde financeira do setor 🇧🇷

Pesquisas mensais da Abrasel, por matérias de 2026 [FATO, via imprensa]:

| Mês | Com lucro | Equilíbrio | Prejuízo |
|---|---|---|---|
| Março/2026 | 33% | 42% | 25% |
| Julho/2026 | 42% | 37% | 20% |

A Abrasel projeta faturamento do setor de R$ 540 bilhões em 2026 [FATO-ABRASEL]. **Limite:** é amostra de associados, com metodologia na própria Abrasel; não abri os relatórios.

**Implicação** [INFERÊNCIA]: margem é apertada para uma parte grande do setor. Desconto mal desenhado pode empurrar a casa para o prejuízo.

### 3B.2 Horário ocioso

- **Clientes aceitam mudar de horário por incentivo** (EUA, 1 restaurante). Susskind, Reynolds & Tsuchiya, *Cornell Hotel and Restaurant Administration Quarterly*, 2004 (DOI não conferido): cerca de 3 em 4 dos **367** clientes jantariam fora do pico com desconto. Os menores de 30 anos eram mais propensos. [FATO, via fontes secundárias; não li as tabelas] **⚠️ Número em conferência:** outra fonte secundária fala em "2 de cada 3". O PDF original deu erro de acesso em 05/12/2026. Até alguém abrir a tabela, use "a maioria dos clientes" e não cite a fração.
- **Justiça percebida do preço por horário** (vários países). Kimes & Wirtz. *Perceived Fairness of Demand-Based Pricing for Restaurants.* **Cornell HRA Quarterly**, v. 43, n. 1, p. 31–37, 2002. DOI: [10.1177/0010880402431003](https://doi.org/10.1177/0010880402431003).
  - Cupom "2 por 1" e preço por horário do dia foram vistos como os mais justos.
  - Diferenciar fim de semana e dia útil foi visto como menos justo.
  - O enquadramento como **desconto** é mais aceito que **sobretaxa**. [FATO, via fonte secundária]
  - **Relevância:** benefício em dia fraco é aceito; cobrar mais no pico, como a "Reserva Paga", corre mais risco de parecer injusto. [INFERÊNCIA]
- **[LACUNA]** Não achei estudo brasileiro sobre ocupação de salão por horário.

### 3B.3 Indicadores e leitura de dados

O que o dono precisa saber, ordenado do mais útil ao menos útil. Revisado em 05/12/2026 com a validação em [`validacao-3B3-indicadores.md`](validacao-3B3-indicadores.md) (refs. 39 a 50).

**Veredito:** a primeira versão desta lista se sustenta em parte. Visita nova e retorno são os números mais associados a promoção lucrativa, e o gasto do cliente não é. Isso vem de questionários com 324 e 150 negócios nos EUA [FATO, EUA, correlação em autorrelato, refs. 39 e 40]. Três itens mudaram: o 1, o 3 e o 4.

1. **Visitas novas de verdade, separadas das de quem já era cliente.** Nos estudos de cupom, 44% dos usuários se diziam clientes frequentes [FATO, EUA, ref. 42]. Os donos relataram "substancial canibalização", com cerca de 40% de compradores novos [FATO, EUA, ref. 41]. O número de visitas sozinho engana. Com o histórico de delivery e de check-in, uma regra simples, sem IA, separa três grupos: novo para a casa, cliente só do delivery e cliente que já vinha ao salão [INFERÊNCIA].
2. **Retorno dos clientes novos, com o custo da recompensa descontado.** Nos estudos de cupom, "retorno a preço cheio" é o segundo fator mais ligado a lucro [FATO, EUA, refs. 39 e 40]. No Comer Fora, o retorno pela cartela já é visita a preço cheio, porque o selo é ganho numa visita normal e só a visita da recompensa tem custo. Por isso conta como fidelização, com a recompensa rateada entre as visitas da cartela. O que não conta como fidelização é o retorno que só acontece com desconto em toda visita [INFERÊNCIA, revisão de 05/12/2026]. O dono subestima esse retorno quando não o mede [FATO, EUA, ref. 41]. Com cartela de selos, o retorno se concentra perto da recompensa (ref. 9). Por isso o retorno deve ser lido ao lado do progresso na cartela [INFERÊNCIA]. A janela de retorno, de 30, 60 ou 90 dias, não tem base no que li [LACUNA: decidir em entrevista].
3. **Resultado líquido sobre a margem, não sobre a receita.** O custo é o desconto dado a todos, inclusive a quem viria de qualquer jeito. O ganho é a margem das visitas novas e dos retornos, em que margem é receita menos CMV [FATO para o método, refs. 43 e 44; INFERÊNCIA para a fórmula]. Num prato com CMV de 35%, um desconto de 20% sobre o preço leva 20 dos 65 pontos de margem, quase um terço [cálculo, exemplo]. Há sinal de que o dono brasileiro já pensa em CMV: numa dissertação com 49 casas, os gestores deram mais peso a CMV e custo de mão de obra [FATO 🇧🇷, ref. 50, lido só o resumo]. Segundo o Sebrae, 53,1% usam ficha técnica em todos os pratos [🇧🇷, ref. 48, número de associação sem método publicado].
4. **Receita por assento no turno do benefício, comparada ao mesmo turno sem benefício e ao turno de pico vizinho.** Este item substitui "ocupação por horário". Um restaurante pode ocupar 90% das mesas e ainda perder dinheiro se o preço for baixo [FATO, EUA, ref. 44]. Calculada pelo turno inteiro, a receita por assento é confiável. Em janelas de 2 horas, pelo horário de abertura da conta, o erro passa de 40% [FATO, EUA, 1 restaurante, ref. 45]. O turno de pico vizinho entra na comparação porque benefício colado ao pico tira lugar de cliente de preço cheio. Numa simulação de early-bird, a receita real ficou às vezes abaixo de 50% da estimada [FATO, EUA, simulação, ref. 46]. Este item também serve de diagnóstico antes da campanha, porque mostra onde está o horário ocioso [INFERÊNCIA].
5. **Ticket médio com e sem benefício, dentro dos itens 3 e 4, não como cartão próprio.** No estudo com 324 negócios, o gasto do cliente não afetou o lucro da promoção (ref. 39). No estudo com 150, o gasto além do cupom apareceu ligado ao lucro numa comparação simples, mas não na regressão (ref. 40). O resultado é misto [FATO, EUA].

**Indicadores que a primeira versão não tinha:**

- **Parcela do benefício que foi para quem já era cliente**, ou canibalização. Já está dentro do item 1, mas a explicação do resultado deve citá-la [FATO, EUA, refs. 41, 42 e 46].
- **Satisfação da equipe com o cliente do benefício.** Foi um dos dois fatores que previram lucro na regressão com 150 negócios [FATO, EUA, correlação, ref. 40]. O app não tem esse dado, então ele entra como pergunta curta ao dono depois da campanha.
- **O nome "RevPASH" e o CMV como cartão próprio ficam fora da tela principal.** O conceito entra nos itens 3 e 4. Um nome técnico não ajuda quem não usa meta: 56,5% das casas não usam sistema de metas para avaliar a empresa [🇧🇷, ref. 48, número de associação sem método publicado; INFERÊNCIA para a decisão de tela].

**Limites.** Os estudos dos itens 1, 2 e 5 tratam de cupom pré-pago de site de ofertas, com desconto de 50% ou mais. O Comer Fora libera o benefício no check-in e tende a dar desconto menor. A direção dos achados vale para o caso, mas os percentuais não se transferem [INFERÊNCIA]. Só um estudo da lista é experimento de campo, o da cartela de café (ref. 9). Os outros são associação em autorrelato ou simulação e não provam causa.

**[LACUNA] 🇧🇷.** Não achei estudo brasileiro com método aberto sobre como o dono independente avalia uma promoção de salão. Para o dono brasileiro, o que mais pesa no prejuízo é o cliente que falta. Entre as casas com prejuízo em abril de 2024, 73% apontaram queda nas vendas e 65% redução do número de clientes, contra 38% que apontaram o custo de alimentos [FATO 🇧🇷, 2.072 associados da Abrasel, ref. 47]. As entrevistas da §8.3 fecham a lacuna com o roteiro da §4 de `validacao-3B3-indicadores.md`: card sorting dos indicadores, CMV de dois pratos, janela de retorno e limite aceito de canibalização.

**Barreiras de adoção de dados em pequenos negócios** (Europa e EUA, qualidade variada):

- Atitude do gestor, competência técnica, confiança e privacidade.
- Dificuldade de entender os dados e as ferramentas. [FATO, estudos de França, Portugal, Eslovênia e varejo dos EUA, via resultados de busca; não li os textos completos]
- Software de gestão é comum no setor: 83% usam para vendas e 75% para controle financeiro. A própria Abrasel diz que há espaço para crescer em controle de reservas [🇧🇷, mais de 1,5 mil empresários, ref. 49, método não publicado].
- **[LACUNA]** Nenhum estudo brasileiro com metodologia identificável sobre como o dono de restaurante usa ou deixa de usar o Portal do Parceiro ou um CRM.

### 3B.4 Benefício e rentabilidade

- **[LACUNA]** Não achei estudo independente sobre a margem de restaurantes com desconto por horário. O TheFork divulga "reservas 2,5 vezes maiores" no TheFork Fest, que é número da empresa sem contrafactual.
- **Contraponto essencial** [INFERÊNCIA]: o efeito econômico de um benefício depende de **incrementalidade**, que é a visita que não aconteceria sem ele. O dono não tem como medir isso sozinho. É aí que dado e método (grupo de controle, comparação por horário) criam valor que ele não tem.

### 3B.5 CRM e relacionamento

- Mercado global: a DoorDash comprou a SevenRooms (reservas, CRM e marketing de hospitalidade) por cerca de US$ 1,2 bilhão. Concluiu em 13/06/2025 (SEC 10-Q e release da DoorDash) [FATO, EUA]. Plataformas de delivery estão comprando o CRM do salão, e o iFood repete o movimento com Get In e Tagme.
- **[LACUNA]** Não há dado público de quantos parceiros do iFood usam selos ou campanhas do Comer Fora.

---

## 4. Benchmark

Foco no problema que cada um resolve e no espaço que deixa.

| Solução | Problema que resolve | Como entrega valor | Limite ou oportunidade |
|---|---|---|---|
| **Google Maps / Busca / Modo IA** 🇧🇷 | "Onde comer, com lugar, agora?" | Descoberta por mapa e avaliação. Desde 01/12/2026, reserva conversacional por gastronomia, bairro, horário e grupo, via TagMe e GetIn [FATO] | Não tem benefício, fidelidade nem histórico de consumo. Não fala com o restaurante sobre o resultado. **É dono da descoberta por intenção.** |
| **Get In** 🇧🇷 (do iFood desde 04/2026) | Fila e reserva do restaurante | App de descoberta, cardápio e reserva; gestão de fila no restaurante [FATO, App Store e Bloomberg Línea] | Agora é a infraestrutura do iFood. Diferenciar o iFood do Get In não faz sentido; o ponto é o que o iFood soma por cima. |
| **Tagme** 🇧🇷 (investimento do iFood em 09/2026) | Gestão de hospitalidade, reserva e cardápio digital | Presente em "3 mil restaurantes" [FATO-EMPRESA] | Idem. |
| **TheFork** (Europa; marca do Tripadvisor) | Encher mesa vazia | Desconto de até 50% por horário e data, com reserva [FATO-EMPRESA] | Reclamações de desconto não honrado [anedótico]. Mostra o risco de **depender de desconto**. |
| **OpenTable + Uber** (EUA, Canadá, Reino Unido e outros; parceria de 31/03/2025) | Reserva integrada a transporte e delivery | Reserva no app da Uber Eats, benefícios da Uber One, "60 mil restaurantes" na OpenTable [FATO, release da Uber] | Mostra o modelo **super-app com reserva**. Não há benefício por horário ocioso. |
| **DoorDash + SevenRooms** (EUA e global) | CRM, reserva e marketing do salão | Reservas, fila, agregação de avaliações, revenue management, automação de marketing [FATO, release da DoorDash] | É o paralelo mais direto do iFood + Get In + Tagme. Aposta que o restaurante paga por **CRM**, não por desconto. |
| **Zomato dining-out / District** (Índia) | Descobrir restaurante, reservar, usar oferta e **pagar a conta no app** | Na carta aos acionistas de 06/2024, o dining-out roda a "US$ 500 milhões+ de GOV anualizado" e "já é lucrativo". O segmento going-out, que soma dining e eventos, cresceu 106% no GOV em um ano e teve receita de INR 95 crore no trimestre [FATO, ref. 53, lido]. A empresa lançou o app District só para sair de casa [FATO] | É o caso mais próximo de sucesso: **o mesmo app de delivery virou negócio lucrativo de salão**. O pagamento da conta no app dá ao Zomato a visita identificada, que no iFood depende do check-in (§6.3) [INFERÊNCIA]. |
| **Zomato Gold e o #Logout** (Índia, 2019) | Assinatura com benefício "1+1" no salão | Em 08/2019, restaurantes de Delhi, Gurugram e Mumbai, com a associação nacional NRAI, saíram em massa de Zomato Gold, Dineout, EazyDiner e magicpin. Reclamavam de descontos de até 50% que "comem a margem" sem compensação; cerca de 300 casas anunciaram a saída [FATO, ref. 54] | **O alerta mais forte para o Comer Fora.** Desconto pago pelo restaurante sem medir a margem levou à revolta da oferta. A solução do iFood cobra mensalidade, e um benefício que destrói margem vira churn [INFERÊNCIA]. |
| **Swiggy Dineout** (Índia) | Reserva e benefício no salão | O segmento de consumo fora de casa ficou lucrativo no trimestre de jan–mar/2025, com GOV crescendo 41,6% em um ano. A carta atribui a melhora de margem à **receita de publicidade**. No trimestre de jan–mar/2026, eram mais de 52 mil restaurantes ativos por mês [FATO, ref. 55, via trechos de busca; as cartas deram 403] | A monetização que deu certo foi **publicidade paga pelo restaurante**, não comissão sobre desconto [INFERÊNCIA, a conferir na carta]. |
| **Meituan-Dianping** (China) | Descoberta, avaliação e cupom de grupo para consumo no local | A principal receita do segmento de serviço no local vem de marketing vendido ao comerciante: posição paga na busca e oferta em destaque [FATO, fontes secundárias, ref. 56] | É o modelo maduro: o restaurante paga para aparecer, e a plataforma vive de anúncio. Os números variam entre fontes; não abri o relatório anual [LACUNA]. |
| **Restaurant Guru** | "Qual restaurante é bom?" | Agrega avaliações de várias fontes | Não verifiquei descrição ou números nesta rodada. [LACUNA] |
| **Instagram** 🇧🇷 | Desejo e prova visual | Influencia a escolha (Tanjerin; Brazil Panels) [FATO, metodologia fraca] | Não fecha a jornada: sem reserva, benefício nem retorno medido. |

**O espaço que sobra para o iFood** [INFERÊNCIA]:

- O Google ganhou a busca por intenção.
- Get In e Tagme são infraestrutura.
- O iFood tem quatro ativos que ninguém mais junta: (1) a **relação já existente com o restaurante** pelo delivery; (2) o **histórico de pedidos do consumidor perto daquele restaurante**; (3) o **benefício financiado pelo restaurante**; (4) a **identidade no salão** via check-in, Maquinona e totem.
- O espaço defensável é **converter delivery em visita e visita em recorrência, com benefício que não destrói margem**. Achar restaurante não é esse espaço.

**O que os casos internacionais ensinam** [INFERÊNCIA a partir das refs. 53 a 56]:

1. **Funciona e pode dar lucro.** Zomato e Swiggy mostram que um app de delivery consegue construir um negócio lucrativo de salão. Isso valida a aposta do iFood, mas a Índia não é o Brasil, e os números não se transferem.
2. **O dinheiro vem do restaurante pagar por resultado visível**, em anúncio e posição, não da margem queimada em desconto. O restaurante só paga de novo quando enxerga o retorno.
3. **Desconto sem medida de margem gera revolta da oferta.** O #Logout de 2019 é o caso concreto. É o risco que o assistente com margem e grupo de controle ataca.
4. **A visita identificada é o ativo.** O Zomato vê a visita porque a conta é paga no app. No iFood, essa visibilidade depende do check-in e dos outros sinais da §6.3.

---

## 5. Mapa de stakeholders

| Stakeholder | Quer | Dor | Incentivo | Conflito com |
|---|---|---|---|---|
| **Consumidor de almoço em dia útil** | Comer bem, rápido e barato perto do trabalho | Preço; o benefício pode não valer no dia | Desconto imediato | Restaurante, se o benefício for só para outro horário |
| **Consumidor de ocasião** (date, família, celebração) | Acertar o lugar, ter mesa, ter previsibilidade | Medo de errar o ambiente; lotação; falta de prova social do salão | Reserva garantida e confiança | Restaurante, se "Reserva Paga" parecer sobretaxa |
| **Restaurante independente com salão, já parceiro de delivery** | Encher horário ocioso, trazer cliente novo, fazer voltar | Margem apertada; pouco tempo; não sabe se a promoção funcionou | Fluxo incremental com margem | iFood (volume e adesão contra margem dele); consumidor (desconto no pico) |
| **Restaurante só de salão, novo no iFood** (D.O.M., Mocotó) | Reserva e marca, não desconto | Não-comparecimento; mesa nobre mal usada | Reserva Paga e Experiências | Lógica de desconto do Comer Fora |
| **Equipe do salão** (garçom, hostess) | Operar sem fricção | Validar check-in e benefício no meio do serviço | Gorjeta e menos atrito | Produto, se o check-in exigir passo manual [HIPÓTESE] |
| **iFood — Novos Negócios** | Adoção (meta fictícia de 2,5 para 5 mi), restaurante ativo, dado de salão | Baixa divulgação no salão ([FICTÍCIO] 20%); cold start de avaliações | Ecossistema, mensalidade, 10% da receita no salão | Restaurante (margem) e consumidor (privacidade) |
| **Agência de marketing do restaurante** | Mostrar resultado ao cliente dela, o restaurante | Dado de salão disperso e sem prova de efeito | Relatório que justifique o contrato | Restaurante, se o relatório inflar o efeito da campanha [INFERÊNCIA] |
| **Google** | Ser a porta da intenção | — | Tráfego e anúncios | Concorrente na descoberta e parceiro da GetIn |
| **Regulador e titular de dados (LGPD)** | Uso legítimo e transparente | Dados de consumo compartilhados com o restaurante | — | iFood e restaurante, se o uso for opaco |

A agência entrou na tabela por causa de um vídeo patrocinado (#publi) no Instagram. Nele, o dono de um restaurante de São Paulo apresenta o Comer Fora como solução "para donos de restaurante, agências de marketing e clientes" [FATO: o post existe e é pago; visto pela Ana em 05/12/2026]. Por ser pago, o depoimento não serve de evidência de resultado, mas mostra como o iFood posiciona o produto.

**Conflito central** [INFERÊNCIA]: o **consumidor** quer benefício quando quer sair, muitas vezes no pico. O **restaurante** quer dar benefício quando está vazio. O **iFood** quer volume de uso. Uma solução que só aumenta conversão de benefício em horário de pico **piora** o restaurante. Uma que só enche horário morto **frustra** o consumidor, se não for comunicada como plano.

---

## 6. Jornada atual

### 6.1 Consumidor: descoberta → reserva → chegada → consumo → retorno

| Etapa | O que existe (fonte) | Fricção possível | Tipo |
|---|---|---|---|
| **Conhecimento** | Seção na home no lançamento (Exame, Diário I&C, 04/2026). "Menu" (Canaltech, 04/2026). Ícone "Reservas" na grade principal (Mobile Time, 06/2026). | Você achou no **menu lateral** em 12/2026. Ou o ponto de entrada mudou, ou difere entre "Reservas" e "Comer Fora", ou há teste A/B. | [OBS-ANA] contra [FATO] de lançamento → [HIPÓTESE] de descoberta baixa |
| **Descoberta** | Lista de restaurantes com desconto ou cashback | Ordenação não reflete se o benefício vale **agora**. Benefício de seg-qui mostrado no sábado. | [OBS-ANA], 1 sessão |
| **Entendimento do benefício** | Check-in libera a vantagem (várias fontes) | Regra e condição (dia, horário, mínimo, primeira visita) podem não estar claras | [HIPÓTESE] |
| **Reserva** | Simples, Paga, Experiências; restaurante valida (Mobile Time) | Janela varia por restaurante: num caso só hoje e amanhã; noutro, de 06/12 a 19/12/2026, 14 dias a partir do dia seguinte [OBS-ANA, 05/12/2026]. Bate com o relato do Ama.zo, que abre no máximo duas semanas para reduzir no-show. Validação pelo restaurante cria espera e incerteza. | [OBS-ANA] → janela provavelmente configurada pelo restaurante [HIPÓTESE] |
| **Chegada** | Check-in no app. "Como chegar" abre direto o Google Maps [OBS-ANA, 05/12/2026] | A navegação sai do iFood; ninguém lembra o usuário do check-in na hora em que ele chega. Sinal ruim, esquecer o check-in, garçom sem saber validar. | [OBS-ANA] + [HIPÓTESE] |
| **Consumo e pagamento** | Desconto na conta ou cashback; Maquinona no piloto de 2025 | Desconto não aplicado | [HIPÓTESE]; anedota do TheFork |
| **Avaliação** | Pós-visita, página com avaliações e imagens (Canaltech, Diário I&C) | Você não achou avaliações: volume baixo ou exibição limitada | [OBS-ANA] → [HIPÓTESE] de cold start |
| **Retorno** | Selos, cashback, campanhas do restaurante | Progresso de selos pouco visível; sem resumo de economia | [OBS-ANA] → [HIPÓTESE] |

### 6.2 Restaurante

| Etapa | O que existe | Fricção possível |
|---|---|---|
| Adesão | Mensalidade [FATO-IFOOD]; integração Get In e Tagme | Valor da mensalidade e esforço de configuração desconhecidos [LACUNA] |
| Desenho do benefício | Primeira visita por perfil; cartela de selos; cashback [FATO] | Qual desconto, para quem, em que horário, com qual custo? Sem simulação de margem [HIPÓTESE] |
| Divulgação no salão | — | [FICTÍCIO] só 20% divulgam: material, treino da equipe |
| Operação | Validação de reserva; check-in | Carga sobre a equipe no pico [HIPÓTESE] |
| Leitura de resultado | Histórico de consumo, "acompanhamento de resultados" [FATO] | Dado sem interpretação; nada sobre incrementalidade [HIPÓTESE] |
| Ajuste | Sugestões de campanha anunciadas [FATO-IFOOD] | Não se sabe se existem na prática nem como são [LACUNA] |

### 6.3 Funil de crescimento: onde cada etapa pode quebrar

| Etapa | Definição operacional proposta | Gargalo suspeito | Evidência |
|---|---|---|---|
| Conhecimento | Usuário do iFood exposto ao Comer Fora no mês | Ponto de entrada fora da home | [OBS-ANA] |
| Descoberta | Abriu a página de um restaurante do Comer Fora | Lista irrelevante para o momento | [OBS-ANA] |
| Ativação | **Primeiro check-in com benefício** | Regras pouco claras; benefício fora do dia | [HIPÓTESE] |
| Conversão | Visita com check-in sobre visualização ou reserva | Validação de reserva; no-show | [HIPÓTESE] |
| Retenção | 2ª visita no mesmo ou em outro restaurante em até 60 dias | Progresso invisível; benefício só de primeira visita | [HIPÓTESE] |
| Recorrência | Visitas por usuário ativo por mês | Desconto atrai caçador de oferta | [FATO, EUA] Byers et al. |

**Observação crítica, revisada.** No app, o check-in é o único ponto em que o **consumidor se identifica** na visita. Sem ele, a visita não aparece no funil do Comer Fora: o funil mede **uso do benefício**, não **visita**. [INFERÊNCIA]

O iFood tem **outros sinais possíveis** no salão, e a primeira versão desta frase ignorava isso:
- Reserva: mostra intenção, não comparecimento.
- Maquinona e iFood Pago no pagamento.
- Totem: a premissa de partida fala em telefone compartilhado [FICTÍCIO].
- PDVs comprados: Saipos, Opdv, 3S Checkout (Bloomberg Línea, 02/06/2025) [FATO].

Não há fonte pública dizendo se esses sinais são cruzados com o usuário do app [LACUNA]. O ponto que fica de pé: **para o restaurante, a métrica do Comer Fora cobre só uma fração das visitas, e ninguém diz qual fração.**

**Métrica proposta:** cobertura de identificação = visitas identificadas (check-in) ÷ visitas totais (comandas ou cupons no PDV), por restaurante e por horário.

**Como validar neste trabalho:**
- No app: uma reserva sem check-in dá selo ou benefício?
- Com 3 donos: "você sabe quantos clientes do salão vieram pelo iFood?"
- No salão: há QR code ou aviso do Comer Fora?

---

## 7. Diagnóstico dos possíveis gargalos

Ordem do que tem mais suporte para o que tem menos:

1. **Descompasso de tempo entre benefício e intenção** (consumidor e restaurante).
   - O benefício é desenhado para horário ocioso [FATO-IFOOD]. A interface aparentemente não separa "vale agora" de "vale outro dia" [OBS-ANA]. A janela de reserva é curta [OBS-ANA].
   - Zanetta 2026 mostra que a ocasião muda o critério [FATO 🇧🇷].
   - Este é o achado que liga as suas observações de consumidor ao objetivo do restaurante.
2. **Restaurante sem ferramenta para desenhar benefício com margem e ler incrementalidade.**
   - Margem apertada [FATO 🇧🇷 Abrasel]. Desconto pode atrair cliente pior [FATO, EUA].
   - O iFood anunciou "sugestões", sem detalhe [FATO-IFOOD].
   - A dor do dono não foi medida [LACUNA].
3. **Ativação do lado da oferta** (divulgação no salão, equipe, configuração). A premissa de partida sinaliza isso com números fictícios [FICTÍCIO]. Sem dado público.
4. **Prova social presencial fraca** (cold start de avaliações). Avaliação tem efeito causal na demanda [FATO, EUA]. Há [OBS-ANA] de ausência. O volume real é desconhecido.
5. **Progresso de fidelidade pouco visível.** Base teórica e experimental forte [FATO, EUA 2006]. Contexto diferente: ticket alto e baixa frequência.
6. **Descoberta da funcionalidade** (menu lateral). É a observação mais óbvia e a menos interessante para um produto de IA. Resolve-se com posicionamento de interface e teste A/B, sem IA. O iFood já tem time de growth fazendo isso. [INFERÊNCIA]

---

## 8. Hipóteses e evidências

### 8.1 Ficha por problema

#### P1. Descompasso de tempo: o benefício não encontra a pessoa no momento certo

| Pergunta | Resposta |
|---|---|
| Quem enfrenta? | Consumidor que decide para hoje e restaurante que quer encher dia fraco |
| Dor | O consumidor vê benefício que não vale agora, se frustra e perde confiança. O restaurante tem a oferta vista na hora errada e o horário ocioso segue vazio. |
| Momento | Descoberta e reserva |
| Impacto | Usuário: tempo perdido e desconfiança. Negócio: ativação menor; benefício do restaurante sem visita. |
| Evidências | Objetivo declarado de horário ocioso [FATO-IFOOD]; ocasião muda o critério [FATO 🇧🇷]; benefício seg-qui no sábado e reserva só hoje/amanhã [OBS-ANA, 1 sessão]; clientes aceitam mudar de horário por incentivo [FATO, EUA, 1 restaurante] |
| Dados necessários | % de benefícios exibidos fora da validade no momento da sessão; CTR e check-in por "vale agora" contra "vale outro dia"; janela de reserva por restaurante |
| O que não sabemos | Se a ordenação já considera validade (a sua sessão pode ter sido exceção); por que a janela é curta (configuração do restaurante, regra do produto ou integração) |
| Como validar | (a) Auditoria do app em 2 ou 3 endereços × dia útil e sábado × 3 horários, com prints datados; contar quantos dos 10 primeiros cards valem agora. (b) Mesmo restaurante no iFood, no app Get In e no Modo IA do Google: comparar a janela. (c) Teste de usabilidade com 5 pessoas: "ache um lugar para jantar hoje com benefício". |

#### P2. O restaurante não consegue desenhar benefício rentável nem saber se funcionou

| Pergunta | Resposta |
|---|---|
| Quem enfrenta? | Dono ou gerente de restaurante independente com salão, já parceiro do delivery |
| Dor | Não sabe qual desconto dar, a quem, em que horário, quanto custa e se a visita foi nova |
| Momento | Desenho do benefício e leitura de resultado |
| Impacto | Restaurante: margem e decisão às cegas. iFood: churn da mensalidade e benefício ruim exposto ao consumidor. Consumidor: benefício irrelevante. |
| Evidências | Margem apertada [FATO 🇧🇷 Abrasel]; desconto atrai avaliadores mais críticos [FATO, EUA]; barreiras de dados em pequenos negócios [FATO, Europa e EUA, qualidade variada]; o iFood anuncia sugestões [FATO-IFOOD] |
| Dados necessários | Por restaurante: receita e assentos por turno; CMV médio ou por prato; custo do benefício; visitas separadas em novo, só delivery e já vinha ao salão; retorno pela cartela com a recompensa rateada; base de comparação sem benefício e turno de pico vizinho (ver §3B.3) |
| O que não sabemos | **Se o dono sente essa dor ou se acha que "promoção é intuição"**; o que o Portal do Parceiro já mostra; se as "sugestões" já existem |
| Como validar | 3 a 5 entrevistas de 20 minutos com donos (roteiro na §8.3); leitura das páginas públicas de ajuda do Portal do Parceiro sobre Comer Fora; demonstração de protótipo em papel: "este relatório te ajudaria a decidir?" |

#### P3. Baixa ativação do lado da oferta

| Pergunta | Resposta |
|---|---|
| Quem enfrenta? | iFood e restaurante |
| Dor | Restaurante aderiu mas não divulga no salão nem treina a equipe, então o cliente não faz check-in |
| Momento | Adesão e operação |
| Impacto | Menos visitas identificadas; dado de salão incompleto |
| Evidências | Só número fictício de partida (20%) |
| O que não sabemos | Taxa real; causas (material, tempo, desconfiança) |
| Como validar | Visitar ou ligar para 5 restaurantes do Comer Fora e observar se há sinalização; entrevista |

#### P4. Prova social presencial fraca

| Pergunta | Resposta |
|---|---|
| Quem enfrenta? | Consumidor de ocasião |
| Dor | Insegurança sobre ambiente e experiência no salão |
| Evidências | Efeito causal de avaliação na demanda [FATO, EUA]; avaliação pós-visita no desenho [FATO]; ausência na sua sessão [OBS-ANA] |
| O que não sabemos | Volume de avaliações por restaurante; se a nota do delivery aparece e confunde |
| Como validar | Auditoria: em 20 restaurantes do Comer Fora, contar avaliações presenciais visíveis |

#### P5. Progresso de fidelidade invisível

| Pergunta | Resposta |
|---|---|
| Quem enfrenta? | Consumidor recorrente e restaurante com selos |
| Evidências | Efeito de proximidade da meta e progresso dado [FATO, EUA 2006, café e lava-jato]; [OBS-ANA] |
| O que não sabemos | Quantos restaurantes usam selos; se a cartela já mostra progresso |
| Como validar | Auditoria do app; teste A/B em produção (fora do alcance deste trabalho) |

#### P6. Descoberta da funcionalidade

| Pergunta | Resposta |
|---|---|
| Evidências | [OBS-ANA] contra matérias que descrevem seção na home e ícone na grade |
| Como validar | Prints datados de várias contas e cidades. É um problema de posicionamento. **A IA não é a ferramenta certa.** |

### 8.2 Árvore de problemas

```
CONSEQUÊNCIAS
  ├─ Consumidor desconfia do benefício e não volta ao Comer Fora (ativação e recorrência baixas)
  ├─ Restaurante paga benefício sem visita nova (margem ↓) ou tem horário ocioso vazio
  └─ iFood: churn da mensalidade; dado de salão incompleto; meta de usuários ativos ameaçada

PROBLEMA CENTRAL
  O benefício do Comer Fora não gera visita incremental e recorrente de forma previsível:
  o benefício certo não chega à pessoa certa no momento certo, e ninguém sabe se funcionou.

CAUSAS
  Lado do consumidor
  ├─ Lista não separa "vale agora" de "vale outro dia"                          [OBS-ANA]
  ├─ Reserva com janela curta impede planejar para o dia em que vale            [OBS-ANA]
  ├─ Regra do benefício e do check-in pouco clara                               [HIPÓTESE]
  └─ Pouca prova social presencial                                              [HIPÓTESE]
  Lado do restaurante
  ├─ Benefício desenhado por intuição, sem simular custo nem público-alvo       [HIPÓTESE]
  ├─ Sem leitura de incrementalidade (visita nova ou que viria de qualquer jeito) [INFERÊNCIA]
  └─ Pouca divulgação no salão e equipe pouco treinada                          [FICTÍCIO]
  Lado da plataforma
  ├─ Visita só é vista com check-in                                             [INFERÊNCIA]
  └─ Ponto de entrada pouco visível                                             [OBS-ANA]
```

### 8.3 Validações para fazer antes de construir

Custo baixo; cabem em meio dia.

1. **Auditoria do app.**
   - 3 endereços em SP (centro empresarial, bairro residencial, bairro boêmio) × sábado e dia útil × almoço e jantar.
   - Para os 10 primeiros cards, anote: o benefício vale agora? Qual a janela de reserva? Há avaliações presenciais? Há selos?
   - Fotografe com data.
   - **Produto:** tabela de 60 linhas. É dado público observado por você, sem dado pessoal.
2. **Janela de reserva comparada.** Os mesmos 3 restaurantes no iFood, no app Get In e no Modo IA do Google. Se os outros abrem mais dias, a limitação é do iFood. Se todos limitam, é configuração do restaurante.
3. **Entrevista com 3 a 5 donos.** Pode ser restaurante do seu bairro, não precisa ser parceiro. Perguntas:
   - Quando o salão fica vazio?
   - Já fez promoção para encher? Como decidiu o valor?
   - Como soube se funcionou?
   - Olha algum painel (iFood, PDV, planilha)? Com que frequência?
   - Se alguém te dissesse "terça 15h: ofereça X a quem já pede delivery a 1 km, custo estimado Y", você usaria? Confiaria?
4. **Entrevista ou teste com 5 consumidores.** Tarefa cronometrada: "escolha onde jantar sábado com um benefício". Anote tempo, dúvidas e abandono.
5. **Avaliações públicas do app.** Busque "comer fora" e "reserva" nas avaliações da Play Store e da App Store. Use só contagem e categorias, sem dado pessoal.

**Critério de mudança de direção:** se nas entrevistas 3 de 5 donos disserem que não precisam disso ou que já têm no Portal, P2 cai e P1 sobe.

### 8.4 Classificação dos dados deste trabalho

| Tipo | Exemplos | Uso permitido |
|---|---|---|
| **Público** | Matérias, artigos, regras públicas do produto, sua auditoria do app | Base do diagnóstico, com citação |
| **Fictício de partida** | 2,5 → 5 mi; 20% divulgam; +500 mil reservas | Só para enquadrar o desafio e dar ordem de grandeza na apresentação, sempre rotulado |
| **Sintético** | Restaurantes, horários, visitas e benefícios gerados por você | Demonstrar que a solução funciona. **Não prova comportamento real.** |
| **Hipotético** | "Benefício na terça traz X% de visitas novas" | Parâmetros de simulação, explícitos e ajustáveis |
| **Interno real do iFood** | Qualquer dado de usuário ou restaurante real | **Proibido** (regra de partida) |
| **Pessoal de terceiros** | Nomes e telefones de clientes, avaliações com nome | **Proibido** |
| **Entrevista com dono** | Respostas de 3 a 5 donos sobre como decidem promoção | Permitido como pesquisa, com consentimento. Citar sem nome da pessoa nem da casa ("dono de restaurante em Recife"). Não colocar no banco do produto. Apagar os áudios depois do trabalho. |

---

## 9. Definição: problema prioritário e público principal

### 9.1 Problem statements

- **P1 (consumidor):** *Quem quer sair para comer, numa ocasião e num dia concretos, precisa saber rápido quais benefícios valem para aquele momento e planejar para o dia em que o benefício vale. Hoje vê benefícios fora da validade e só reserva para hoje ou amanhã, o que gera frustração e desperdiça o benefício que o restaurante criou para horários vazios.* [HIPÓTESE, a validar]
- **P2 (restaurante):** *O dono de restaurante independente parceiro do iFood precisa decidir qual benefício oferecer, a quem e em qual horário para trazer cliente novo ao salão sem perder margem, e saber depois se funcionou. Hoje decide por intuição, com dados que não sabe interpretar e sem saber se a visita foi incremental.* [HIPÓTESE, a validar]

### 9.2 Jobs to Be Done

- **Consumidor (P1):** "Quando vou sair para [ocasião] [hoje ou num dia que posso escolher], quero achar um lugar que combine com o momento e onde meu benefício vale de verdade, para não gastar mais nem passar vergonha na hora da conta."
- **Restaurante (P2):** "Quando vejo meu salão vazio às terças e quintas, quero saber qual oferta fazer e para quem, e quanto vai me custar, para encher sem dar desconto a quem viria de qualquer jeito."
- **iFood:** "Quando um restaurante entra no Comer Fora, quero que ele veja resultado nas primeiras semanas, para que fique, divulgue e traga o consumidor de volta."

### 9.3 How Might We

- Como poderíamos fazer o consumidor ver primeiro o que vale **agora** e transformar o que vale **outro dia** num plano com reserva?
- Como poderíamos ajudar o restaurante a **escolher o benefício com custo estimado** antes de publicar?
- Como poderíamos mostrar ao restaurante, em linguagem simples, **se o benefício trouxe gente nova** e o que ajustar?
- Como poderíamos fazer o consumidor **ver o progresso** até a próxima recompensa?

### 9.4 Matriz de priorização dos problemas (preliminar)

É a priorização de **problemas**, não de soluções. A matriz final das três soluções é tarefa do Develop (§10). Notas de 1 a 5; pesos da sua proposta.

| Critério (peso) | P1 Tempo (consumidor) | P2 Benefício rentável (restaurante) | P3 Ativação de oferta | P4 Prova social | P5 Progresso de selos | P6 Descoberta |
|---|---|---|---|---|---|---|
| Impacto no negócio (25%) | 4 | 5 | 4 | 3 | 3 | 3 |
| Intensidade da dor (20%) | 3 | 4* | 3 | 3 | 2 | 2 |
| Viabilidade em 3 dias (20%) | 4 | 4 | 2 | 3 | 5 | 5 |
| Adequação da IA (15%) | 3 | 5 | 3 | 4 | 1 | 1 |
| Dados disponíveis (10%) | 3 | 3 | 1 | 2 | 4 | 4 |
| Diferenciação (10%) | 3 | 4 | 2 | 2 | 2 | 1 |
| **Total ponderado** | **3,45** | **4,30** | **2,75** | **2,95** | **2,90** | **2,80** |
| Risco principal | Google já cobre a busca por intenção | Recomendação financeira errada; dor não validada | Fora do produto digital | Avaliação sintética não convence | Dor fraca para ticket alto | IA forçada |

\* Nota condicionada à validação com donos (§8.3, item 3). Sem ela, P2 cai para 3 e o total fica em 4,10, ainda à frente.

**Justificativa das notas que decidem:**

- **P2, adequação da IA = 5.** O dono precisa transformar números (receita por assento no turno, margem, visitas novas contra canibalização) em **decisão e explicação em português simples**, e redigir a campanha. Cálculo e regra ficam no determinístico; a IA explica, compara cenários e redige. É uma função clara que uma tabela sozinha não cumpre.
- **P1, adequação da IA = 3.** Ordenar por validade e horário é **regra determinística**. A IA só agrega para interpretar a ocasião em texto livre, e o Google já faz isso.
- **P6, adequação = 1.** É posição de botão.

**Peso do risco.** P2 tem o **maior risco de IA**: recomendação que destrói margem ou número inventado. A mitigação é estrutural: o LLM não calcula, só explica números calculados e mostra a fonte de cada número. P1 tem o maior **risco de diferenciação** (Google). Considerados os dois, P2 continua à frente, desde que o dono confirme a dor.

### 9.5 Público principal recomendado e por quê

**Recomendação:** **restaurante independente com salão, já parceiro do iFood, com o problema P2.** Ele incorpora a principal causa de P1: o benefício mal posicionado no tempo nasce na decisão do restaurante.

**Por quê:**

1. **O problema é anterior ao do consumidor.** Num marketplace de dois lados, benefício irrelevante na vitrine é sintoma de benefício mal desenhado na origem. Resolver no restaurante melhora o que o consumidor vê.
2. **É a métrica de negócio do iFood.** O Comer Fora não ganha dinheiro com reserva [FATO-IFOOD]. Ganha se o restaurante **fica** e se o **ecossistema** cresce. Restaurante que vê resultado em semanas é a alavanca. A premissa de partida aponta a ativação da oferta como gargalo [FICTÍCIO].
3. **É onde a IA tem função insubstituível e controlável.** Explicação de desempenho e redação de campanha sobre números calculados por regra.
4. **Responde ao risco que quem olha o negócio vai levantar:** incrementalidade e margem.

**Contrapontos honestos:**

- **A dor do dono não está medida** [LACUNA]. Sem 3 a 5 conversas, a escolha é aposta informada.
- **O iFood já anunciou "sugestões de campanha"** [FATO-IFOOD]. O diferencial precisa ser explícito: **simulação de custo e margem antes de publicar, e leitura de incrementalidade com comparação por horário depois**. Não é "a IA sugere uma campanha".
- **Demonstração.** Quem assiste à demonstração é usuário do app, e uma tela de consumidor emociona mais. Mitigação: a jornada do restaurante termina mostrando **como o benefício aparece para o consumidor**, com o "vale terça, reserve agora".
- **Dados.** Tudo será sintético. O produto demonstra o funcionamento, não prova o efeito. Isso precisa estar escrito na tela e na apresentação.

**O que mudaria esta escolha:** a validação 1 mostra que a ordenação já respeita a validade (P1 enfraquece); a validação 3 mostra que donos não querem ou já têm a ferramenta (P2 enfraquece, P1 vira principal). Nesse caso, o caminho é P1 com **planejamento por tempo**: "vale agora" separado de "planeje para terça", com reserva no dia em que vale, que é o espaço que o Google não cobre por não ter benefício.

### 9.6 Revisão de 05/12/2026: assistente do consumidor contra assistente do restaurante

Pergunta: um assistente do consumidor com gamificação, filtros e sugestão por clima e dia seria mais forte que o do restaurante?

| Componente do assistente do consumidor | Evidência | Leitura |
|---|---|---|
| Assistente de IA que entende preferências pelo histórico | O iFood já tem o **Ailo**, desde 10/2025: assistente generativo no app e no WhatsApp, "com base no histórico de consumo". Piloto com mais de 70 mil pessoas; "48% mais chances de uma busca se transformar em carrinho" [FATO-IFOOD, ref. 60]. Desde 01/12/2026, o Modo IA do Google reserva mesa por conversa no Brasil (ref. 29) | Já existe dos dois lados. É natural perguntar por que não estender o Ailo [INFERÊNCIA] |
| Sugestão por clima | Chuva média a forte reduziu as visitas a restaurantes em 7,4% em média, e chuva leve em 1,6%. Dados de 2018 de Nova York, Atlanta e Chicago, num painel de visitas da Foursquare [FATO, EUA, empresa, ref. 61] | O efeito existe, mas é moderado e dos EUA; no Brasil não há dado [LACUNA]. Serve de sinal, não de diferencial |
| Gamificação | Revisão de estudos empíricos: efeitos positivos, mas "greatly dependent on the context" e nos usuários [FATO, ref. 62]. Cartela de selos tem base causal (refs. 9 e 10) e **já existe no Comer Fora** (ref. 57). Não achei experimento revisado por pares de sequência ou medalha em visita a restaurante; os números que circulam são de fornecedores, sem grupo de controle [LACUNA] | O que tem evidência já está no produto. O resto não tem prova |
| Filtros específicos | Meta-análise com 50 experimentos e 5.036 pessoas: o efeito médio de ter muitas opções é "virtually zero", com muita variação entre estudos [FATO, ref. 63, só o resumo]. A ocasião muda o critério de escolha 🇧🇷 (§3.1) | Filtro por ocasião tem base; mais filtros, por si, não tem evidência de ajudar |
| O que faz usar mais | 74% reduziram gasto com alimentação fora 🇧🇷 (§3.2); 53% citam oferta personalizada como motivo de voltar 🇧🇷, autodeclarado (§3.7); avaliação muda demanda, com desenho causal (§3.3) | O motor de uso do consumidor é **benefício que vale a pena** e confiança. O benefício é desenhado pelo restaurante, o que leva de volta ao P2 [INFERÊNCIA] |

**Conclusão** [INFERÊNCIA]: a rota do consumidor concorre com o Ailo e com o Google, e as peças que a diferenciariam têm evidência fraca ou já estão no produto. A rota do restaurante tem evidência do próprio iFood de que o gap existe: R$ 99 por mês, medição por "antes vs depois", Toqan e iFood IA sem o salão (§2.2). A recomendação da §9.5 continua de pé. Do lado do consumidor, entram no MVP só a prévia da cartela e o clima como sinal do diagnóstico.

---

## 10–19. Develop e Deliver (em aberto)

> **Escopo fechado em 05/12/2026:** rota do restaurante, com o nome **Casa Cheia, o copiloto de salão do Comer Fora**. Escopo em `escopo-mvp-casa-cheia.md`. A pergunta "o Comer Fora se paga?" foi trocada por "quanto o Comer Fora trouxe de novo e o que fazer para trazer mais". A medição contra o controle continua, agora como meio de ajustar, e não como auditoria do produto.

Ficam para depois da sua decisão sobre o público e da validação da §8.3. O que já sai do Discover/Define para essas seções:

- **§10 (três oportunidades):** O1 = assistente de benefício rentável para o restaurante (P2); O2 = descoberta por tempo e ocasião para o consumidor (P1); O3 = painel de progresso e economia do consumidor (P5). Cada uma comparada em determinístico, GenAI e híbrido.
- **§13 (métricas, rascunho para O1):**
  - Resultado: **margem incremental por real de benefício** no turno-alvo contra a semana-base. Conta visita de cliente novo e retorno pela cartela, desconta a recompensa rateada e o benefício dado a quem já vinha (§3B.3).
  - Processo: % de restaurantes que publicam benefício depois da simulação.
  - Proteção: parcela do benefício que foi para quem já era cliente; receita por assento no turno de pico vizinho (não pode cair); nota de avaliação de visitas com benefício contra sem benefício (risco Byers et al.).
- **§17 (riscos já identificados):** LLM inventar número; recomendação que destrói margem; dado sintético lido como prova; prompt injection via texto do restaurante; LGPD no perfil de cliente.
- **§18 (ideia de POC para O1):** 10 restaurantes sintéticos com curvas de ocupação; o motor de regra calcula cenários; o LLM explica e redige. Critério de sucesso: **0 números no texto do LLM que não existam na saída do motor**, verificado automaticamente, e avaliação cega de clareza por 3 pessoas.

---

## 20. Referências

### Acadêmicas

1. Zanetta, L. D.; Xavier, M.; Hakim, M. P.; Stedefeldt, E.; Zanin, L. M.; Medeiros, C. O.; da Cunha, D. T. *How does the consumer choose a restaurant? An overview of the determinants of consumer satisfaction.* Food Research International, 186, 114369, 2024. DOI: [10.1016/j.foodres.2024.114369](https://doi.org/10.1016/j.foodres.2024.114369). PubMed: <https://pubmed.ncbi.nlm.nih.gov/38729728/> 🇧🇷 (autores)
2. Zanetta, L. D.; Hakim, M. P.; Cherfan, C. D.; Araújo, R. C. F.; Stedefeldt, E.; Zanin, L. M.; Medeiros, C. O.; da Cunha, D. T. *What matters when and where: contextual dynamics of restaurant selection in everyday dining.* Consumer Behavior in Tourism and Hospitality, 21(3), 461–480, 2026 (on-line em 28/11/2025). DOI: [10.1108/CBTH-06-2025-0151](https://doi.org/10.1108/CBTH-06-2025-0151) 🇧🇷
3. Azevedo, L. G. M. R. P. P.; Moura, L. R. C.; Souki, G. Q. *Escolhendo um restaurante...* Revista Turismo em Análise, 28(2), 224–244, 2017. DOI: [10.11606/issn.1984-4867.v28i2p224-244](https://doi.org/10.11606/issn.1984-4867.v28i2p224-244) 🇧🇷
4. Anderson, M.; Magruder, J. *Learning from the Crowd: Regression Discontinuity Estimates of the Effects of an Online Review Database.* The Economic Journal, 122(563), 957–989, 2012. <https://econpapers.repec.org/RePEc:ecj:econjl:v:122:y:2012:i:563:p:957-989> (EUA; DOI não conferido)
5. Luca, M. *Reviews, Reputation, and Revenue: The Case of Yelp.com.* HBS Working Paper 12-016, 2011. <https://econpapers.repec.org/RePEc:hbs:wpaper:12-016> (EUA)
6. Byers, J. W.; Mitzenmacher, M.; Zervas, G. *Daily Deals: Prediction, Social Diffusion, and Reputational Ramifications.* arXiv:1109.1530, 2011. DOI: [10.48550/arXiv.1109.1530](https://doi.org/10.48550/arXiv.1109.1530) (EUA)
7. Kimes, S. E.; Wirtz, J. *Perceived Fairness of Demand-Based Pricing for Restaurants.* Cornell HRA Quarterly, 43(1), 31–37, 2002. DOI: [10.1177/0010880402431003](https://doi.org/10.1177/0010880402431003) (vários países)
8. Susskind, A.; Reynolds, D.; Tsuchiya, E. *An Evaluation of Guests' Preferred Incentives to Shift Time-Variable Demand in Restaurants.* Cornell HRA Quarterly, 45(1), 68–84, 2004. DOI 10.1177/0010880403260108, citado em listas de referência e não aberto. <https://ecommons.cornell.edu/handle/1813/71857> (EUA; números via fontes secundárias; fração "3 em 4" contra "2 em 3" em conferência)
9. Kivetz, R.; Urminsky, O.; Zheng, Y. *The Goal-Gradient Hypothesis Resurrected.* Journal of Marketing Research, 43(1), 39–58, 2006. PDF: <https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf> (EUA; DOI não conferido)
10. Nunes, J. C.; Drèze, X. *The Endowed Progress Effect.* Journal of Consumer Research, 32(4), 504–512, 2006. DOI: [10.1086/500480](https://doi.org/10.1086/500480) (EUA)
11. Kellogg Insight. *Are Reservations Recommended?* (sobre Alexandrov & Lariviere). <https://insight.kellogg.northwestern.edu/article/are_reservations_recommended> (EUA; fonte secundária)

### Imprensa: Comer Fora e iFood (todas acessadas em 05/12/2026)

12. Exame, Isabela Rovaroto, 29/04/2026. <https://exame.com/negocios/do-delivery-ao-salao-como-o-ifood-quer-ocupar-mesas-vazias-em-restaurantes/>
13. Mobile Time, Karina Merli, 29/04/2026. <https://www.mobiletime.com.br/noticias/29/04/2026/ifood-anuncia-app-para/>
14. InfoMoney, Iuri Santos, 29/04/2026. <https://www.infomoney.com.br/business/com-aquisicao-do-get-in-ifood-agora-quer-levar-clientes-para-dentro-dos-restaurantes/>
15. Bloomberg Línea, Marcos Bonfim, 29/04/2026. <https://www.bloomberglinea.com.br/tech/do-delivery-ao-salao-do-restaurante-ifood-adquire-100-da-startup-de-reservas-get-in/>
16. CNN Brasil, Beatriz Oliveira, 29/04/2026. <https://www.cnnbrasil.com.br/economia/negocios/ifood-anuncia-compra-da-get-in-startup-de-reservas-de-restaurantes/>
17. Canaltech, André Lourenti Magalhães, 30/04/2026. <https://canaltech.com.br/apps/alem-do-delivery-ifood-vai-oferecer-desconto-para-visitar-restaurantes/>
18. Diário Indústria & Comércio, 30/04/2026. <https://www.diarioinduscom.com.br/Noticias/882076/ifood_para_comer_fora:_empresa_aposta_em_novo_produto_para_impulsionar_consumo_presencial_em_restaurantes>
19. 55content, 30/04/2026. <https://55content.com.br/noticia/ate-o-final-do-ano-sera-possivel-fazer-reservas-em-restaurantes-pelo-ifood/>
20. Seu Crédito Digital, Juliana Peixoto, 30/04/2026 e 05/05/2026. <https://seucreditodigital.com.br/ifood-comer-fora-funcao-restaurantes/> · <https://seucreditodigital.com.br/ifood-comer-fora-consumo-presencial/>
21. Mobile Time, Isabel Butcher, 10/06/2026. <https://www.mobiletime.com.br/noticias/10/06/2026/ifood-reservas-de-mesa/>
22. GiroNews, 15/06/2026. <https://gironews.com/food-service/ifood-lanca-funcionalidade-de-reserva-de-mesa/>
23. InfoMoney / Agência O Globo, 16/09/2026. <https://www.infomoney.com.br/business/ifood-lanca-servico-de-entrega-para-lojas-fora-do-app-em-parceria-com-nuvemshop/>
24. Forbes Brasil, Camila Pati, 16/09/2026. <https://forbes.com.br/forbes-money/2026/09/o-plano-de-r-24-bilhoes-do-ifood-para-crescer-alem-do-delivery-de-comida/>
25. Central do Varejo, Ygor Piva, 17/09/2026. <https://centraldovarejo.com.br/ifood-investe-na-tagme-e-expande-o-comer-fora-para-mais-de-50-cidades/>
26. 55content, 17/09/2026. <https://55content.com.br/noticia/ifood-amplia-programa-pra-comer-fora-para-mais-de-50-cidades/>
27. GiroNews, 17/09/2026. <https://gironews.com/food-service/ifood-expande-atuacao-com-entregas-para-e-commerce-e-funcao-comer-fora/>
28. Bloomberg Línea, Marcos Bonfim, 02/06/2025 (Videosoft, iFood Salão). <https://www.bloomberglinea.com.br/negocios/ifood-faz-nova-aquisicao-e-reforca-plano-para-crescer-no-salao-dos-restaurantes/>
29. GiroNews, 01/12/2026 (Google, Modo IA e reservas). <https://gironews.com/food-service/google-lanca-recurso-de-ia-para-reservas-de-mesas-em-restaurantes/>

### Mercado e setor

30. Pesquisa Tanjerin, via Central do Varejo (sem data) e Rádio Senado (13/08/2026). <https://centraldovarejo.com.br/64-dos-brasileiros-comem-fora-de-1-a-3-vezes-por-semana/> · <https://www12.senado.leg.br/radio/1/noticia/2026/08/13/pesquisa-aponta-que-brasileiros-mantem-habito-de-comer-fora-e-tecnologia-influencia-escolha-de-restaurantes>
31. Pesquisa Galunion, via NC News, 26/10/2026. <https://ncnews.com.br/2026/10/26/comer-fora-pesa-bolso-gastos-alimentacao/>
32. Abrasel, pesquisas mensais via imprensa: <https://eshoje.com.br/economia/2026/09/42-dos-bares-restaurantes/> · <https://abcdoabc.com.br/bares-e-restaurantes-faturamento-540bi-em-2026>
33. DoorDash: conclusão da compra da SevenRooms (13/06/2025). <https://about.doordash.com/en-us/news/doordash-completes-acquisition-of-sevenrooms>
34. Uber: parceria com a OpenTable (31/03/2025). <https://investor.uber.com/news-events/news/press-release-details/2025/Uber-and-OpenTable-Announce-Strategic-Global-Partnership-to-Enhance-Dining-Experience-for-Millions-of-Consumers/default.aspx>
35. Resos, dados de no-show (fornecedor, sem revisão por pares). <https://resos.com/restaurant-no-show-rate/>
36. CNN Brasil, Tina Bini, 08/02/2023, atualizada em 02/04/2024 (no-show em restaurantes de SP). <https://www.cnnbrasil.com.br/viagemegastronomia/gastronomia/com-reserva-mas-sem-cliente-o-que-restaurantes-perdem-quando-voce-nao-aparece/>
37. Revista Assaí Bons Negócios nº 75, Carol Belisse, out/2026. <https://www.assai.com.br/revistadigital/75/gestao.html>
38. GiroNews, 18/11/2025 (Casa do Porco e taxa de no-show). <https://gironews.com/food-service/solucoes-da-aviacao-e-da-hotelaria-otimizam-operacoes-no-food-service/>

### Validação da §3B.3 (acessadas em 05/12/2026; detalhe em `validacao-3B3-indicadores.md`)

39. Dholakia, U. M. *How Businesses Fare with Daily Deals: A Multi-Site Analysis of Groupon, LivingSocial, OpenTable, Travelzoo, and BuyWithMe Promotions.* Rice University, working paper, 13/06/2011. SSRN 1863466. <https://papers.ssrn.com/sol3/papers.cfm?abstract_id=1863466> (EUA; 324 negócios; lido em parte)
40. Dholakia, U. M. *How Effective Are Groupon Promotions for Businesses?* Rice University, working paper, 28/09/2010. SSRN 1696327. <https://papers.ssrn.com/sol3/papers.cfm?abstract_id=1696327> (EUA; 150 negócios, 48 restaurantes; lido)
41. Wu, J.; Kimes, S. E.; Dholakia, U. *Restaurant Daily Deals: The Operator Experience.* Cornell Center for Hospitality Research, dez/2012. <https://hdl.handle.net/1813/71168> (273 donos; lido só o resumo)
42. Kimes, S. E.; Dholakia, U. *Restaurant Daily Deals: Customers' Responses to Social Couponing.* Cornell Center for Hospitality Research, nov/2011. <https://hdl.handle.net/1813/71074> (EUA; 931 consumidores; lido só o resumo)
43. Norvell, T.; Horky, A. *A framework and model to evaluate promotions: a restaurant cross-promotion in-market study.* Journal of Revenue and Pricing Management, 16, 345–356, 2017. DOI: [10.1057/rpm.2016.14](https://doi.org/10.1057/rpm.2016.14) (só o resumo; o texto pediu login)
44. Kimes, S. E. *Restaurant Revenue Management.* CHR Reports, 4(2), fev/2004. <https://ecommons.cornell.edu/server/api/core/bitstreams/56f1b36d-beb8-42fb-aeea-9fdb59be6c29/content> (EUA; lido)
45. Thompson, G. M.; Sohn, H. *Accurately Estimating Time-Based Restaurant Revenues Using Revenue per Available Seat-Hour.* Cornell Hospitality Report, 8(9), mai/2008. <https://ecommons.cornell.edu/server/api/core/bitstreams/3effded4-d653-488d-b744-5b98b42def79/content> (EUA; 1 restaurante; lido o sumário)
46. Thompson, G. M. *Deciding Whether to Offer "Early-Bird" or "Night-Owl" Specials in Restaurants: A Cross-Functional View.* Journal of Service Research, 18(4), 498–512, 2015. Versão de trabalho: <https://ecommons.cornell.edu/server/api/core/bitstreams/fdd15e36-d628-4b55-b10d-89158dabdf40/content> (simulação; DOI não conferido)
47. FGV EESP. *Bares e Restaurantes no Brasil: Diagnóstico e Iniciativas.* 2024, patrocínio Abrasel. <https://eesp.fgv.br/sites/default/files/files-eesp/bares_e_restaurantes_no_brasil.pdf> 🇧🇷 (2.072 associados; lido)
48. Agência Sebrae, 24/04/2024. *Estudo inédito mapeia características que influenciam a produtividade dos bares e restaurantes no país.* <https://agenciasebrae.com.br/economia-e-politica/estudo-inedito-mapeia-caracteristicas-que-influenciam-a-produtividade-dos-bares-e-restaurantes-no-pais/> 🇧🇷 (método não informado)
49. Jornal do Comércio, 31/05/2023. *Bares e restaurantes estão mais digitais na gestão, mostra pesquisa.* <https://www.jornaldocomercio.com/economia/2023/05/1108971-bares-e-restaurantes-estao-mais-digitais-na-gestao-mostra-pesquisa.html> 🇧🇷 (pesquisa Abrasel; lido em parte)
50. Moreira, A. G. *Indicadores chave de desempenho em restaurantes: visão dos gestores no segmento de pequenas e médias empresas.* Dissertação, Universidade Anhembi Morumbi, 2017. <https://bdtd.ibict.br/vufind/Record/ANHE_f2d6b4fc899fa3481e1363eec1b36a93> 🇧🇷 (49 estabelecimentos; lido só o resumo)

### Produto e casos internacionais (acessadas em 05/12/2026)

51. Jornal Agito, 13/11/2026. *iFood lança descontos para clientes que preferem comer presencialmente em restaurantes.* <https://www.jornalagito.com/ifood-lanca-descontos-para-clientes-que-preferem-comer-presencialmente-em-restaurantes> 🇧🇷 (autor não informado)
52. iFood Parceiros, páginas *Ferramentas* e *Restaurante*. <https://parceiros.ifood.com.br/restaurante/como-funciona/ferramentas> · <https://parceiros.ifood.com.br/restaurante> 🇧🇷 (nenhuma das duas fala do Comer Fora)
53. Zomato Limited. *Shareholders' letter, Q1FY25* (trimestre encerrado em 30/06/2024). <https://b.zmtcdn.com/investor-relations/ea5e8afdd60798d4e7da186a5f2bcd2a_1722506180.pdf> (Índia; lido pelo texto extraído do PDF)
54. Inc42, Kritti Bhalla, 16/08/2019, atualizada em 17/08/2019. *Zomato Responds To #LogOut Campaign As Restaurants Call For Fewer Discounts.* <https://inc42.com/buzz/zomato-responds-to-restaurants-logout-call-for-fewer-discounts> (Índia; lido)
55. Swiggy Limited, cartas aos acionistas Q4FY25 (05/2025) e Q4FY26 (05/2026). <https://www.swiggy.com/corporate/wp-content/uploads/2025/05/Q4-FY2025-Shareholder-letter.pdf> · <https://nsearchives.nseindia.com/corporate/SWIGGY_08052026154606_Covering_Letter_Letter_to_Shareholders_Signed.pdf> (Índia; **403 nas duas**, números vindos de trechos de busca; conferir no navegador)
56. Meituan: Wikipedia (<https://en.wikipedia.org/wiki/Meituan>) e o estudo de caso *Meituan Dianping: China's Super Service App*, ACRC (<https://www.slideshare.net/slideshow/12meituandianpingchinassuperserviceappacrccase20661cpdfpdf/251822597>) (China; fontes secundárias, não li o relatório anual)

57. iFood para Parceiros, 26/11/2026. *iFood pra Comer Fora: como atrair novos clientes para o salão e fazer eles voltarem.* <https://blog-parceiros.ifood.com.br/comer-fora/> 🇧🇷 (material da empresa)
58. iFood para Parceiros, publicado em 17/09/2026 e atualizado em 26/10/2026. *IA para restaurante: como usar o Toqan para Restaurantes e o iFood IA na sua operação.* Texto colado pela Ana em 05/12/2026; o endereço `/ia-para-restaurante/` deu 404, e a URL exata não foi confirmada 🇧🇷 (material da empresa)
59. GiroNews, 17/09/2026. *iFood lança Toqan, IA para gestão de restaurantes.* <https://gironews.com/food-service/ifood-lanca-toqan-ia-para-gestao-de-restaurantes/> 🇧🇷

60. TI Inside, 10/10/2025. *iFood lança Ailo, assistente de IA que inaugura pedidos por conversa.* <https://tiinside.com.br/10/10/2025/ifood-lanca-ailo-assistente-de-ia-que-inaugura-pedidos-por-conversa/> 🇧🇷 (números da empresa)
61. Foursquare, 17/06/2019. *Fair-weather foodies: exploring weather's effect on dining with AccuWeather.* <https://foursquare.com/resources/blog/data/fair-weather-foodies/> (EUA; dados de empresa, 2018)
62. Hamari, J.; Koivisto, J.; Sarsa, H. *Does gamification work? A literature review of empirical studies on gamification.* Proceedings of the 47th HICSS, p. 3025–3034, 2014. DOI: [10.1109/HICSS.2014.377](https://doi.org/10.1109/HICSS.2014.377) (lido o resumo)
63. Scheibehenne, B.; Greifeneder, R.; Todd, P. M. *Can There Ever Be Too Many Options? A Meta-Analytic Review of Choice Overload.* Journal of Consumer Research, 37(3), 409–425, 2010. <https://ideas.repec.org/a/oup/jconrs/v37y2010i3p409-425.html> (resumo via busca; não abri o texto)
64. iFood para Parceiros, publicado em 13/04/2022 e atualizado em 07/07/2025. *Como utilizar a pausa programada no iFood.* <https://blog-parceiros.ifood.com.br/pausa-programada/> 🇧🇷 (material da empresa; função da loja de delivery)
65. Seu Crédito Digital, Juliana Peixoto, 30/04/2026. *iFood quer levar clientes para dentro dos restaurantes após compra do Get In.* <https://seucreditodigital.com.br/ifood-comer-fora-funcao-restaurantes/> 🇧🇷

### Fontes que não abriram (403) ou não foram lidas

- <https://www.ifood.com.br/comer-fora> e <https://www.ifood.com.br/>: 403 para leitura automática. **Abra no navegador e confira o texto atual da página oficial.**
- Documento aos acionistas da Zomato/Eternal de 10/2026 (NSE): 403.
- ScienceDirect, S2752666626000197: 403. O artigo foi confirmado pela Emerald.
- Pesquisa Brazil Panels (Portal Making Of): 403. O número veio de snippet de busca.
- Restaurant Guru e app Get In: não verificados em detalhe.
