# Casa Cheia: o caminho inteiro, em Double Diamond

Este documento conta, em ordem, como o produto saiu do problema e chegou ao link: o que foi
pesquisado, o que se decidiu, o que foi descartado e o que foi entregue. Cada fase aponta o
documento que a sustenta. Quem quer só o produto lê o [`README.md`](../../README.md); quem quer a
decisão, a [`decisao-final.md`](../produto/decisao-final.md).

```
   DISCOVER          DEFINE            DEVELOP            DELIVER
  ◇ abrir ──────▶ fechar ◇        ◇ abrir ──────▶ fechar ◇
  pesquisa         problema P2      três rotas,          a semana do
  pública e app    e o dono com     duas propostas       Comer Fora,
                   salão            de produto           construída e medida
```

---

## 1. Discover: o que se sabe e o que não se sabe

**Documento:** [`pesquisa-comer-fora-discover-define.md`](pesquisa-comer-fora-discover-define.md),
§1 a §8, e [`validacao-3B3-indicadores.md`](validacao-3B3-indicadores.md).

**Método.** Só fonte pública e observação do app, com cada afirmação etiquetada pelo jeito como foi
conhecida: `[FATO]`, `[FICTÍCIO]`, `[OBS-ANA]`, `[INFERÊNCIA]`, `[HIPÓTESE]`, `[LACUNA]`. Nenhum
dado interno, nenhum dado pessoal.

**O que se pesquisou:**

| Frente | Seção | O que trouxe |
|---|---|---|
| O Comer Fora e a estratégia do negócio | §2 | Linha do tempo, o que o produto faz, o modelo de negócio e a conferência dos números de partida |
| Como as pessoas escolhem restaurante | §3 | A ocasião muda o critério de escolha 🇧🇷; avaliação muda demanda, com desenho causal |
| Como o restaurante opera | §3B | O que derruba a casa é o cliente que falta, não o insumo 🇧🇷 (Abrasel); o horário ocioso; como o dono lê dado |
| Benchmark | §4 | O #Logout de 2019 como o que acontece quando o desconto come a margem e ninguém mede |
| Stakeholders e jornadas | §5 e §6 | Consumidor, restaurante e iFood; o funil e onde cada etapa quebra |
| Gargalos e hipóteses | §7 e §8 | Seis problemas, P1 a P6, cada um com ficha de evidência e a validação a fazer antes de construir |

**A validação de uma hipótese.** A §3B.3 da pesquisa dizia quais indicadores servem para avaliar um
benefício de salão. Ela foi validada à parte, contra 16 fontes: **visita nova e retorno** se
sustentam; **gasto do cliente**, não; o custo se mede sobre a **margem**, não sobre a receita.
É daí que sai a métrica norte.

**O conflito central**, que decide o produto `[INFERÊNCIA]`: o consumidor quer benefício quando
quer sair, muitas vezes no pico; o restaurante quer dar benefício quando está vazio; o iFood quer
volume. Uma solução que só aumenta conversão no pico piora o restaurante.

**A lacuna que ficou aberta:** a dor do dono não foi validada com donos. Não houve entrevista nem
survey `[LACUNA]`.

---

## 2. Define: um problema, um público

**Documento:** pesquisa, §9.

| Ferramenta | Resultado |
|---|---|
| Problem statements | P1 (consumidor: o benefício não encontra a pessoa no momento certo) e P2 (restaurante: não consegue desenhar benefício rentável nem saber se funcionou) |
| Jobs to Be Done | "Quando vejo meu salão vazio às terças e quintas, quero saber qual oferta fazer e para quem, e quanto vai me custar, para encher sem dar desconto a quem viria de qualquer jeito." |
| How Might We | Como mostrar ao restaurante, em linguagem simples, **se o benefício trouxe gente nova** e o que ajustar? |
| Matriz de priorização | P2 fecha em **4,30**, contra **3,45** do melhor alternativo; mesmo sem a dor validada, P2 cai para 4,10 e continua à frente |
| Revisão consumidor contra restaurante (§9.6) | A rota do consumidor concorre com o assistente que o iFood já tem e com o Google; a do restaurante tem um vão que ninguém cobre: o salão |

**O público:** o dono de restaurante independente com salão, já parceiro do iFood. Secundário: o
cliente sentado à mesa, que lê o QR e faz check-in.

**A tese:** o dono não divulga porque não consegue provar que funciona, e o jeito mais simples de
medir, antes contra depois, é exatamente o que não prova nada.

---

## 3. Develop: as rotas abertas, e a escolha

### 3.1 Três oportunidades

Da Define saíram três oportunidades, comparadas como regra, como IA generativa e como as duas
juntas:

- **O1:** assistente de benefício rentável para o restaurante (P2). **Escolhida.**
- **O2:** descoberta por tempo e ocasião para o consumidor (P1).
- **O3:** painel de progresso e economia do consumidor (P5).

### 3.2 A primeira proposta: o copiloto de salão (05/12/2026)

**Documentos:** [`proposta-anterior/`](../historico/proposta-anterior/README.md).

O primeiro desenho media o display do Comer Fora sorteando **turnos** em pares: o dono tirava a peça
em metade dos turnos e o motor dizia se valia a pena. Na revisão de gargalos, com nota de 6,6 a 7,6
de 10 pela régua do case, saíram:

- **a foto do cardápio e do fechamento de caixa**, porque a imagem inteira ia ao modelo e a frase
  "a IA nunca recebe dado pessoal" dependia de um recorte acertar;
- **o servidor MCP**, desenhado e cortado;
- **o "antes contra depois"** como medida, trocado pelo grupo de controle.

### 3.3 A troca: a semana do Comer Fora (05/12/2026)

O sorteio de turnos respondia "vale a pena?" uma vez, e acabava. Pedia ao dono que **tirasse** a peça
do Comer Fora em metade dos turnos, o contrário do que o iFood quer. A IA só explicava.

A proposta escolhida inverte isso: **toda segunda-feira, o dono recebe três ações**, a IA prepara, o
motor calcula e confere, o dono aprova, e a medida vem de um **grupo de controle por cliente**,
sorteado pelo próprio Comer Fora, sem tirar nada de ninguém além da ação extra.

| Critério | Anterior | Escolhida |
|---|---|---|
| Uso depois de 30 dias | Acaba quando o teste fecha | Toda segunda tem ação nova |
| Pergunta motriz | "Vale a pena?" | "O que fazer pra encher o salão?" |
| Efeito no Comer Fora | Tira o display em metade dos turnos | Mais cupom, cartela e peça no salão |
| Papel da IA | Explica o resultado | Lê as métricas e prepara a ação, com travas |

Detalhe e veredito: [`decisao-final.md`](../produto/decisao-final.md), §7. O sorteio de turnos ficou como
módulo opcional, porque é o único jeito de medir a peça numa casa só.

---

## 4. Deliver: o que foi construído

**Documentos:** [`decisao-final.md`](../produto/decisao-final.md) (o que e por quê),
[`spec-implementacao-casa-cheia.md`](../engenharia/spec-implementacao-casa-cheia.md) (como),
[`avaliacao-do-texto.md`](../engenharia/avaliacao-do-texto.md) (o juiz do texto),
[`metricas-de-sucesso.md`](../produto/metricas-de-sucesso.md) (como medir o sucesso).

### 4.1 O produto

| Peça | O que faz | Onde |
|---|---|---|
| Motor | Conta do benefício, cartela, horários, controle e eleição das frentes. Determinístico, sem relógio e sem sorteio interno | `lib/motor/` |
| Tratamento dos dados | Nove passos nomeados, de extrair a gravar: valida o contrato, calcula, anonimiza com piso de 5, declara a confiança de cada número, decide quem decide | `lib/dados/` |
| Agente | Recebe a saída do motor pronta, escolhe fichas e escreve três frases. Não escreve dígito; os números entram por marcador e são conferidos | `lib/agente/` |
| Travas | Trava de números, revisor de saída, juiz do texto, até três tentativas, texto reserva quando o modelo falha | `lib/agente/` |
| Quem decide | Regra de código: benefício e mensagem ao cliente são sempre do dono; o modelo só pode pedir para subir a decisão ao dono, nunca para descer | `lib/agente/humano.ts` |
| Fichas de evidência | 15 fichas com fonte, limite e prazo, escolhidas por regra, e não busca na internet | `lib/agente/fichas.ts` |
| Banco | 14 tabelas; registro de cada chamada ao modelo; revogar apaga os dados da casa | `lib/db/` |
| Telas | Entrada com login por casa, a semana, o editor de benefício, cartela e horários, resultados | `app/`, `componentes/` |

Quatro casas de exemplo, pré-calculadas, e uma casa nova que chama o modelo de verdade, atrás de
limite de uso e com o texto reserva se ele falhar. O modelo é escolhido por variável de ambiente.

### 4.2 A prova de que funciona

- **Testes:** cerca de 650, organizados por área (motor, dados, agente, banco, componentes,
  privacidade, avaliações e ambiente), rodando sem rede.
- **A calibragem do medidor é um teste:** a avaliação E1 planta o valor verdadeiro em mil casas
  sintéticas e confere que o intervalo de 90% o cobre entre 87% e 93% das vezes.
- **Privacidade com teste:** sete barreiras, cada uma com o seu (README, §7).
- **O juiz do texto:** um segundo modelo dá nota de 0 a 10 ao que o agente escreveu, com os números
  do motor ao lado, e o documento diz até onde essa nota vale
  ([`avaliacao-do-texto.md`](../engenharia/avaliacao-do-texto.md)).

### 4.3 Como medir o sucesso

Em [`metricas-de-sucesso.md`](../produto/metricas-de-sucesso.md):

- **Norte:** visitas a mais por semana, medidas contra o grupo de controle, pelo limite baixo de 90%
  da soma.
- **Métrica do case:** a parte das casas ativas com divulgação no salão **verificada** por check-in
  de origem salão, e não só declarada pelo dono.
- **Clientes novos a mais:** medidos por um sorteio na vitrine do Comer Fora, porque o CRM da casa
  só alcança quem já é cliente.
- **A prova do negócio:** liberar o Casa Cheia para parte das casas por sorteio e comparar quantas
  pagam a 1ª mensalidade, no 4º mês, e quantas passam a divulgar.
- **Contrapesos com contenção:** cada um com limite, o que o produto faz sozinho e quem decide; e a
  base legal de cada tratamento de dado na LGPD.

### 4.4 O que ainda não se sabe

- A dor do dono não foi validada com donos `[LACUNA]`.
- Todo dado é sintético: o produto demonstra o método, não prova o efeito.
- O grupo de controle depende de o sorteio rodar dentro do Comer Fora; no MVP ele é simulado.
- A divulgação no salão verificada precisa de um campo que o check-in ainda não traz: a origem.
- As avaliações contra a URL publicada são o último bloco da construção.

---

## 5. Linha do tempo

| Data | Fase | O que aconteceu |
|---|---|---|
| 05/12/2026 | Discover | Pesquisa pública e observação do app |
| 05/12/2026 | Define | Problema P2 e o dono com salão; matriz de priorização |
| 05/12/2026 | Develop | Copiloto de salão com sorteio de turnos; revisão de gargalos; cortes de foto e MCP |
| 05/12/2026 | Develop | Troca para a semana do Comer Fora; `decisao-final.md` |
| 05 a 07/12/2026 | Deliver | Spec, motor, agente com travas, banco, telas, tratamento dos dados, avaliações |
| 07/12/2026 | Deliver | Revisão das métricas de sucesso; documentação reorganizada |
