# Casa Cheia: grupo de controle, ações concretas, MCP e visão contra OCR

Proposta de 05/12/2026 para o escopo em `escopo-mvp-casa-cheia.md`. Nada aqui foi construído.

**Status em 05/12/2026:** a Ana aceitou a seção 1, sorteio de turnos, e a seção 2, cartão de ação. As duas já estão no escopo, nos §4, §6, §7, §8, §9, §11 e §13. A foto do cardápio foi cortada, também em 05/12, e saiu do §3, §7, §8 e §12 do escopo.

**A foto do fechamento do caixa foi cortada em 05/12, no fim do dia.** Com isso, **a seção 4 desta proposta está encerrada sem decisão entre visão e OCR**: sem imagem nenhuma no produto, a comparação perdeu objeto. A seção fica como registro do que se mediria, e o caminho com anonimização no aparelho está em Escalabilidade (§5.1 da `revisao-gargalos-escopo.md`). O motivo do corte não foi custo de API, que era 2% do total: foi a §5 do escopo. Enquanto a foto existia, "o LLM nunca recebe dado pessoal" dependia de um extrator acertar o recorte de uma página de fechamento que costuma trazer nome de garçom. Cortada a foto, a frase vira estrutural. Devolveu cerca de 5 horas.

**Segue em aberto só a seção 3, o MCP.**

O critério para não parecer cópia: cada peça responde a uma pergunta que só o Casa Cheia faz. As peças usam os dados que o Casa Cheia já tem: contagens agregadas, regras do benefício que existem hoje e nenhum dado de cliente.

---

## 1. Grupo de controle: sorteio de turnos em pares

### 1.1 A ideia

O §4 do escopo está certo ao dizer que não dá para sortear **clientes**: quem não vê o benefício não faz check-in, e a visita some. Dá para sortear **turnos**, porque o dono controla por completo uma das alavancas, a A4, que é divulgar no salão.

- **Unidade:** um turno em que o benefício vale, como o jantar de terça.
- **Pares:** o mesmo turno em duas semanas seguidas forma um par. O app sorteia, com seed registrada, em qual das duas semanas o kit de salão fica **ligado**: display na mesa e frase do garçom. Na outra semana, o kit fica guardado.
- **Quem sorteia é o app, não o dono.** O calendário sai no começo do ciclo. Assim o dono não escolhe, sem querer, ligar o kit nos dias que já seriam bons.
- **Resultado medido:** **primeiras visitas por check-in** no turno. É dado que o iFood já tem agregado, não pede nada ao dono e é a métrica do próprio iFood: usuário novo do Comer Fora ativado no salão.
- **Resultado secundário, no nível completo:** o total de clientes do dia, informado pelo dono. Separa "a divulgação trouxe gente nova" de "a divulgação só converteu quem já estava sentado".

### 1.2 A conta

Para cada par: d = primeiras visitas no turno ligado − primeiras visitas no turno desligado. O efeito é a média dos d.

O intervalo sai por **inferência por sorteio**, um teste de permutação. Como o sorteio foi feito pelo app, basta refazer o sorteio milhares de vezes, trocando o sinal de cada d ao acaso. O intervalo diz quais efeitos seriam compatíveis com o que se viu. Não depende de supor distribuição normal, e são cerca de 30 linhas de TypeScript puro, testáveis no Vitest.

### 1.3 Escada de evidência

O nível de evidência do escopo ganha um degrau acima:

| Nível | Quando | Alavanca |
|---|---|---|
| **Forte** | Sorteio de turnos em pares | A4: divulgar no salão |
| Média | Dia com benefício contra dia parecido sem, antes e depois (diferença em diferenças) | A1, A5: dias do 2 por 1 |
| Fraca | Só antes e depois | Benefício todos os dias |

A tela sempre diz qual degrau vale. A regra que guia: a prova mais forte aparece onde o dono tem controle total, e a fraca onde depende da regra da casa, que o escopo não confirmou ser ajustável a cada semana.

### 1.4 Por que é melhor que sortear clientes, para este produto

| | Sortear clientes, deixando 1 em 10 sem convite | Sortear turnos em pares |
|---|---|---|
| Dado pessoal | Precisa identificar o cliente para acompanhar a volta | Só contagens agregadas |
| Função nova do iFood | Precisa de um mecanismo de convite que hoje não existe | Usa o check-in e o benefício que já existem |
| Quem fica sem algo | Alguns clientes ficam sem o convite | Ninguém perde benefício: só a divulgação varia |
| O que mede | O efeito do convite | O efeito de **divulgar no salão**, que é o problema de partida: só 20% divulgam |
| Para o iFood | Um número por restaurante | O mesmo protocolo em muitos restaurantes dá a prova de que divulgar rende. É o argumento para levar os 20% a mais |

### 1.5 Limites, para a tela e para a apresentação

- **Vazamento entre turnos.** Quem viu o display na terça e volta na quarta, com o kit desligado, faz check-in no turno de controle. Isso **diminui** o efeito medido, então o erro é conservador: o produto subestima, não inventa ganho.
- **O dono pode não cumprir.** No fim do turno, um toque: "o display ficou na mesa?". A análise conta pelo sorteio (intenção de tratar) e mostra a taxa de cumprimento.
- **Amostra pequena.** Um restaurante tem poucos turnos por semana. Quantos pares faltam sai do próprio intervalo, como o "faltam N semanas" do escopo. Não estimei o número de semanas: ele sai do gerador sintético, no E1b abaixo.
- **Turno sem benefício não entra,** porque ali não há check-in.

### 1.6 O que muda na avaliação

- **E1b.** Com efeito plantado na A4, o estimador em pares recupera o efeito dentro do intervalo.
- **E1c, calibragem.** Com efeito **zero** plantado, em centenas de simulações, o intervalo exclui o zero em cerca de 5% das vezes, como prometido. Esse teste mostra que o número da tela não é otimista. Ele roda local, sem API e sem custo.
- **Poder.** O mesmo gerador responde quantos pares um restaurante típico precisa para ver um efeito de tamanho X. Esse número vai para a tela e para a apresentação.

---

## 2. Ações concretas: o cartão de ação

O catálogo A1–A6 continua fechado. O que muda é a forma da saída: cada recomendação vira um **cartão** com cinco campos fixos, preenchidos pelo motor. O agente só escolhe a alavanca e escreve a frase de abertura.

| Campo | Exemplo para a A4 |
|---|---|
| **O quê** | Display de mesa com QR e a frase do garçom |
| **Quem faz e quando** | Garçom, nos turnos sorteados: jantar de terça, almoço de quinta e jantar de sábado desta semana. Nos outros turnos, o display fica guardado |
| **Quanto custa** | Impressão; o benefício já está pago no plano. Número do motor |
| **Como vamos saber** | Primeiras visitas nos turnos ligados contra os desligados. Primeira leitura em DD/MM, depois de N pares |
| **Pronto quando** | O dono confirma, no fim de cada turno, se o display ficou na mesa |

Os outros cartões, com o mesmo formato:

- **A1:** "Mover o 2 por 1 de sexta para quarta e quinta." Mostra a margem simulada em R$. Traz o aviso: "confira no Portal se a regra da casa deixa escolher dias".
- **A2:** "Trocar a recompensa da cartela do prato X, com CMV de 38%, para o prato Y, com CMV de 22%." Mostra o custo por recompensa antes e depois, em R$. Os pratos vêm do cadastro, digitados.
- **A3:** "Começar a cartela com 1 selo." Mostra quantas visitas a menos até a recompensa e o custo rateado.
- **A5:** "Tirar o 2 por 1 do sábado e pôr a cartela no display." Aparece quando a canibalização passa do limite.
- **A6:** "Não mexer. Faltam N pares; próxima leitura em DD/MM." É a resposta certa quando o intervalo cruza o zero.

**Peça para o garçom:** uma tira impressa com os turnos da semana marcados e a frase. É o objeto que torna o sorteio executável no salão.

**Nomes a evitar,** por já existirem em outra proposta pública: "plano da semana", "horário vazio" como nome de tela e o cartão "antes → depois". Use **cartão de ação**, **turnos sorteados** e **leitura**.

---

## 3. MCP: o motor como fonte única de números

### 3.1 No produto: um servidor MCP de leitura

**Para quem é essa porta, concretamente.** Não é um conceito: o iFood já pôs dois agentes na mão do restaurante, nos dias 16 e 17/09/2026, e os dois são de graça (§2.2 da pesquisa, refs. 58 e 59).

| | Toqan para Restaurantes | iFood IA |
|---|---|---|
| O que é | Assistente conversacional da Prosus; o dono pergunta em português e recebe resposta com os dados da operação | Camada proativa, sugere ação sem o dono perguntar |
| Onde | Navegador com login do Portal; relatórios por WhatsApp | Portal, App do Parceiro, Gestor de Pedidos e WhatsApp |
| Escala | Piloto com mais de 3.800 restaurantes; **integração com PDV do salão prevista "nos próximos meses"** | Mais de 170 modelos em produção |
| Comer Fora | Não citado | Não citado |

Os dois cobrem delivery, cardápio, preço e reputação. Nenhum cobre o salão, e nenhum cobre a prova de que a ação funcionou: o próprio iFood manda o parceiro medir comparando com o período anterior, que é o nível de evidência mais fraco da nossa §4 do escopo.

**A tese da integração, então, é precisa e não é "mais um chat".** O Toqan é o hospedeiro; o Casa Cheia é a capacidade que falta nele. O dono continua perguntando onde já pergunta, e o agente que ele já tem passa a conseguir responder "valeu a pena o Comer Fora na terça?" com um número que o motor calculou, com o nível de evidência colado. Não pedimos ao iFood que adote outro assistente: oferecemos a medição que o assistente dele ainda não faz, subindo de "antes vs depois" para um desenho sorteado.

E a integração com PDV do salão que o Toqan já anunciou é a nossa maior fricção resolvida de graça: hoje o dono digita a contagem; quando aquela ponte existir, a contagem chega sozinha. Isso é o próximo passo da apresentação, e não depende de nós.

**Decidido em 05/12/2026: o MCP entra, com três ferramentas.** A proposta original tinha quatro; `sortear_turnos` saiu, e sai justamente pelo motivo que mantém a frase da apresentação de pé.

| Ferramenta | O que devolve | Por que é uma das três |
|---|---|---|
| `ler_resultado` | A leitura fechada do restaurante: clientes a mais, canibalização, margem incremental, intervalo, status | É a pergunta que o dono faz ao Toqan, literalmente: "valeu a pena o Comer Fora na terça?". Sem ela o resto não tem assunto |
| `explicar_evidencia` | O nível (forte, média ou fraca), como aquele número foi obtido, quantos pares fecharam e o que a comparação **não** separa | É a mais importante das três, e a menos óbvia. No instante em que o número sai da nossa tela, quem narra é o agente hospedeiro, e um agente sem essa ferramenta vai narrar um resultado fraco com a mesma confiança de um forte. Ela é a trava de números estendida para fora do nosso produto |
| `simular_cenario` | O resultado projetado de uma alavanca do catálogo, com a mesma conta do motor | Transforma leitura em decisão sem o dono trocar de tela. É o que faz o MCP parecer produto e não relatório |

**Por que `sortear_turnos` ficou fora.** É a única das quatro que não é leitura. Um sorteio que não persiste não serve para nada, e um que persiste atribui braço de experimento a turnos reais, ou seja, escreve. Mantê-la obrigaria a trocar "só leitura" por "quase só leitura", e essa é a frase que sustenta a seção inteira. O sorteio continua no app, onde o dono o vê e o confirma; o agente hospedeiro pode ler o calendário sorteado pela `ler_resultado`, mas não pode provocar um sorteio novo.

As três juntas dão a frase da apresentação: **qualquer agente pode perguntar; nenhum pode inventar o número e nenhum pode mexer no restaurante.**

- **Só leitura e só agregados.** Não há ferramenta que mude o restaurante nem que devolva dado de cliente. A privacidade é garantida pela forma, como no resto do produto.
- **A trava vale para qualquer agente.** A ferramenta devolve o número junto com a lista de números permitidos. Assim, um assistente de fora, como o Claude Desktop numa demo, responde "meu display rende?" com a mesma conta da tela.
- **Uma definição só.** As ferramentas ficam em `lib/ferramentas/` e são publicadas de dois jeitos: como ferramentas do SDK, para o agente do próprio app, e pela rota MCP, para quem estiver fora. O que o eval testa é o que o MCP entrega.
- **Na demo:** abrir o Claude Desktop ligado à URL do MCP e perguntar sobre um restaurante sintético. O número que aparece é o mesmo da tela. Isso mostra domínio da solução em 30 segundos.

**Stack, conferida no npm em 05/12/2026** (antes estava marcada como não confirmada):

| Pacote | Versão | Última publicação | Situação |
|---|---|---|---|
| `mcp-handler` | 2.5.0 | 01/12/2026 | Vivo e recente. É o sucessor do `@vercel/mcp-adapter`, que parou em 0.3.2 em 18/05/2026 |
| `@modelcontextprotocol/server` | 2.4.0 | 23/10/2026 | Peer do `mcp-handler` |
| `@modelcontextprotocol/sdk` | 1.32.2 | 23/10/2026 | Vivo |

O `mcp-handler` não traz Redis nem em `dependencies` nem em `optionalDependencies`: o transporte HTTP sem sessão não precisa de armazenamento externo, então **cabe no Hobby sem serviço a mais**. O que continua não confirmado é só o comportamento sob o limite de tempo de função da Vercel em chamada longa, e isso o nosso caso não exerce, porque as três ferramentas leem do banco e não chamam modelo. Se ainda assim travar, o servidor roda local via stdio só para a demo, e o resto não muda.

**A diferença para um MCP que age em nome do dono:** este não age. Ele responde com prova. Isso cabe na frase da apresentação: "qualquer agente pode perguntar; nenhum pode inventar o número".

### 3.2 Na construção

Conferido no npm em 05/12/2026, e o resultado contraria a ideia original de listar MCPs de construção na apresentação.

| Candidato | Versão e data | Veredito |
|---|---|---|
| `@modelcontextprotocol/server-postgres` | 0.6.2 | **Fora.** Está marcado como *deprecated* no próprio npm: "Archived and unmaintained; no security guarantees" |
| `chrome-devtools-mcp` | 1.15.0, 02/12/2026 | Vivo e atual, mas **redundante**: o Claude Code desta máquina já tem navegador embutido, que lê console, rede e desempenho da URL pública |
| `@playwright/mcp` | 0.0.86, 18/11/2026 | Vivo, mesma redundância |
| `@modelcontextprotocol/server-filesystem` | 2.4.2, 05/12/2026 | Vivo, e **redundante por construção**: o agente já lê e escreve arquivo |
| `@neondatabase/mcp-server-neon` | 0.6.5, mas parado desde 02/03/2026 | Nove meses sem publicação. O Drizzle mais um script de migration cobrem o mesmo, sem dependência parada |

**Conclusão: nenhum MCP de construção entra.** Não por preguiça, e isso é o que vai na apresentação: as três coisas que um MCP de construção daria aqui (arquivo, terminal e navegador) o Claude Code já traz, e o único que acrescentaria algo de verdade, o do Postgres, está arquivado e sem garantia de segurança. Instalar um servidor MCP arquivado para parecer moderno na apresentação seria exatamente o tipo de decisão que o resto deste documento recusa.

A apresentação ganha com isso, porque o item "ferramentas que escolhi e por quê" passa a ter uma escolha com motivo medido, em vez de uma lista. E a seção de riscos ganha um exemplo concreto: dependência de MCP de terceiro é superfície de ataque, e esta checagem é o que separa um pacote vivo de um abandonado com o mesmo nome bonito.

---

## 4. Visão contra OCR: quanto de privacidade custa a precisão

A pergunta comum é "quem lê melhor?". A do Casa Cheia é outra: **quanto dado pessoal sai do celular do dono para ler um número**. O documento é o **fechamento do caixa**, não o cardápio, porque é ele que pode trazer nome, CPF e telefone.

### 4.1 Três caminhos comparados

| Caminho | O que sai do celular |
|---|---|
| A. Só OCR, no navegador, com `tesseract.js` | Só os números. A imagem não sai |
| B. Só visão: a foto inteira vai para o Claude | A imagem inteira |
| C. Híbrido: o OCR no navegador acha as linhas com padrão de CPF, telefone ou e-mail e as **tarja** antes de subir; a visão lê a imagem tarjada | A imagem sem as linhas pessoais que o OCR achou |

### 4.2 O eval

- **Material:** de 10 a 20 fechamentos **sintéticos**, gerados como imagem a partir de HTML, com nomes e CPFs inventados, alguns tortos ou com pouca luz.
- **Métricas por caminho:**
  - acerto do total de clientes e do ticket;
  - **dado pessoal que chegou ao servidor**, contado pelo filtro da seção 7.1 da stack;
  - custo;
  - tempo.
- **Resultado esperado, a confirmar:** A é o mais privado e o menos preciso, B o contrário, e C fica no meio. O produto escolhe pelo dado, e a escolha vira uma linha da apresentação, na parte de riscos.

### 4.3 Versão mínima, se o tempo apertar

Um script `npm run avaliar:visao` que roda A (o `tesseract.js` em Node) e B sobre as mesmas imagens sintéticas e imprime a tabela. Sem o híbrido e sem o OCR no navegador. Leva umas 2 horas.

---

## 5. Cabe até segunda?

Não cabe tudo. A folga do plano na stack é de cerca de 2,5 horas.

| Peça | Estimativa | Prioridade | Por quê |
|---|---|---|---|
| Sorteio em pares + E1b + E1c | ≈ 2 h | **1, entra** | É o diferencial central e é barato: TypeScript puro, só teste local |
| Cartão de ação | ≈ 1 h | **2, entra** | É formato de saída e template; o motor já tem os números |
| Visão contra OCR, versão mínima | ≈ 2 h | 3 | Dá uma linha forte na parte de riscos da apresentação |
| Servidor MCP de leitura | ≈ 1,5 h | 4 | Bom na demo, mas é o primeiro a sair |
| Híbrido com tarja no navegador | ≈ 3 h | Fora | Fica como próximo passo na apresentação |

Para pagar as peças 1 e 2: **cortar a foto do cardápio**, o primeiro item da ordem de corte da stack. O ticket e o CMV são digitados, e a A2 usa os pratos do cadastro. Se der tempo, entram a 3 e a 4 nessa ordem.

**O que precisa de decisão da Ana antes do código:**
1. Aceitar a escada de evidência com o sorteio de turnos, mudando o §4 do escopo.
2. Aceitar o cartão de ação como formato da recomendação, mudando o §7.3.
3. ~~Confirmar o corte da foto do cardápio.~~ Confirmado em 05/12.
