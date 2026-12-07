# Casa Cheia: decisão final da proposta (05/12/2026)

A tela de referência está em [`public/proposta-final.html`](../../public/proposta-final.html). É
proposta de front, não o front no ar. A implementação fica com quem pegar daqui: spec, back e
front. Este arquivo diz o que foi decidido, por quê, e o que continua sem resposta.

> **Estado em 07/12/2026.** A decisão foi construída. O que mudou desde que este texto foi escrito:
> as casas de exemplo são quatro, com a Pizzaria; cada casa tem o seu login; a casa nova chama o
> modelo de verdade, atrás de limite de uso; o modelo é escolhido por variável de ambiente. As
> métricas de sucesso foram revistas em [`metricas-de-sucesso.md`](metricas-de-sucesso.md), e o
> caminho até aqui está em [`double-diamond.md`](../pesquisa/double-diamond.md).

## 1. A decisão

O Casa Cheia deixa de ser um teste que termina e vira **a semana do Comer Fora**. Toda segunda, o
dono recebe três ações prontas. A IA lê as métricas do Comer Fora e redige; o motor calcula e
confere cada número; o dono aprova, ajusta ou recusa. Cupom e mensagem saem pelo próprio Comer
Fora, e o QR é sempre o oficial do kit.

A pergunta motriz é "o que fazer pra encher o salão esta semana?". A pergunta "vale a pena?" só
aparece como consequência, na tela de resultados.

## 1a. Entrada: login, cadastro e três casas de exemplo

No produto real, o Casa Cheia mora dentro do Portal do Parceiro, e o dono já está logado. No
case, o briefing pede que alguém use do começo ao fim, com dado guardado. Por isso a tela de
boas-vindas já traz a entrada, em três partes:

- **Entrar com o Portal do Parceiro,** não com e-mail. O Casa Cheia mora dentro do portal, então
  o dono usa a conta que já tem, sem senha nova. No case, o botão é simulado e cria uma sessão com
  um id de restaurante sintético. Nenhum dado pessoal é pedido, o que também cumpre a regra do
  briefing ("nada de dados pessoais"). E-mail seria dado pessoal do dono, coletado sem
  necessidade.
- **Permitir, com escopo dito na tela** (LGPD, art. 6º: finalidade, necessidade e
  transparência):
  - **lê** só agregados da casa: check-ins por dia e turno, cartelas por número de selos,
    resgates e custo;
  - **nunca lê** nome, telefone ou histórico de cliente;
  - **pra quê:** montar a semana;
  - **revogar** apaga os dados da casa.

  Agregado de verdade fica fora da LGPD (art. 12), desde que não dê para reidentificar. Por isso,
  contagem menor que 5 aparece como "menos de 5"; o 5 é escolha de projeto, não norma. O grupo de
  controle e a lista de clientes ficam no Comer Fora.
- **Completar a casa em 1 minuto:** ticket e margem, que são dados do negócio. Nome, cidade,
  cartela e benefícios viriam do Comer Fora; no case, são gerados, e a tela avisa.
- **Três casas de exemplo,** cada uma num estado diferente:
  - **Cantina do Bairro:** 6 semanas de Comer Fora. A cartela parou no 1º selo e o jantar fica
    vazio no meio da semana. É o fluxo principal.
  - **Café da Praça:** primeira semana, sem histórico. O Casa Cheia ajuda a configurar a cartela,
    o benefício e o kit, e diz "ainda não sei" para o resto, com a data da primeira leitura.
  - **Bistrô da Vila:** 3 meses, sem cartela, com cashback de 10%. Já tem resultado medido com
    grupo de controle.

A casa nova resolve a dúvida da primeira semana: ela não recebe diagnóstico inventado.

## 2. Benefícios oficiais em que a proposta se apoia

Vistos no app do iFood em 05/12/2026, além do Blog Parceiros (26/11/2026):

- **Cupom** em reais, com pedido mínimo, vencimento, filtro de dias (alguns só de segunda a
  quinta) e de período (dia, noite ou os dois).
- **Cartela de selos** com regra e vencimento. O número de selos varia entre casas: vimos 5 e 6.
  Todas as que tinham selo pediam 6.
- **Cashback** de 10%, opcional, e casas sem cartela.
- **Cortesias:** doce, entrada e bebida grátis; "Ganhe cortesia" e "Leve 2, pague 1" na lista
  Perto de você.

Propor mudança de configuração (menos selos, selo de boas-vindas, outro benefício) é recomendação
ao dono. Ela vale se o Comer Fora permitir, e a tela diz isso.

## 3. As frentes da proposta

| Frente | O que a tela mostra | Métrica (motor) | Base |
|---|---|---|---|
| Número de selos | Onde as cartelas param. Proposta A: 8 selos com 2 de boas-vindas (as mesmas 6 visitas). Proposta B: 5 selos | % no 1º selo, % de novos que voltaram em 30 dias, dias até a 2ª visita, cartelas que vencem sem prêmio | Kivetz, Urminsky e Zheng (2006): cartela de 12 com 2 selos dados completada em 12,7 dias, contra 15,6 na de 10 sem bônus, com as mesmas 10 compras |
| Perto do prêmio | Quantos estão a 1 selo; lembrete antes de a cartela vencer | Cartelas a 1 selo, vencimento | Kivetz (2006): o cliente acelera perto do prêmio e desacelera depois do resgate |
| Horário vazio | Mapa de check-ins por dia e turno, com os três turnos mais fracos destacados | Check-ins por turno, média de 4 semanas; couverts opcionais | O check-in tem data e horário (Blog Parceiros). Check-in não é ocupação, e a tela diz isso |
| Benefício | Editor: tipo (desconto, cashback, doce, entrada, bebida, leve 2 pague 1), valor, mínimo, dias, período, validade e teto | Custo por resgate, custo no teto, equilíbrio, faixa de ganho e perda, cenário do dono | Conta aritmética (seção 4) |
| Kit | Display de mesa com o texto das ações aprovadas e o QR oficial | Peça por turno | O kit oficial tem display de mesa com QR |

## 3a. Selo de boas-vindas, troca de cartela e troca de benefício

- **Primeira escolha:** 8 selos com 2 de boas-vindas, se o Comer Fora permitir. Hoje o primeiro
  check-in já dá o 1º selo (Blog Parceiros), mas esse selo é ganho, não dado.
- **Se não permitir:** cartela de 5. Não depende de configuração nova, porque o número de selos
  já varia entre casas. O preço é que o prêmio sai a cada 5 visitas, não a cada 6, e a tela mostra
  isso. Também propomos ao iFood o selo de boas-vindas como configuração do produto.
- **Quem já tem selo não sai perdendo.** Regra de troca, no motor:
  `novo = min(max(teto(selos × novo_total ÷ total_antigo), novo_total − faltavam), novo_total − 1)`.
  Ninguém fica mais longe do prêmio, e ninguém ganha prêmio sem visitar. Exemplos: 3 de 6 vira
  3 de 5 ou 5 de 8; 5 de 6 vira 4 de 5. Se o Comer Fora puder manter as duas versões, a cartela
  antiga vale até vencer. Antes de aprovar, a tela diz quantas cartelas ativas mudam.
- **Trocar ou desligar benefício é decisão do dono, com os dados na frente.** Benefício abaixo do
  equilíbrio aparece ao lado da alternativa que melhor deu certo na própria casa. A IA não troca
  sozinha. Desligar a cartela pode não ser permitido (risco 2a).

## 3b. Como a IA usa material: fichas, não busca na internet

A base é pequena: umas 15 fichas. Cada ficha tem uma afirmação, o número, a fonte, o limite e a
data em que foi revisada. Exemplos:
- os estudos de cartela;
- as regras e os benefícios oficiais do Comer Fora;
- as diretrizes de IA com humano no circuito.

Com uma base desse tamanho, a recuperação é por regra: cada tipo de ação aponta as fichas que
valem. Ela não depende de embedding.

- **Como funciona.** O motor escolhe as fichas da ação e manda para a IA só essas fichas, junto
  com os números da casa. A IA cita a ficha pelo id. O validador confere que a ficha existe e que
  o número citado é o da ficha ou o do motor.
- **Por que não RAG com vetor.** Para 15 documentos, embedding e banco vetorial são custo sem
  ganho. Pior: a busca pode trazer a ficha errada, e aí a IA cita o estudo errado com confiança.
  Se a base crescer (avaliações, cardápios de muitas casas), o pgvector do Neon é o caminho, sem
  trocar de banco.
- **O outro material é a memória da casa:** as ações das semanas anteriores e o que aconteceu
  depois. Isso é consulta ao banco, não RAG.
- **Custo de construção:** as fichas em JSON, o mapa de ação para fichas e o validador cabem em
  meio dia.

## 4. A conta: faixa, cenário e valor final

Seja `c` o custo por resgate (no cashback, `% × ticket`) e `g = max(ticket, mínimo) × margem` o
ganho de uma visita que não aconteceria. Se `f` é a fração de resgates que são visita nova, o
resultado por resgate é `f·g − c`. Com `T` sendo o teto de resgates na semana:

- **Equilíbrio:** o benefício se paga quando `f ≥ c ÷ g`.
- **Faixa possível:** de `−T·c` (nenhum resgate é visita nova) a `T·(g − c)` (todos são). É o
  lucro máximo e o prejuízo máximo da semana, declarados antes de aprovar.
- **Cenário:** o dono escolhe `f` e vê o resultado. É conta, não previsão.
- **Valor final:** sai na tela de resultados, medido pelo grupo de controle, em reais e com margem
  de erro.

Exemplo: cupom de R$ 15, ticket de R$ 70, margem de 30% e teto de 30. O equilíbrio é
`f ≥ 0,71`, e a faixa vai de R$ −450 a R$ 180. Com cashback de 10% no mesmo ticket, o equilíbrio
cai para `f ≥ 0,33`.

A conta supõe o pior caso: o restaurante paga o benefício (risco 3).

## 5. Grupo de controle por cliente

1. **O controle só tira a ação extra.** O 2 por 1, a cartela e o display continuam pra todo mundo.
   Nunca se pede ao dono que deixe de usar o Comer Fora.
2. **O sorteio roda no Comer Fora.** O dono não vê quem ficou de fora; o Casa Cheia só recebe o
   agregado. No case, é simulado e declarado.
3. **O tamanho depende da lista.** A proposta usa 1 em cada 5. Com lista pequena, o motor junta
   semanas e avisa quando o resultado fecha.
4. **O que se mede é `f`**, a mesma fração do equilíbrio. O resultado responde direto se o
   benefício se pagou.

O sorteio de turnos já construído fica como módulo opcional, para medir o display.

## 6. Travas: humano no circuito, contenção de dano e transparência

**Quem decide** cresce com o dinheiro em jogo:

| Ação | Quem decide |
|---|---|
| Ler métricas e escrever o diagnóstico | A IA, sozinha |
| Rascunhar a peça do kit | A IA rascunha; o dono revisa antes de imprimir |
| Cupom, cashback, cortesia | Sempre o dono, com custo e faixa na tela |
| Mudar a cartela | Sempre o dono, com aviso de quantas cartelas ativas mudam |
| Mensagem ao cliente | Sempre o dono, e sai pelo Comer Fora |

**Contenção de dano:**
- todo benefício nasce com teto de resgates;
- benefício acima do limite que o dono define, em % do ticket, pede segunda confirmação;
- duas semanas abaixo do equilíbrio, com evidência média ou forte: a IA para de repetir a ação e
  pergunta se o dono quer pausar;
- dado curto não vira conselho: a resposta é "ainda não sei", com data;
- texto com número que não bate com o motor é bloqueado, e a tela mostra só a tabela do motor;
- a IA nunca recebe dado pessoal.

**Transparência:**
- "por que estou vendo isso" em toda ação, com o número, o período e a fonte;
- nível de evidência ao lado de todo resultado;
- histórico do que a IA escreveu, do que foi aprovado e do que aconteceu;
- "desfazer" volta a cartela e encerra o cupom.

**A IA não pesquisa na internet na hora.** Ela cita uma base de evidências curada, com fonte e
revisada pela equipe. A IA pode propor uma nova entrada, mas a entrada só vale depois que uma
pessoa revisa. Busca ao vivo traria custo, fonte que ninguém conferiu e risco de instrução
embutida em página. A prova que decide é a da própria casa.

Base: Amershi et al. (CHI 2019), Google PAIR (erros e falha elegante) e NIST AI 600-1
(confabulação).

## 7. A antiga e a nova

| Critério | Antiga: sorteio de turnos | Nova: semana do Comer Fora |
|---|---|---|
| Uso depois de 30 dias | Acaba quando o teste fecha | Toda segunda tem ação nova |
| Pergunta motriz | "Vale a pena?" | "O que fazer pra encher o salão?" |
| Efeito no Comer Fora | Pede tirar o display em metade dos turnos | Mais cupom, cartela e peça no salão |
| Trabalho do dono | Trocar display e contar turnos | Aprovar três ações |
| Papel da IA | Explica o resultado | Lê as métricas e prepara a ação, com travas |
| Força da prova | Forte, sobre o display | Forte no benefício com grupo de controle |
| Risco de entrega | Baixo: já construída | Alto: dois dias para construir |

**Veredito:** a nova é melhor para o case e para o iFood.

## 8. O que o iFood ganha

- Mais restaurantes com peça no salão. Hoje são 20% dos ativos, premissa do briefing.
- Mais benefício oficial em uso, dentro do Comer Fora.
- Somando as casas, o iFood aprende qual benefício se paga em qual tipo de restaurante e pode
  sugerir a configuração inicial a quem entra.

## 9. Riscos declarados

1. **Selo de boas-vindas pode não ser configurável.** O número de selos varia entre casas, então a
   casa escolhe; dar selo na entrada, não achamos. A proposta B não depende disso.
2. **Mudar a cartela mexe com quem já tem selo.** O tratamento das cartelas ativas não é público.
   A regra da seção 3a precisaria ser aplicada pelo Comer Fora.
2a. **Desligar a cartela pode não ser permitido.** O Blog Parceiros diz que 2 por 1 e cartela vêm
   juntos; no app vimos casas sem selo.
3. **Quem paga o benefício não está claro.** A página do consumidor fala em "desconto do iFood".
4. **O grupo de controle depende do iFood.** No case, é simulado.
5. **Check-in não é ocupação.** O dono pode digitar couverts.
6. **Evidência de fora é ponto de partida.** Os estudos de cartela são de café e lava-rápido; dão
   a direção, não o tamanho na casa.
7. **IA errando.** Mitigado pelas travas da seção 6. O risco que sobra é o dono aprovar sem ler.
8. **Lista pequena.** Pode levar semanas para ter resultado; o motor diz isso em vez de mostrar
   número.

## 10. O que a tela não inventa

Contagens do restaurante de exemplo são sintéticas e a tela diz isso. Efeito medido só aparece
como `vem do motor`. Faixa, equilíbrio e cenário são aritmética sobre o que o dono digita.

## 11. Próximos passos para quem implementa

1. **Spec:** reescrever o fluxo em torno da semana, com benefícios oficiais, a conta da seção 4, o
   grupo de controle e as travas.
2. **Motor (`lib/motor`):** métricas da cartela, mapa de turnos, equilíbrio e faixa, e estimativa
   de `f` com controle.
3. **Dados sintéticos:** cartelas de 5 e 6 selos com vencimento, resgates, cupons com dias e
   período, cashback e cortesias.
4. **Agente:** redige as três ações; trava de número; fichas de evidência com recuperação por
   regra (seção 3b).
5. **Front:** seguir `public/proposta-final.html`, com as cores, o fluxo e o tom do Comer Fora,
   sem logo do iFood.

## Fontes

- Blog Parceiros iFood, Comer Fora, 26/11/2026: <https://blog-parceiros.ifood.com.br/comer-fora/>
- ifood.com.br/comer-fora, lida em 05/12/2026: <https://www.ifood.com.br/comer-fora>
- App do iFood, lista Perto de você e páginas de restaurantes, 05/12/2026
- Kivetz, Urminsky e Zheng (2006), JMR 43(1): <https://home.uchicago.edu/ourminsky/Goal-Gradient_Illusionary_Goal_Progress.pdf>
- Nunes e Drèze (2006), JCR 32(4): <https://ideas.repec.org/a/oup/jconrs/v32y2006i4p504-512.html>
- Amershi et al. (2019), CHI: <https://www.microsoft.com/en-us/research/wp-content/uploads/2019/01/Guidelines-for-Human-AI-Interaction-camera-ready.pdf>
- Google PAIR, erros e falha elegante: <https://pair.withgoogle.com/chapter/errors-failing/>
- NIST AI 600-1: <https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf>
