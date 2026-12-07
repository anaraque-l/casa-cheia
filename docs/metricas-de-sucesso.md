# Casa Cheia: as métricas de sucesso, conferidas

Revisão de 07/12/2026. Pergunta: as métricas do produto medem o que o case pede, que é **mais
restaurantes divulgando o Comer Fora no salão, com prova de que vale a pena**? Este documento
avalia as métricas que estavam no README, corrige o que não se sustenta e deixa pronto o conjunto
que o produto usa, com fórmula, fonte do dado, ritmo, contrapeso e base legal.

Etiquetas, as mesmas do repositório: `[FATO]` fonte pública · `[FATO-IFOOD]` dito pelo iFood em público · `[FICTÍCIO]` número de partida do
case · `[CÓDIGO]` conferido no repositório · `[SIMULAÇÃO]` conta própria, reproduzível pelo apêndice
· `[INFERÊNCIA]` deduzido · `[HIPÓTESE]` a validar · `[LACUNA]` não confirmado.

---

## 1. Resumo

1. **A métrica norte está certa no conceito e errada na soma.** "Visitas a mais medidas contra o
   grupo de controle" é causal e serve aos três lados. Mas somar o **limite baixo** de cada casa não
   é o limite baixo da soma: com dez casas que ganham +20 visitas cada, a soma dos limites baixos dá
   **−94**, e o limite baixo correto da soma dá **+107**. A norte lia prejuízo com o produto
   funcionando. `[SIMULAÇÃO]` Correção na §4.1.
2. **A métrica que o case pede não é medida hoje.** O case parte de "só 20% divulgam no salão"
   `[FICTÍCIO]`. No contrato de dados do produto, divulgar no salão é só `usaDisplay`, um sim ou não
   **que o dono marca** (`lib/dados/contrato.ts`) `[CÓDIGO]`. O check-in não traz de onde veio. O
   README dizia "mede em parte"; o certo é "declarado, não verificado". Correção na §4.2.
3. **O grupo de controle por cliente não mede o display na mesa.** Quem senta à mesa vê a peça,
   sorteado ou não. Ele mede cupom, cashback e mensagem do CRM. O efeito da peça no salão precisa de
   outro desenho: sorteio por casa, em degraus (§5.2).
4. **O medidor é honesto, mas fala pouco em casa pequena.** O intervalo de 90% cobre o valor certo
   cerca de 90% das vezes também com 1 em 5 no controle `[SIMULAÇÃO]`. Mas, com 30 a 60 pessoas no
   controle por semana, o veredito só sai de "ainda não sei" em **26% a 31%** das leituras. Juntar
   semanas, e casas parecidas, é obrigatório, não opcional (§5.3).
5. **Falta a prova do negócio.** A tese do produto é que o dono não divulga porque não vê retorno
   (H2). Nenhuma métrica testava isso. A prova é liberar o Casa Cheia para parte das casas por
   sorteio e comparar quantas passam a divulgar (§5.1). É o experimento que decide se o iFood
   escala o produto.
6. **O iFood ganha na mensalidade, e ela se decide no 4º mês.** O Comer Fora cobra R$ 99 por mês,
   com os três primeiros meses isentos `[FATO-IFOOD]` (pesquisa, §2.3; reconferido em 07/12/2026 no
   [blog de parceiros do iFood](https://blog-parceiros.ifood.com.br/comer-fora/), que diz também que
   não há comissão sobre o pedido do salão — só a mensalidade). Reforço achado na mesma conferência:
   um executivo do iFood declara que a proposta **não visa receita direta sobre cada reserva**
   ([Exame](https://exame.com/negocios/do-delivery-ao-salao-como-o-ifood-quer-ocupar-mesas-vazias-em-restaurantes/)).
   Se não há take rate por reserva, a mensalidade não é *uma* receita do Comer Fora: é a receita. O
   que torna a casa que paga o 4º mês o resultado certo, e não uma escolha entre várias. A prova do negócio passa a
   ter como resultado principal **a casa que paga a 1ª mensalidade**.
7. **Cliente novo não se mede pela lista da casa.** A ação que sai pelo CRM só alcança quem já está
   na lista, ou seja, quem já é cliente: "clientes novos a mais" seria zero por construção. A
   saída é sortear **na vitrine do Comer Fora**, entre quem vê a casa no app (§4.5).
8. **Todo contrapeso tem contenção:** o limite, o que acontece sozinho quando ele é passado e quem
   decide depois (§6.3).

---

## 2. O que o case pede

| Pedido do case | Onde está |
|---|---|
| "Deixe claro quem usa e qual número mostra que funcionou" | Critério "Para quem e como medir" |
| "Que resultado a solução gera para o iFood e para quem a usa" | Critério "Visão de negócio" |
| Só **20%** dos restaurantes ativos divulgam o Comer Fora no salão | Premissa `[FICTÍCIO]` |
| **75%** dos 400 mil parceiros operam só com delivery | Premissa `[FICTÍCIO]` |
| Meta de **2,5 → 5 milhões** de usuários ativos do Comer Fora até 2028 | Premissa `[FICTÍCIO]` |
| **50%** aceitaram compartilhar o telefone no totem | Premissa `[FICTÍCIO]` |
| Nada de dado interno do iFood nem dado pessoal de ninguém | Regra |

Lidas juntas, as premissas dizem onde está a alavanca: **o salão**. O delivery já está na mão do
iFood; o Comer Fora cresce se a casa que tem salão põe a peça na mesa e o cliente faz check-in.
`[INFERÊNCIA]`

---

## 3. Avaliação das métricas que estavam no README

Régua de cada métrica, a mesma de qualquer produto de dois lados `[FATO]` (Kohavi, Tang e Xu, 2020,
cap. 7, sobre métrica de avaliação geral e métricas de proteção):

- **mede valor**, e não só uso de software;
- **é causal**, ou declara que não é;
- **se move em semanas**, para guiar o produto;
- **tem contrapeso**, para não ser ganha do jeito errado;
- **o dado existe**, ou se sabe quem o tem.

| Métrica | Mede valor | Causal | Ritmo | Contrapeso | Dado existe | Veredito |
|---|---|---|---|---|---|---|
| **Norte:** visitas a mais, soma dos limites baixos | Sim | Sim | Semanal | Valor final | Sim, no Comer Fora | **Ajustar a soma** (§4.1) |
| Valor final por casa, em reais | Sim | Sim | Semanal | Visitas a mais | Margem é do dono | **Manter**, com a margem etiquetada como premissa |
| Adesão: só delivery que ativam o Comer Fora | Sim, para o iFood | Não | Trimestral | Saída em 90 dias | iFood | **Manter**, fora do MVP |
| Ativação: 1ª ação decidida em até 2 semanas | Indireto | Não | Semanal | Tempo até decidir | Sim | **Manter** |
| **Divulgação no salão** | Sim | Não | Semanal | Check-in no pico | **Não: só o dono declara** | **Refazer** (§4.2) |
| Uso do laço: decide em 3 de 4 semanas | Indireto | Não | Semanal | Taxa de recusa | Sim | **Manter** |
| Check-ins por semana e parte em horário vazio | Volume | Não | Semanal | Custo por visita a mais | Sim | **Manter como entrada**, não como resultado |
| Retorno em 30 dias, tratado contra controle | Sim | Sim | 30 dias de atraso | Descadastro do CRM | Sim, simulado | **Manter**; a janela de 30 dias não tem base `[LACUNA]` |
| Permanência no plano por coorte | Sim | Não, sem sorteio | Mensal | Valor final mediano | Precisa de meses | **Manter como resultado final** |
| Usuário ativo cuja 1ª visita veio de ação da casa | Sim | **Não: é atribuição** | Mensal | Repetição | iFood | **Trocar** por usuário a mais medido (§4.4) |

**O que está forte e fica.** A escolha de visita nova e retorno como o centro da medida tem base:
nos estudos de promoção em restaurante, são os dois números ligados a promoção lucrativa, e o gasto
do cliente não é `[FATO, EUA]`, em [`validacao-3B3-indicadores.md`](validacao-3B3-indicadores.md),
E1 e E2. A regra de que todo KPI tem contrapeso também é prática consolidada `[FATO]` (Kohavi et al.,
2020). E a lista do que **não** é métrica (recomendações geradas, cartões abertos) está certa.

---

## 4. As correções

### 4.1 A norte se soma com o intervalo da soma

O erro: o limite baixo de 90% de cada casa já deixa 5% de chance de errar para baixo. Somar dez
limites baixos acumula dez descontos, e o total fica muito abaixo de qualquer limite de 90% da soma.

| Dez casas iguais, +20 visitas a mais cada (`nT` = 400, `nC` = 100, taxa base 20%) | Visitas |
|---|---|
| Valor verdadeiro da soma | +200 |
| Soma dos limites baixos de cada casa (o que o README pedia) | **−94** |
| Limite baixo da soma, com o erro das casas somado | **+107** |

`[SIMULAÇÃO]`, conta no apêndice.

**A regra nova.** As casas são sorteadas de forma independente, então as variâncias se somam:

```
visitas a mais (total) = Σ (taxaTᵢ − taxaCᵢ) × nTᵢ
erro (total)           = √ Σ [ nTᵢ² × ( pTᵢ(1−pTᵢ)/nTᵢ + pCᵢ(1−pCᵢ)/nCᵢ ) ]
norte                  = total − 1,645 × erro          (limite baixo de 90% da soma)
```

A norte continua conservadora: é um limite baixo. Só deixa de punir o produto por ter mais casas.
Ao lado dela, a **mediana por casa**, para que três casas grandes não escondam cem casas pequenas.

### 4.2 Divulgação no salão: verificada, não declarada

Hoje o produto sabe se a casa **disse** que usa o display. Para o iFood, o que vale é a peça que
**gera check-in**. A definição que o produto passa a usar:

> **Casa com divulgação no salão verificada:** casa ativa no Comer Fora com **pelo menos um
> check-in de origem salão** (QR da mesa ou totem) em **3 de cada 4 semanas**.

- **Origem salão** precisa de um campo novo no check-in, `origem: app | qr_salao | totem`. É dado
  que o Comer Fora gera no próprio QR; não envolve dado pessoal. É o primeiro pedido de dado ao
  iFood desta revisão.
- **3 de 4 semanas** separa a peça que ficou na mesa da peça que apareceu uma vez. O limiar é
  escolha de produto `[INFERÊNCIA]`, a calibrar com o dado real.
- A taxa do case vira: **casas verificadas ÷ casas ativas com salão.** O ponto de partida é 20%
  `[FICTÍCIO]`, e a definição do case não é conhecida: o primeiro passo é medir a linha de base com
  esta definição, antes de prometer qualquer alta.
- O `usaDisplay` declarado continua, mas como **pergunta ao dono**, e a diferença entre declarado e
  verificado vira sinal: casa que diz que usa e não gera check-in tem a peça no lugar errado.

### 4.3 O controle por cliente mede a ação, não a peça

Cupom, cashback e mensagem chegam a uma pessoa identificada, que pode ser sorteada. A peça na mesa
chega a quem senta, e não há como escondê-la de um cliente e mostrar a outro na mesma mesa. Por
isso, cada frente tem o seu desenho:

| Frente | O que se mede | Desenho | Força |
|---|---|---|---|
| `cartela`, `retorno`, `horario_vazio` com cupom ou CRM | Visitas a mais e `f` | Controle por cliente, 1 em 5 | Causal, nesta casa |
| `salao` (peça na mesa) | Check-ins de origem salão | Sorteio por casa, em degraus (§5.2) | Causal, entre casas |
| `salao` numa casa só | Check-ins com e sem a peça | Sorteio de turnos, módulo em espera | Causal, nesta casa, mais trabalho do dono |

### 4.4 Usuário ativo se mede contra controle, não por atribuição

"A 1ª visita veio de uma ação da casa" conta também quem iria de qualquer jeito: é atribuição, não
efeito. O número que vale para a meta de usuários ativos é **usuários do Comer Fora a mais**, a
diferença entre tratados e controle na taxa de **primeira** visita, somada como na §4.1.

### 4.5 Clientes novos: o sorteio na vitrine, e não na lista

**O gargalo.** Cupom, cashback e mensagem saem pelo CRM da casa, e o CRM só tem quem já deixou
rastro nela: selo, reserva, check-in. Quem nunca foi não está na lista. Com o sorteio feito na
lista, o grupo tratado e o de controle são feitos só de clientes antigos, e a medida de cliente novo
dá zero, por mais que a casa ganhe gente nova.

**A proposta.** O benefício de primeira visita, que já existe no Comer Fora, ganha uma **oferta extra
da semana**, e o sorteio acontece **na vitrine**:

1. Entra no sorteio quem **vê a casa no app** na semana (na lista ou na página da casa) e **nunca
   foi a ela**.
2. O Comer Fora sorteia **por conta**, não por aparelho: 4 em 5 veem a oferta extra, 1 em 5 vê só o
   benefício de sempre. A proporção é a mesma do resto do produto, e a mesma conferência da §5.4 vale.
3. Conta-se quem faz a **primeira visita em até 14 dias** depois de ver a casa.

```
clientes novos a mais = (taxa de 1ª visita dos que viram a oferta − taxa dos que não viram)
                        × quantos viram a oferta
```

É a mesma conta da norte, sobre pessoas e não sobre visitas, e soma entre casas como na §4.1. Ela se
abre em dois grupos que o iFood já sabe separar pelo histórico, sem IA:

| Grupo | Para o restaurante | Para o iFood |
|---|---|---|
| Nunca pediu nem foi à casa | Cliente novo | Usuário novo, quando também é novo no Comer Fora |
| Já pedia delivery da casa | Cliente novo no salão | Migração do delivery para o salão |

**Por que essa é a melhor saída:**

- **Alcança quem nunca foi**, sem lista e sem mensagem. Ninguém recebe nada que não pediu.
- **Mede no momento da escolha**, quando a pessoa está olhando a casa. É onde a oferta decide.
- **Não muda o motor:** é uma taxa de visita entre dois grupos sorteados, a mesma entrada de
  `estimarF` `[CÓDIGO]`.
- **O dono não vê ninguém.** O sorteio e a contagem ficam no Comer Fora; chega o agregado.
- **É a forma padrão de medir oferta em produto digital:** sortear quem é exposto e comparar
  `[FATO]` (Kohavi et al., 2020).

**Alternativas descartadas:**

| Alternativa | Por que não |
|---|---|
| Mandar mensagem a usuários do iFood da região | Exige lista de marketing de quem não tem relação com a casa, com consentimento; é mais invasivo e mede o canal, não a oferta |
| Contar a 1ª visita de quem usou o benefício | É atribuição: conta quem iria de qualquer jeito (§4.4) |
| Comparar com as semanas antes | Não separa a oferta do calendário (README, §1) |

**Limites declarados:** quem chega sem abrir o app não entra na conta, então o número é um piso; a
janela de 14 dias é escolha `[INFERÊNCIA]`, a calibrar; uma oferta muito visível pode tirar clientes
de outras casas parceiras, e por isso o deslocamento é contrapeso (§6.3).

---

## 5. O que faltava

### 5.1 A prova do negócio: o Casa Cheia faz a casa ficar, e divulgar?

É a pergunta que decide se o iFood investe, e nenhuma métrica a respondia. A tese (H2 do README) é
que o dono não divulga porque não vê retorno. Se for verdade, a casa com o Casa Cheia vê resultado,
paga a mensalidade quando a isenção acaba e passa a divulgar no salão.

- **Desenho:** entre as casas que entram no Comer Fora com salão, sortear quem recebe o Casa Cheia
  na entrada e quem recebe **depois da primeira cobrança**, no 4º mês. Ninguém fica sem; só muda
  quando. O custo é declarado: uma em cada duas casas passa a isenção sem o produto.
- **Resultado principal:** a parte das casas que **paga a 1ª mensalidade**. É a receita do Comer
  Fora `[FATO-IFOOD]` e a decisão do dono sobre se o produto se paga.
- **Resultados secundários:** divulgação no salão verificada (§4.2) na 8ª semana; clientes novos a
  mais (§4.5); permanência no 6º mês.
- **Tamanho:** a taxa de pagamento no 4º mês não é pública `[LACUNA]`. Para ver 10 pontos a mais,
  com 80% de poder e 5% de erro:

| Taxa de pagamento sem o Casa Cheia `[HIPÓTESE]` | Casas por grupo |
|---|---|
| 50% | 385 |
| 60% | 353 |
| 70% | 290 |

Para a divulgação verificada, de 20% `[FICTÍCIO]` para 30%, são 290 casas por grupo. As contas
estão no apêndice. É uma cidade, não o Brasil.

### 5.2 O efeito da peça no salão: sorteio por casa, em degraus

O kit de divulgação não chega a todas as casas no mesmo dia, de qualquer jeito. Se a ordem de
chegada for sorteada, cada casa vira o próprio controle antes de receber, e as casas que ainda não
receberam controlam o calendário. É o desenho em degraus, usado quando todos vão receber e a
entrega é escalonada `[FATO]` (Hussey e Hughes, 2007). Mede o que o grupo por cliente não mede:
**check-ins de origem salão a mais por semana, com a peça contra sem ela.**

### 5.3 Quanto o medidor consegue ver

O intervalo é calibrado; o problema é o tamanho. Efeito mínimo que a casa consegue detectar numa
semana, com 80% de poder e o mesmo critério do veredito `[SIMULAÇÃO]`:

| Casa (elegíveis por semana) | Controle | Taxa base | Efeito mínimo detectável |
|---|---|---|---|
| Pequena: 140 tratados | 30 | 27% | **22 pontos** |
| Média: 400 tratados | 100 | 20% | **11 pontos** |
| Grande: 1.100 tratados | 380 | 33% | **7 pontos** |
| Média, quatro semanas juntas | 400 | 20% | **5,6 pontos** |

E quantas leituras saem de "ainda não sei", numa simulação de 3.000 casas com `f` entre 0,3 e 0,7:

| Controle por semana | Equilíbrio 0,33 (cashback de 10%) | Equilíbrio 0,71 (cupom de R$ 15) |
|---|---|---|
| 30 a 60 | 26% | 31% |
| 60 a 150 | 41% | 49% |
| 150 a 400 | 59% | 68% |
| 400 a 1.200 | 73% | 83% |

Consequências para o produto:

1. **Juntar semanas** da mesma ação é o padrão, e a tela diz quantas faltam. O motor já recebe
   `semanasAcumuladas` `[CÓDIGO]`.
2. **Usar o histórico do próprio cliente** para tirar ruído: o iFood sabe quantas vezes cada
   elegível foi à casa antes do sorteio. Ajustar por isso estreita o intervalo sem mudar o desenho
   `[FATO]` (Deng et al., 2013, CUPED). Pedido de dado: a contagem de visitas anteriores por
   elegível, agregada por grupo.
3. **Juntar casas parecidas** para responder "esse tipo de benefício se paga nesse tipo de casa".
   É o aprendizado que volta para o iFood.

### 5.4 A saúde do próprio sorteio

Se o Comer Fora sorteia 1 em 5 e o controle chega com 26%, alguma coisa quebrou: o sorteio, o
filtro de elegíveis ou a contagem. Esse teste se chama **descompasso da proporção da amostra** e é a
primeira conferência de qualquer experimento `[FATO]` (Kohavi et al., 2020, cap. 21).

**Regra:** antes de ler o resultado, testar a proporção do controle contra 20% com qui-quadrado.
Com p < 0,001, a leitura não sai e a tela diz que a medida está em revisão.

**Achado no repositório:** a ação de exemplo do Bistrô da Vila (`mocks/resultados.ts`) tem 380 no
controle e 1.100 tratados, ou seja, **25,7%** no controle. Pela regra, isso daria p = 5 × 10⁻⁸
`[CÓDIGO]` `[SIMULAÇÃO]`. As outras duas ações de exemplo passam (18,6% e 15,7%). A correção é do
dado de exemplo, não do motor.

**A calibragem existente cobre o regime de 1 em 5.** A avaliação E1 sorteia o controle entre 600
e 1.200, do tamanho do tratado (`scripts/gerar-casas.ts`) `[CÓDIGO]`. Refeita com 1 em 5 e controle
de 30 a 400, a cobertura do intervalo de 90% ficou entre 89,3% e 90,5% `[SIMULAÇÃO]`. O medidor
segura; vale trazer esse regime para dentro da E1.

---

## 6. O conjunto de métricas que o produto usa

### 6.1 A árvore

```
Resultado para o iFood (trimestral)
  casas que pagam a 1ª mensalidade · usuários do Comer Fora a mais · permanência no 6º mês
        ▲
Métrica do case (semanal)
  % de casas ativas com divulgação no salão verificada
        ▲
Norte (semanal)
  check-ins a mais, limite baixo de 90% da soma          ⟷ contrapeso: valor final por casa
  clientes novos a mais, pelo sorteio na vitrine         ⟷ contrapeso: repetição em 60 dias
        ▲
Entradas que o produto move (semanal)
  ativação em 2 semanas · laço 3 de 4 · ações de salão aprovadas e feitas
  check-ins de salão com cliente identificado e consentimento
```

**Por que a norte é o check-in a mais, e não a taxa de divulgação.** A taxa de divulgação se ganha
mandando kit para todo mundo, com ou sem resultado: é fácil de mover e não prova valor. O check-in a
mais medido só sobe se a casa ganhou visita, e é a mesma unidade da meta de usuários ativos do
Comer Fora. Ao lado dela, **clientes novos a mais** separa a casa que ganhou gente da casa onde os
mesmos clientes voltaram mais vezes. A taxa de divulgação fica como **a métrica do case**, e a prova
de que uma move a outra é o experimento da §5.1.

**Os dois lados, nas mesmas métricas:**

| | Restaurante | iFood |
|---|---|---|
| O que quer | Cliente a mais sem perder margem | Casa que fica pagando e usuário a mais no Comer Fora |
| Métrica | Clientes novos a mais, check-ins a mais, valor final em reais | Casas que pagam a 1ª mensalidade, usuários do Comer Fora a mais |
| Onde se encontram | Check-ins a mais | Divulgação no salão verificada |

### 6.2 As fichas

| Métrica | Fórmula | Fonte do dado | Ritmo | Contrapeso | No MVP |
|---|---|---|---|---|---|
| **Norte: check-ins a mais** | Limite baixo de 90% da soma das visitas a mais, §4.1 | Agregado dos dois grupos, por ação | Semanal | Valor final por casa | Sim, por casa; a soma é nova |
| **Clientes novos a mais** | 1ª visita em 14 dias, viu a oferta − não viu, §4.5 | Sorteio na vitrine, agregado | Semanal | Repetição em 60 dias | Não: precisa do sorteio na vitrine |
| **Valor final por casa** | visitas a mais × margem − resgates × custo | Motor + margem informada pelo dono | Semanal | — | Sim |
| **% de casas com valor final negativo medido** | casas com limite alto < 0 ÷ casas com leitura | Motor | Semanal | — | Novo |
| **Divulgação no salão verificada** | casas com check-in de origem salão em 3 de 4 semanas ÷ casas ativas com salão | Check-in com `origem` | Semanal | Check-ins no pico não caem | Não: precisa de `origem` |
| **Ativação** | casas novas com 1ª ação decidida em até 14 dias ÷ casas novas | Banco do Casa Cheia | Semanal | Tempo até a 1ª decisão | Sim |
| **Laço semanal** | casas que decidem, aprovar ou recusar, em 3 de 4 semanas ÷ casas ativas | Banco do Casa Cheia | Semanal | Taxa de recusa | Sim |
| **Ações de salão feitas** | ações `salao` aprovadas e marcadas feitas ÷ ações `salao` propostas | Banco do Casa Cheia | Semanal | Divulgação verificada: feita e sem check-in é sinal | Em parte |
| **Check-ins de salão identificados** | check-ins de origem salão com cliente logado e consentimento ÷ check-ins de origem salão | Comer Fora, só a contagem | Semanal | Check-in sem consentimento nunca vira lista | Não |
| **Retorno a mais** | taxa de 2ª visita em 30 dias, tratados − controle | Agregado por grupo | Semanal, com atraso | Descadastro do CRM | Simulado |
| **Casas que pagam a 1ª mensalidade** | casas que pagam no 4º mês ÷ casas da coorte | iFood | Mensal, por coorte | Valor final mediano | Não |
| **Usuários do Comer Fora a mais** | taxa de 1ª visita no Comer Fora, tratados − controle, somada como na §4.1 | Agregado por grupo | Mensal | Deslocamento entre parceiros | Não |
| **Permanência no 6º mês** | casas ativas no 6º mês ÷ casas da coorte | iFood | Mensal | Valor final mediano | Não |

### 6.3 Os contrapesos, cada um com a sua contenção

Contrapeso sem contenção é só um gráfico. Cada linha diz o limite, o que o produto faz sozinho
quando ele é passado e quem decide depois. As que já estão no código vêm marcadas; as outras são a
proposta.

| Contrapeso | Limite | Contenção | Quem decide depois |
|---|---|---|---|
| **Valor final negativo medido** | 2 semanas seguidas abaixo do equilíbrio | A ação deixa de ser proposta e o cartão pergunta se pausa `[CÓDIGO]` | Dono |
| **Pior caso antes de aprovar** | Todo benefício | Nasce com teto de resgates; acima do limite que o dono define, em % do ticket, pede segunda confirmação (decisão final, §6) | Dono |
| **Cliente de cupom só** | Os clientes novos do benefício voltam menos em 60 dias que os clientes novos do controle | A oferta de 1ª visita vira oferta que vale **na volta**: o benefício passa a premiar a 2ª visita | Dono, com a troca pronta no cartão |
| **Benefício para quem já vinha** | Abaixo do equilíbrio, com `1 − f` alto | O benefício fica só para quem não vai à casa há 60 dias | Dono |
| **Horário de pico** | Check-ins no pico caem no grupo tratado (limite alto abaixo de zero) | O benefício fica restrito aos dias e períodos vazios; se já está, a janela encolhe `[FATO]` (validação 3B.3, E9) | Dono, com a janela nova no cartão |
| **Deslocamento entre parceiros** | Visitas dos tratados a outras casas do Comer Fora caem mais que as do controle | Essas visitas saem da conta de usuários a mais; a frente perde prioridade naquela região | iFood |
| **Troca de delivery por salão** | Pedidos de delivery dos tratados caem | O iFood conta o líquido: check-ins a mais menos pedidos a menos | iFood |
| **Descadastro do CRM** | Descadastro dos tratados acima do controle | No máximo uma mensagem da casa por cliente por semana `[INFERÊNCIA]`; a frente de CRM pausa 2 semanas | Automático |
| **Custo por check-in a mais**, se o iFood pagar o benefício | Acima do valor de um usuário ativo para o iFood `[LACUNA]` | O subsídio pausa naquela casa; o benefício pago pela casa continua | iFood |
| **Proporção do controle** | p < 0,001 contra 20% | A leitura não sai e a tela diz que a medida está em revisão (§5.4) | Automático |
| **"Ainda não sei"** | A maioria das casas por mais de 8 semanas | O produto junta casas parecidas e propõe a ação de efeito maior | Automático, e o dono aprova a ação |
| **Consentimento no check-in** | Zero check-in sem consentimento em lista de CRM | Check-in sem consentimento conta só no agregado; nunca entra em lista | Regra, sem exceção |
| **Número da IA e dado pessoal fora do agregado** | Zero | Trava de números, revisor e texto reserva; um caso é incidente `[CÓDIGO]` | Código |

**O que não é métrica:** recomendações geradas, cartões abertos, mensagens trocadas, tempo na tela.
É uso de software.

---

## 7. Os dados, e a LGPD

### 7.1 De onde vem cada número

| Dado | Quem tem | Como chega ao Casa Cheia | Dado pessoal? |
|---|---|---|---|
| Elegíveis, visitas e resgates por grupo e por ação | Comer Fora | Agregado por casa e semana | Não, se agregado com piso (§7.3) |
| Check-ins por dia, período e **origem** | Comer Fora | Agregado | Não |
| Distribuição de selos da cartela | Comer Fora | Agregado por faixa de selos | Não, com piso |
| Visitas anteriores por elegível (§5.3) | Comer Fora | Média e variância por grupo | Não |
| Pedidos de delivery dos grupos | iFood | Agregado por grupo | Não |
| Ticket e margem | Dono | Digitado | Não; é dado da empresa |
| Quem viu a casa na vitrine, por grupo, e quem fez a 1ª visita (§4.5) | Comer Fora | Agregado por casa e semana | Não, com piso |
| Visitas dos grupos a outras casas do Comer Fora | iFood | Agregado por grupo | Não |
| Mensalidade paga no 4º mês | iFood | Por casa | Não; é dado da empresa |
| Check-ins de salão com consentimento | Comer Fora | Só a contagem | Não |
| Lista de quem foi sorteado | Comer Fora | **Nunca sai do Comer Fora** | Sim |

### 7.2 A base legal de cada tratamento

A lei é a 13.709/2018, a LGPD `[FATO]`.

| Tratamento | Quem faz | Base legal | O que a lei pede |
|---|---|---|---|
| Sortear o cliente para o controle | iFood, no Comer Fora | Legítimo interesse, art. 7º, IX e art. 10 | Só o dado estritamente necessário (art. 10, § 1º), transparência ao titular (§ 2º); a ANPD pode pedir relatório de impacto (§ 3º) |
| Sortear quem vê a oferta extra na vitrine | iFood, no Comer Fora | Legítimo interesse, art. 7º, IX e art. 10 | Nenhuma mensagem é enviada; o titular pode se opor (art. 18, § 2º) |
| Mandar mensagem de marketing da casa | iFood, no Comer Fora | Consentimento ou legítimo interesse, com saída fácil | Direito de oposição (art. 18, § 2º); o descadastro é contrapeso (§6.3) |
| Usar o telefone do totem para CRM | iFood | Só com finalidade compatível com a coleta, art. 6º, I | Telefone pego para a fila não vira lista de marketing sem novo aviso ao titular |
| Entregar números ao Casa Cheia e ao dono | iFood | Fora da LGPD, se anonimizado de forma que não se reverta com esforço razoável, art. 12 | O piso da §7.3 |
| Guardar o registro das decisões | Casa Cheia | Não envolve dado pessoal | Registro das operações, art. 37, se algum dia envolver |

**Princípios que o desenho já segue** (art. 6º): finalidade e necessidade (só agregados), segurança
e prevenção (travas de código e teste), não discriminação (o sorteio tira só a ação extra, e o
benefício base fica para todos). **O que o iFood precisaria fazer antes de ligar o sorteio:**
avaliação do legítimo interesse e relatório de impacto, art. 38, porque o sorteio trata o
comportamento de visita de muita gente. `[INFERÊNCIA]` sobre a necessidade; a decisão é do
encarregado do iFood.

### 7.3 O piso de contagem

Contagem pequena de cliente identifica. "Uma pessoa voltou na terça" numa casa de bairro tem nome.
O produto não mostra contagem de clientes entre 1 e 4: aparece "menos de 5" (`K_MINIMO = 5`,
`lib/dados/protecao.ts`) `[CÓDIGO]`. É o princípio de k-anonimato `[FATO]` (Sweeney, 2002). Para a
LGPD, é o que sustenta dizer que o número entregue ao dono é anonimizado no sentido do art. 12.

**O limite declarado:** o piso protege cada número sozinho. Dois números subtraídos podem revelar a
contagem pequena (total da semana menos a soma das outras faixas). Não há hoje teste que cruze os
números de uma mesma tela para pegar essa diferença; é trabalho aberto `[LACUNA]`.

---

## 8. O que este documento não sabe

- **A dor do dono não foi validada com donos.** Toda a cadeia depende de H2 `[LACUNA]`; o
  experimento da §5.1 é o jeito de testá-la em escala.
- **A definição de "divulga no salão" do case não é conhecida.** A §4.2 propõe uma; a linha de base
  de 20% `[FICTÍCIO]` pode não ser comparável.
- **A janela de retorno de 30 dias é convenção**, sem base na literatura lida `[LACUNA]`.
  Busca de 07/12/2026 atrás de base externa: **não há pesquisa revisada por pares** sobre a janela.
  O que existe é material de fornecedor de software de restaurante, e ele se contradiz na própria
  pergunta — retorno em 30 dias fica em 25–30% na Regulr, 36% na Bloom Intelligence e 39,5% na
  Rewardly, com definições diferentes (qualquer retorno × membro de programa de fidelidade). Nenhum
  vira `[FATO]`, que neste repositório exige pesquisa publicada com autor e ano.
  **O que as fontes têm em comum, e só isso se aproveita:** o intervalo entre a 1ª e a 2ª visita se
  concentra em **10 a 18 dias** em três delas, medidas de jeitos diferentes. Isso não valida o
  número 30, mas sustenta a direção: uma janela de 30 dias fica **depois** da massa dos retornos, e
  erra para o lado de capturar demais, não de cortar cedo. Para a norte, que é diferença entre
  tratados e controle, cortar tarde custa sensibilidade; cortar cedo custa o efeito inteiro.
  **A janela segue sendo escolha de produto, não fato** — e a hora de fixá-la é com o dado real da
  casa: a 1ª leitura da distribuição de intervalo entre visitas substitui esta linha.
  Fontes: [Regulr](https://regulr.ai/for/restaurants/repeat-visit-program),
  [Bloom Intelligence](https://bloomintelligence.com/blog/restaurant-benchmarks/),
  [Rewardly](https://rewardly.me/blog/customer-retention-rate-by-industry) — todas comerciais.
- **Os tamanhos de amostra supõem taxas de base** entre 20% e 45%. Com o dado real, refazer.
- **A troca de delivery por salão** pode ser grande ou nula. Não há dado público `[LACUNA]`.
- **A taxa de pagamento no 4º mês não é pública.** Os tamanhos da §5.1 são hipóteses.
- **Quem paga o benefício não está claro** (decisão final, risco 3), e o valor de um usuário ativo
  para o iFood não é público `[LACUNA]`. O contrapeso de custo por check-in depende dos dois.

---

## Apêndice: as contas

Todas as simulações usam a mesma fórmula de `lib/motor/controle.ts`: aproximação normal da
diferença de duas proporções, `Z = 1,6449`, `f` preso em [0, 1]. Elas foram refeitas em Python, à
parte do código do produto, para que a conferência não dependa do que confere.

**Soma dos limites baixos (§4.1).** Dez casas, `nT = 400`, `nC = 100`, taxa base 0,20, efeito de
0,05 (20 visitas por casa).

```
erro por casa  = √(0,2·0,8/400 + 0,2·0,8/100) = 0,0447
limite baixo   = (0,05 − 1,6449 × 0,0447) × 400 = −9,4 visitas      → dez casas: −94
soma           = 10 × 20 = 200
limite da soma = 200 − 1,6449 × √10 × 0,0447 × 400 = +107
```

**Efeito mínimo detectável (§5.3).** `EMD = (1,6449 + 0,8416) × √(p(1−p)(1/nT + 1/nC))`, um lado,
5% de erro e 80% de poder, o mesmo critério do veredito.

**Experimento da §5.1.** Duas proporções, 5% de erro dos dois lados, 80% de poder:
`n = (1,96 + 0,8416)² × (p₁(1−p₁) + p₂(1−p₂)) ÷ (p₂ − p₁)²` casas por grupo.

| p₁ → p₂ | n por grupo |
|---|---|
| 0,2 → 0,3 (divulgação verificada) | 290 |
| 0,5 → 0,6 (pagamento no 4º mês) | 385 |
| 0,6 → 0,7 | 353 |
| 0,7 → 0,8 | 290 |

**Proporção do controle (§5.4).** Bistrô da Vila: N = 1.480, esperado 296 no controle, observado
380. `χ² = (380−296)²/296 + (1.100−1.184)²/1.184 = 29,8`, p = 5 × 10⁻⁸.

**Cobertura e veredito (§5.3 e §5.4).** Gerador igual ao de `gerarCasasDeControle`: taxa base de
0,25 a 0,45, resgates de 30% a 50% dos tratados, `f` verdadeiro de 0,3 a 0,7; com `nT = 4 × nC`.
Cobertura do intervalo de 90%: 89,3% (controle de 30 a 60), 89,8% (60 a 150), 90,5% (150 a 400),
sobre 4.000 casas cada. A largura média do intervalo de `f` foi 0,60, 0,43 e 0,28.

## Referências

- Brasil. Lei nº 13.709, de 14 de agosto de 2018 (LGPD), arts. 6º, 7º, 10, 12, 18, 37 e 38.
- Deng, A.; Xu, Y.; Kohavi, R.; Walker, T. *Improving the Sensitivity of Online Controlled
  Experiments by Utilizing Pre-Experiment Data*. WSDM 2013.
- Hussey, M. A.; Hughes, J. P. *Design and analysis of stepped wedge cluster randomized trials*.
  Contemporary Clinical Trials 28(2), 2007.
- Kohavi, R.; Tang, D.; Xu, Y. *Trustworthy Online Controlled Experiments*. Cambridge University
  Press, 2020.
- Sweeney, L. *k-anonymity: a model for protecting privacy*. International Journal of Uncertainty,
  Fuzziness and Knowledge-Based Systems 10(5), 2002.
- As fontes de restaurante (Dholakia; Kimes; Thompson) estão em
  [`validacao-3B3-indicadores.md`](validacao-3B3-indicadores.md).
