# Casa Cheia

**"Quanta gente nova o Comer Fora trouxe para o meu salão — em reais, e com que margem de erro."**

Protótipo de case . Não é produto
oficial.

---

> ## ▶︎ Demonstração ao vivo
>
> # [casa-cheia-ebon.vercel.app](https://casa-cheia-ebon.vercel.app)
>
> **O que este produto não sabe:** [§9](#9-o-que-este-produto-não-sabe)
>
> Abre sem login e sem e-mail, em quatro restaurantes de exemplo já com histórico.
> Se o link estiver fora do ar, a seção [Como rodar](#como-rodar) sobe tudo em três comandos.

<!-- PRINTS DA DEMO: inserir aqui 2 ou 3 imagens — a semana, o editor de benefício, resultados -->

**Estado em 07/12/2026.** O motor, o banco, o agente com o juiz do texto e as telas estão em pé e verdes:
**955 testes em 70 arquivos**, medidos hoje. O limite nas escritas públicas entrou e está no ar. O que
ainda não está de pé são as avaliações contra a URL publicada e a tag de congelamento. A tabela de
[Estado da construção](#estado-da-construção) diz, bloco a bloco, o que está verde e o que não está.

**Todos os dados são sintéticos.** Nenhum número vem de restaurante real, nenhum vem do iFood, e não
há dado pessoal em lugar nenhum do banco. O produto demonstra o método; ele não prova o efeito.

---

## Como avaliar isto em cinco minutos

O briefing pede cinco coisas. Aqui está onde cada uma está respondida, em ordem de leitura.

| O que você quer ver | Onde está | Em uma frase |
|---|---|---|
| **Diagnóstico do problema** | [§1](#1-o-problema) e [§2](#2-a-pesquisa) | 80% não divulgam, e nós não fingimos saber por quê: cada hipótese tem o número que a testa |
| **Solução funcionando** | O link acima, e [§3](#3-a-resposta) | Toda segunda, três ações; o dono decide; na semana seguinte, o que aconteceu, medido |
| **Profundidade da construção** | [§5](#5-a-medição-é-o-produto) e [§7](#7-como-isto-foi-construído) | Grupo de controle por cliente, calibragem do próprio estimador testada, e um agente que não consegue escrever um dígito |
| **Visão de negócio** | [§6](#6-visão-de-negócio) | Uma métrica norte semanal, visitas a mais medidas contra o controle, com contrapeso em reais e KPIs do parceiro ao usuário ativo |
| **Domínio da solução** | [§9](#9-o-que-este-produto-não-sabe) e [`DOCUMENTOS.md`](DOCUMENTOS.md) | Toda afirmação carrega como foi conhecida, e as lacunas estão nomeadas |

**Se você só tem um minuto:** abra o link e procure uma leitura que diga *"em análise"*. Um painel
sempre mostra um número. Este prefere calar a boca.

---

## Os dois documentos do case, página a página

O envio são dois arquivos, e eles não se repetem. A **apresentação** conta o produto em oito minutos,
com a demo ao vivo dentro. O **slide do processo** responde só aos três pontos que o case pede —
prompts, APIs e riscos — e não reconta a história do produto. Os dois se cruzam nos riscos de
negócio, de propósito: no pitch eles são o gargalo do produto, no processo são decisão de construção.

**O material extra não é um terceiro arquivo: é esta página**, que abre cada assunto por inteiro, com
a origem de cada número ao lado dele.

### Apresentação — 7 páginas

| # | Página | Onde o assunto está por inteiro |
|---|---|---|
| 1 | Capa | — |
| 2 | Sumário — oito minutos, com a demo dentro | — |
| 3 | O desafio — a mesa vazia que ninguém vê | [§1](#1-o-problema) e [§2](#2-a-pesquisa) |
| 4 | Fim da demo — o que ficou verde, e o que não ficou | [Estado da construção](#estado-da-construção) e [Conferências manuais](#conferências-manuais) |
| 5 | Para quem, e como medir | [§5](#5-a-medição-é-o-produto) |
| 6 | Valor e métricas de sucesso — o que pesa para o dono, e o que medimos por isso | [§6](#6-visão-de-negócio), [A métrica norte, olhada toda semana](#a-métrica-norte-olhada-toda-semana) e [Os KPIs do parceiro ao usuário ativo](#os-kpis-do-parceiro-ao-usuário-ativo) |
| 7 | Riscos de negócio — os gargalos, e o que depende do iFood | [Os contrapesos do produto inteiro](#os-contrapesos-do-produto-inteiro) e [§9](#9-o-que-este-produto-não-sabe) |

A página das três telas, do sinal à publicação, saiu porque a demo ao vivo mostra as mesmas telas
melhor do que uma imagem delas. Quem lê sem a demo encontra a mesma coisa em [§3](#3-a-resposta).

### Slide do processo — 6 páginas

| # | Página | Onde o assunto está por inteiro |
|---|---|---|
| 1 | Capa — os três pontos, e onde cada um está | — |
| 2 | Prompts — o prompt encolheu a cada rodada | [Sobre os prompts](#sobre-os-prompts) |
| 3 | Metodologia dos evals — linha de base, comparação de rodadas, amostragem, ajuste | [Como o teste separa o nosso código do modelo](#como-o-teste-separa-o-nosso-código-do-modelo) |
| 4 | Risco de alucinação — o papel, as travas, a fila de saída, como sabemos que pega | [§4](#4-onde-a-ia-entra-e-onde-ela-não-entra) |
| 5 | APIs e a conexão — o que escolhi e por quê, e o laço que fecha | [Stack](#stack) e [A conexão com o Comer Fora é simulada, e o laço fecha](#a-conexão-com-o-comer-fora-é-simulada-e-o-laço-fecha) |
| 6 | Riscos, por camada — IA, código, negócio e dados (LGPD) | [Riscos, e o que foi feito sobre cada um](#riscos-e-o-que-foi-feito-sobre-cada-um) e [Privacidade: sete barreiras, cada uma com teste](#privacidade-sete-barreiras-cada-uma-com-teste) |

**O que não cabe em nenhum dos dois, e vive aqui.** As travas do escritor uma a uma, as sete barreiras
de privacidade com o teste de cada uma, a conta dos testes do dia e as quatro casas de exemplo. Está
em [§4](#4-onde-a-ia-entra-e-onde-ela-não-entra), [§7](#7-como-isto-foi-construído) e
[§8](#8-técnico) — e o que o produto **não** sabe está em [§9](#9-o-que-este-produto-não-sabe),
escrito por extenso, não em rodapé.

---

## 1. O problema

O desafio escolhido é  fazer o dono do restaurante entrar, divulgar no salão e ter mais
retorno com isso, Além maior controle dos números em poucos passos.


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
- O jeito mais simples de medir uma promoção é **"antes vs depois"**, e ele não separa o efeito da
  promoção do efeito do calendário: chuva, feriado e dia de pagamento mudam o salão sozinhos.
  `[INFERÊNCIA]`

### A pergunta que o diagnóstico realmente responde

A tese deste case é esta:

> **O dono não divulga porque não consegue provar que funciona — e o jeito mais simples de medir,
> antes vs depois, é exatamente o que não prova nada.** Antes e depois não separa o efeito do
> benefício de chuva, de estação, de feriado ou de dia de pagamento. Quem mede assim vê um número que
> sobe e não sabe se foi ele. Na dúvida, não investe de novo.

**Por que 80% não divulgam? Não sabemos.** Essa é a pergunta que a pesquisa não fechou, e o produto
não finge que fechou. Cada hipótese tem a funcionalidade que a testa e o número que a mede:

| Hipótese | O que o produto faz | Como mede |
|---|---|---|
| **H1 · falta material** | Prévia do display do kit oficial, com a frase pronta, dentro da ação da semana | Check-ins por dia e refeição, contra as semanas sem a ação |
| **H2 · o dono não vê retorno** | Resultado em reais na semana seguinte, medido contra um grupo de controle | Visitas a mais e valor final, com intervalo |
| **H3 · a equipe não engaja** | A ação diz quem faz e quando, não só o quê | Ações aprovadas que o dono marca como feitas |
| **H4 · o custo assusta** | O pior caso em reais aparece **antes** do botão de aprovar | Valor final mediano, que é a contrametrica do produto |
| **H5 · desconfia de divulgar o iFood na própria casa** | Toda ação sai pelo próprio Comer Fora: CRM, cupom ou o QR oficial | Abandono por passo do laço semanal |

**Para quem é:** o **dono de restaurante independente com salão, já parceiro do iFood**. Secundário: o
cliente sentado à mesa, que lê o QR e faz check-in.

---

## 2. A pesquisa

Discover e Define do Double Diamond, completos, em
[`docs/pesquisa-comer-fora-discover-define.md`](docs/pesquisa-comer-fora-discover-define.md).

**O método é a etiqueta.** Cada afirmação carrega como ela foi conhecida, e quem lê pode conferir uma
por uma:

`[FATO]` fonte pública · `[FICTÍCIO]` número de partida
do briefing · `[OBS-ANA]` observado por mim no app, com data · `[INFERÊNCIA]` deduzido · `[HIPÓTESE]`
suposto, a validar · `[LACUNA]` **não foi possível confirmar**

| O que foi pesquisado | O que trouxe |
|---|---|
| **Literatura de escolha de restaurante** 🇧🇷 | Revisão em *Food Research International* (2024) e o estudo de contexto em *CBTH* (2026): a ocasião muda o critério de escolha `[FATO 🇧🇷]` |
| **Saúde financeira do setor** 🇧🇷 | Abrasel: o que derruba a casa é o cliente que falta, não o custo do insumo `[FATO 🇧🇷]` |
| **Quais indicadores dizem que uma promoção funcionou** | Validação própria da hipótese 3B.3, em [`docs/validacao-3B3-indicadores.md`](docs/validacao-3B3-indicadores.md): visita nova e retorno se sustentam; gasto do cliente **não** `[FATO, EUA]` |
| **Cartela de selos** | Kivetz, Urminsky e Zheng (2006): aceleração perto do prêmio, progresso dado, recomeço depois da recompensa `[FATO]` |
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

---

## 3. A resposta

**Toda segunda-feira, o dono recebe três ações para a semana.** A IA rascunha, o motor calcula e
confere os números, e o dono aprova, ajusta ou recusa. Cada ação sai pelo próprio Comer Fora: CRM,
cupom ou o QR do kit oficial. Na semana seguinte, o produto mostra o que aconteceu, medido contra um
grupo de controle.

**O laço é um só: ler, propor, decidir, medir.** Toda tela existe para servir a esse laço.

```mermaid
flowchart LR
  A["Entrada pelo Portal<br/>permissão de escopo, só agregados"] --> B["Motor lê a casa<br/>cartela, horários, benefícios"]
  B --> C["Motor elege 1 a 3 frentes<br/>regra determinística"]
  C --> D["Agente escreve a frase<br/>com fichas e marcadores"]
  D --> E["Trava de números<br/>substitui e confere"]
  E --> F["Três cartões de ação<br/>o quê · quem · quanto custa · como saber"]
  F --> G["Dono aprova, ajusta<br/>ou recusa"]
  G --> H["Sai pelo Comer Fora"]
  H --> S["Comer Fora sorteia o controle<br/>1 em 5 clientes sem a ação extra"]
  S --> I["Semana seguinte<br/>valor final contra o controle"]
  I --> B
  E -.->|"barrado 2 vezes<br/>ou API fora"| J["Reserva<br/>template puro do motor"]
  J --> F
  I -.->|"menos de 30 no controle"| K["EM ANÁLISE<br/>nenhum veredito é mostrado"]
```

1. **Entrada.** Login pelo Portal do Parceiro, simulado. A tela de permissão diz, em linguagem de
   dono, o que o produto lê (só agregados), o que ele nunca lê (nome, telefone, histórico de cliente)
   e para quê. Revogar apaga os dados da casa.
2. **A semana.** Três cartões, cada um com cinco campos fixos: **o quê · quem faz e quando · quanto
   custa · como vamos saber · pronto quando.** O motor preenche os cinco. O agente escreve só a frase
   de abertura e escolhe quais fichas citar.
3. **O editor de benefício.** Tipo, valor, mínimo, teto, dias, período e validade, com a conta de
   equilíbrio recalculada a cada campo. O pior caso aparece **antes** do botão de aprovar.
4. **Cartela e horários.** Distribuição de selos, quem está perto do prêmio, mapa de check-ins por dia
   e refeição, e quais horários estão vazios.
5. **Resultados.** Valor final em reais, medido contra o grupo de controle, com o veredito **acima do
   equilíbrio, abaixo do equilíbrio ou "em análise"**.

### O catálogo é fechado: quatro frentes, eleitas pelo motor

O agente **não escolhe o assunto da semana**. Quem elege é uma regra determinística em
`lib/motor/semana.ts`, e ela nunca devolve vazio:

| Situação na casa | Frente | Ação típica |
|---|---|---|
| Clientes a um selo do prêmio, ou selo vencendo em 7 dias | `cartela` | Mensagem pelo CRM a quem está perto |
| A cartela está sem selo de boas-vindas e a casa não decidiu a troca | `cartela` | Propor a cartela nova, com a regra de quem já tem selo |
| Há dia e refeição vazios no mapa | `horario_vazio` | Cupom só nos dias e no período vazios |
| A casa não usa o display do kit | `salao` | Prévia do display com o QR oficial |
| Um benefício está abaixo do equilíbrio há 2 semanas | `retorno` | Comparar lado a lado com a alternativa |
| Nada casou, ou falta dado | — | **"Não mexer esta semana, ainda não sei"** |

Três invariantes testados: **nunca vazia** em 200 casas sintéticas; **ordem estável** para a mesma
casa; e **a autonomia é do motor** — a tabela `AUTONOMIA_POR_FRENTE` é constante, e toda ação com
benefício proposto é `dono_decide`. O LLM não alcança esse campo.

E *"não mexa esta semana"* é uma resposta de verdade, não um erro de vazio.

### O que já existe no Comer Fora, e o que é novo aqui

| Já existe | Novo aqui |
|---|---|
| Benefício de 1ª visita, cartela de selos, cupom por dia e período | **Três ações por semana, eleitas por regra**, com custo simulado antes de aprovar |
| Check-in do cliente ao chegar | **Check-in virando unidade de medida**, com a unidade — comanda ou pessoa — declarada em cada número |
| Comparar antes e depois | **Grupo de controle por cliente**, sorteado pelo Comer Fora |
| — | **Agente de salão que não consegue escrever um dígito**, com fichas de evidência que declaram o próprio limite |
| — | **Valor final em reais na semana seguinte**, ou "em análise" |

---

## 4. Onde a IA entra, e onde ela não entra

Esta é a separação mais importante do projeto, e ela é estrutural — não é promessa de prompt.

| Peça | Quem faz |
|---|---|
| Toda conta: equilíbrio, visitas a mais, intervalo, valor final, custo | **Motor determinístico.** Sem I/O, sem relógio, sem `Math.random` |
| Eleger as frentes da semana | **Motor**, por regra (§3) |
| A frase de abertura de cada cartão e o diagnóstico da semana | **LLM**, e passam pela trava e pelo revisor |
| Os cinco campos do cartão | **Motor e template** |
| O campo de autonomia | **Motor e regra de código.** O LLM só pode pedir o dono, nunca dispensá-lo |

### Quando a IA chama o dono

A regra mora em [`lib/agente/humano.ts`](lib/agente/humano.ts) e só sobe o cartão para o dono, nunca
desce. Três coisas sobem: **custa dinheiro** (o cartão traz conta de benefício), **evidência fraca**
(fala de ganho com número que não foi medido, ou com medida que ainda atravessa o zero) e **ainda não
sei** (o dado da semana não passou no contrato, ou o sorteio ainda não tem 30 elegíveis no controle).
O modelo recebe o nível de confiança de cada número e pode marcar `pedir_dono`; qualquer outro valor é
ignorado, e a trava reprova cartão que tente afrouxar a autonomia da frente.

### A trava de números

> **O modelo não escreve dígito.** Ele escreve `{{marcador}}`, e o motor substitui pelo número que ele
> mesmo produziu. Qualquer dígito solto no texto barra a resposta inteira.

A trava está em [`lib/agente/schema.ts`](lib/agente/schema.ts), em seis passos que o teste fixa na
ordem: tira os marcadores; tira as constantes permitidas ("2 por 1", "1:1", "leve 2, pague 1") e os
ids de ficha; roda uma expressão regular de número em pt-BR no que sobrou — moeda, milhar, decimal,
escala e percentual — e barra com `numero_cru`; confere que todo marcador existe no dicionário do
motor, senão `marcador_desconhecido`; substitui pelo `formatado`; e no fim **lê o número escrito de
volta e compara com o valor do motor**, com tolerância de meia casa, barrando com `valor_divergente`.

Validar o **esquema** da resposta é comum — valida a forma. Isto valida o **conteúdo numérico contra a
fonte**, que é outra coisa.

**O limite está declarado e é um teste verde:** número por extenso ("doze clientes") passa pela
expressão regular. A defesa contra ele é o esquema exigir marcador, não a trava.

### As fichas de evidência, e não busca vetorial

A base tem **15 fichas**, em [`lib/agente/fichas.ts`](lib/agente/fichas.ts). Com esse tamanho, uma
regra escolhe melhor que similaridade de vetor — e, diferente dela, consegue **provar** por que
escolheu. Cada ficha carrega `afirmacao`, `numero` (como o estudo diz, sem extrapolar), `fonte`,
**`limite`** (o que ela *não* permite afirmar) e `revisarEm`.

Cada ficha também declara **de onde ela vem e o que a substitui**:

| Caminho | Quantas | O que significa |
|---|---|---|
| `ja_medimos` | 2 | O nosso motor já produz esse número para esta casa. A ficha é só o ponto de partida enquanto não há semanas |
| `com_mais_dado` | 5 | Vira medida assim que a casa acumular histórico |
| `nunca_e_dado` | 8 | Regra de plataforma, conduta de produto ou premissa do briefing. Nenhum volume de dado transforma isso em medida |

Essa contagem é um teste, não uma estimativa. Ela responde a pergunta "por que não trocar tudo por
banco?": **8 das 15 fichas nunca viram dado**, e as outras 7 são o degrau frio da escada de evidência,
superado pela medição assim que ela existe.

**Validade.** Cada tipo de ficha tem prazo próprio — estudo, regra, critério e premissa envelhecem em
ritmos diferentes. O prazo não quebra a suíte por calendário (uma suíte que fica vermelha sozinha
treina o time a ignorar vermelho). Ele vira **comportamento**: `fichasPara(frente, hoje)` não entrega
ficha vencida ao prompt. E há um conferidor fora do `npm test`:

```bash
npx tsx scripts/conferir-validade.ts        # avisa 60 dias antes; sai com erro se já venceu
```

**O validador** `validarCitacoes` recusa id que não foi enviado, e recusa resposta que afirma algo de
uma frente sem citar nenhuma ficha daquela frente.

### O revisor de saída

Depois da trava, a frase passa por um segundo leitor, em
[`lib/agente/revisor.ts`](lib/agente/revisor.ts), que procura cinco coisas:

| Motivo | O que ele pega |
|---|---|
| `promessa` | "garante", "sempre", "com certeza", "100%" — linguagem que promete resultado |
| `magnitude_sem_medida` | "dobra", "dispara", "muito mais" numa frase **sem nenhum número do motor** |
| `premissa_como_fato` | "a maioria dos restaurantes…" apoiado numa ficha que é premissa do briefing |
| `sem_lastro` | A frase só cita fichas de conduta ou premissa, nenhuma que sustente a frente |
| `ganho_sem_medida` | "trouxe", "aumentou", "rendeu" ao lado de número que não é **medido** contra o grupo que não recebeu |

O revisor também declara o que **não** faz, e isso é teste verde: ele não entende sentido, então
extrapolação educada passa; e ele não confere número, porque isso é da trava.

### O juiz do texto

A trava e o revisor dizem se o texto é **seguro**. Não dizem se ele é **bom**: um texto pode passar
em tudo e ainda falar "0,357 dos resgates" para o dono. Por isso há um terceiro leitor, em
[`lib/agente/juiz.ts`](lib/agente/juiz.ts): um segundo modelo, mais forte que o escritor, que lê o
texto como o dono lê, com os números do motor ao lado, e dá nota de 0 a 10 em cinco critérios:

| Critério | A pergunta |
|---|---|
| `clareza` | O dono entende na primeira leitura, sem fração nem decimal para decifrar? |
| `acao_concreta` | Cada cartão diz quem faz, onde e quando, nesta semana? |
| `numeros_honestos` | O número está explicado em palavras e respeita a confiança (medido, estimado, contado)? |
| `tom_do_dono` | Fala com "você", como quem trabalha junto, sem tom de relatório ou de vendedor? |
| `sem_promessa_nem_jargao` | Nenhuma promessa e nenhum termo interno? |

**Quem aprova é o código, não o juiz:** média 9 ou mais e nenhum critério abaixo de 8. Reprovado, o
escritor recebe as correções do juiz e tenta de novo, até três vezes; fica o texto de maior nota entre
os que passaram na trava. O juiz **nunca** libera texto que a trava ou o revisor barraram, e se ele cair,
o texto aprovado pelas travas fica, com o achado registrado. O juiz entra só no pré-cálculo
(`--juiz`, com o modelo em `MODELO_JUIZ`), nunca na tela ao vivo.

A régua é a mesma no script de avaliação, [`scripts/avaliar-textos.ts`](scripts/avaliar-textos.ts),
que compara escritores sem gravar nada. O resultado, com os limites dele, está em
[`docs/avaliacao-do-texto.md`](docs/avaliacao-do-texto.md). **Nota de juiz mostra que o texto ficou
melhor; não mostra que ele ajuda o dono.** Isso só o piloto mede.

**A régua ainda não foi batida nas casas de exemplo, e o README não esconde isso.** Esgotadas as
tentativas, o agente publica o candidato de maior nota entre os que passaram nas quatro travas, e não
só o que bateu a régua do juiz ([`lib/agente/agente.ts`](lib/agente/agente.ts), linha 444). Hoje o
bistrô está com média 8,2 e pior critério 6, o café com 7,2 e pior critério 5 — abaixo da média 9 e do
piso 8. A cantina e a pizzaria ficaram com o texto reserva. A régua decide a reprovação e a nova
tentativa; ela não é condição para publicar. As notas também ainda não foram refeitas com o Gemini.

### Observabilidade do agente

Cada chamada ao modelo fica registrada na tabela `ai_runs`, em
[`lib/db/ai-runs.ts`](lib/db/ai-runs.ts). Uma linha por execução:

| Coluna | O que guarda |
|---|---|
| `agente` | Quem foi chamado: `escritor` ou `juiz` |
| `modelo` | O modelo usado, lido da variável de ambiente. Vazio quando a semana saiu sem modelo |
| `versao_prompt` | A versão do prompt, a mesma de `VERSAO_PROMPT` |
| `latencia_ms` | O tempo da execução inteira, com as tentativas |
| `status` | `sucesso` (ficou o texto do modelo), `fallback` (ficou o reserva) ou `erro` (o modelo falhou ou não respondeu) |
| `origem` | `pre_calculo`, `avaliacao` ou `cadastro` (a casa nova criada no link) |
| `chamadas`, `nota_media`, `detalhe` | Quantas tentativas, a nota do juiz e o motivo curto da falha |
| `hash_entrada` | O mesmo hash gravado no cartão: liga a execução à semana que ela escreveu |
| `tokens_entrada`, `tokens_saida` | Os tokens que a API contou, somados nas tentativas. Vazio quando não houve chamada |

**A tabela não guarda texto nem número do restaurante**, só o que diz como o agente se comportou. Um
teste confere a lista exata de colunas, para que ninguém acrescente o texto ali por descuido. O
`avaliar-textos.ts` imprime ao final o resumo por agente, modelo, versão e status, com a latência média
e a nota média.

**Regra de latência:** cada chamada tem 90 segundos (`TEMPO_LIMITE_DA_CHAMADA_MS`). Passou disso,
vira erro e o texto cai no reserva. Com três tentativas e o juiz, uma casa nunca passa de nove
minutos, e um teste confere isso.

### A avaliação da IA contra o modelo de verdade

O `npm test` usa cliente falso e nunca chama a API. A avaliação com o modelo real é
[`scripts/eval-ia.ts`](scripts/eval-ia.ts): roda o agente várias vezes em cada casa de exemplo, sem
gravar texto na semana, e mede:

- quantas vezes o texto do modelo passa nas travas e fica, e quantas cai no reserva;
- em que etapa reprova: formato, trava de números, fichas, revisor, juiz ou erro da API;
- a latência do escritor (p50 e p95) e se cabe na regra de latência;
- os tokens por execução;
- com o juiz, a nota e o ruído dela, que é o mesmo texto julgado mais duas vezes.

Cada execução vai para o `ai_runs` com o hash da entrada. A conta do relatório tem teste próprio,
com cliente falso. O resultado está em [`docs/avaliacao-do-texto.md`](docs/avaliacao-do-texto.md).

### O reserva, e o modelo

Duas tentativas, três com o juiz. Barrado em todas, ou com erro de API, o texto cai no **reserva** —
template puro do motor, que passa pela mesma trava. **A tela nunca fica vazia.**

O modelo nunca aparece literal no código: é a variável `MODELO_AGENTE`, e há um teste que varre o
repositório procurando nome de modelo escrito à mão. A casa nova usa o modelo barato ao vivo; as três
casas de exemplo são pré-calculadas uma vez e servidas do banco a custo zero.

**A IA não lê imagem em lugar nenhum.** O briefing avisa que uma conversa com IA, sozinha, não é
produto — o aviso é contra o chat solto, não a favor de visão computacional.

---

## 5. A medição é o produto

### O grupo de controle é por cliente, e fica dentro do Comer Fora

**1 em cada 5 clientes elegíveis não recebe a ação extra** da semana — o cupom, a mensagem do CRM. O
benefício base da casa continua ligado para todos. Quem sorteia é o Comer Fora, então **o dono nunca
vê quem ficou de fora**: não há como ele tratar o grupo de controle de outro jeito.

No MVP o sorteio é simulado no gerador sintético. Pedir isso ao iFood é o pedido de integração mais
importante da apresentação, e está na lista de riscos da spec.

```
visitas a mais = (taxa dos tratados − taxa do controle) × elegíveis tratados
f              = visitas a mais ÷ resgates, limitado a [0, 1]
valor final    = visitas a mais × margem − resgates × custo
```

O intervalo de 90% usa a aproximação normal da diferença de duas proporções: fórmula fechada, sem
sorteio interno, e portanto **determinística** — a mesma entrada dá sempre o mesmo intervalo.

### Quatro decisões de método que valem a pena olhar

1. **O veredito é conservador por construção.** "Acima do equilíbrio" só quando o limite **baixo** do
   intervalo passa do equilíbrio; "abaixo" só quando o limite **alto** fica embaixo dele. Todo o resto
   é **"em análise"**.
2. **O estimador é calibrado, e a calibragem é um teste.** A avaliação E1 roda mil casas sintéticas
   com o `f` verdadeiro plantado e confere que o intervalo de 90% o cobre entre 87% e 93% das vezes.
   Ela roda dentro do `npm test`, sem API. Um produto que mede precisa provar que o próprio medidor
   não mente.
3. **Dado curto não vira número.** Menos de 30 elegíveis no controle e o motor devolve `f = null`, a
   tela diz "em análise", e o próprio motor informa quantas semanas já acumulou.
4. **A unidade é declarada, sempre.** Comanda e pessoa não são a mesma coisa. Uma casa com três
   pessoas por comanda infla o resultado em três vezes se uma for lida como a outra. Toda contagem
   declara sua unidade, o motor trabalha em pessoa, e **mostra o fator ao lado do número que gerou**.

### A escada de evidência, que aparece na tela

Todo número de resultado carrega o degrau em que está, e o degrau é do motor:

| Degrau | De onde vem |
|---|---|
| **Medido** | Do grupo de controle, nesta casa |
| **Estimado** | Da conta do benefício, com o cenário que o dono informou |
| **Ponto de partida** | De uma ficha externa, com fonte e limite ao lado |

### O "antes" é construído, não exigido

O produto não pede histórico para começar, porque pedir histórico a quem não tem sistema de caixa é
pedir o que não existe. A linha de base sai das próprias semanas coletadas. O grupo de controle não
precisa de "antes" nenhum, porque a comparação acontece **dentro da mesma semana**.

### O módulo opcional de sorteio de turnos

O desenho anterior do produto media o salão sorteando **turnos** em pares, com intervalo por
permutação e efeito mínimo detectável. Ele foi construído e testado
(`lib/motor/pareado.ts`, `lib/motor/emd.ts`), e **continua no repositório** atrás de um link, porque
responde a outra pergunta: se o display na mesa funciona. Ele saiu do caminho principal quando o
grupo de controle por cliente passou a dar uma resposta melhor com menos exigência do dono.

---

## 6. Visão de negócio

O case pede um número que mostre que funcionou, para o iFood e para quem usa. Um número só não
basta: a retenção do plano chega tarde demais para guiar o produto, e um número de uso diz que o
software foi aberto, não que o restaurante ganhou. Por isso a medida tem três camadas, cada uma com
o seu ritmo, e **cada KPI tem um contrapeso** que impede de ganhar do jeito errado.

### A cadeia que o produto precisa mover

```
adesão ao Comer Fora → divulgação no salão → check-in → cliente volta → resultado medido → casa fica no plano
        ▲                                                                                        │
        └──────────────── casas que ficam e mostram resultado trazem as próximas ────────────────┘
```

As premissas do briefing (§1) dizem onde está a alavanca: a maioria dos parceiros ainda é só
delivery, poucos divulgam no salão, e a meta é dobrar os usuários ativos do Comer Fora. Todas
fictícias; o desenho abaixo vale com qualquer número no lugar delas.

### A métrica norte, olhada toda semana

**Visitas a mais por semana, medidas contra o grupo de controle**, somadas em todas as casas e
contadas pelo limite **baixo** do intervalo de 90% **da soma**. Não é a soma dos limites baixos de
cada casa: essa soma lê prejuízo com o produto funcionando (dez casas com +20 visitas cada dão −94
somando os limites, e +107 pelo limite da soma). A conta está em
[`docs/metricas-de-sucesso.md`](docs/metricas-de-sucesso.md), §4.1.

- É boa para os três lados ao mesmo tempo: para o dono é cliente a mais; para o iFood é gente usando
  o Comer Fora; para o cliente é benefício quando a casa tem lugar.
- É causal: o desconto dado a quem viria de qualquer jeito não conta.
- Anda toda semana, então o produto corrige o rumo em dias, e não em meses.
- A literatura de promoções aponta visita nova e retorno como o que separa promoção lucrativa de
  promoção que dá prejuízo; gasto do cliente, não. `[FATO, EUA]`, em
  [`docs/validacao-3B3-indicadores.md`](docs/validacao-3B3-indicadores.md)

**Contrapeso da norte: valor final por casa, em reais** — visitas a mais × margem − resgates × custo.
Se as visitas sobem e o valor final cai, o produto está comprando cliente com a margem do dono.

### Os KPIs do parceiro ao usuário ativo

| Etapa | KPI | Ritmo | Contrapeso | Mede no MVP? |
|---|---|---|---|---|
| **Adesão** | Parceiros só delivery que ativam o Comer Fora | Trimestral | Saída em até 90 dias de quem entrou: adesão empurrada sai rápido | Não, é dado do iFood |
| **Ativação** | Casas novas com a 1ª ação decidida em até 2 semanas | Semanal | Tempo até a 1ª decisão: entrada que pede trabalho não ativa | Sim |
| **Divulgação no salão** | Casas com check-in de origem salão (QR da mesa ou totem) em 3 de cada 4 semanas | Semanal | Check-ins no pico não podem cair: o salão cheio não é o alvo | Não: hoje é só o que o dono declara; o check-in ainda não traz a origem |
| **Uso do laço** | Casas que decidem pelo menos uma ação em 3 de cada 4 semanas, recusar incluído | Semanal | Taxa de recusa: se o dono recusa quase tudo, as ações são ruins | Sim |
| **Check-ins** | Check-ins por semana, e a parte deles em horário vazio | Semanal | Custo por visita a mais abaixo do equilíbrio | Sim |
| **Retorno** | Segunda visita em 30 dias, tratado contra controle | Semanal, com atraso de 30 dias | Descadastro das mensagens do CRM: fadiga apaga o canal | Sim, simulado |
| **Clientes novos** | Clientes novos a mais: 1ª visita de quem viu a oferta extra na vitrine, contra quem não viu | Semanal | Repetição em 60 dias: cliente de um cupom só não é cliente | Não: o sorteio na vitrine é pedido ao iFood |
| **1ª mensalidade** | Casas que pagam o 4º mês, quando acaba a isenção | Mensal, por coorte | Valor final mediano das casas que pagam | Não, é dado do iFood |
| **Permanência no plano** | Curva de retenção mensal por coorte, do 1º ao 6º mês | Mensal | Valor final mediano das casas que ficam | Não, precisa de meses |
| **Usuário ativo** | Usuários do Comer Fora a mais: 1ª visita, tratados contra controle | Mensal | Repetição desses clientes: usuário de um cupom só não é ativo | Não, é dado do iFood |

**A permanência continua sendo o resultado que paga a conta**, mas virou a última linha, e não a
métrica do produto: ela chega meses depois, mistura preço, estação e concorrência, e não diz o que
mudar na semana. Para atribuir a permanência ao produto, o jeito honesto é o mesmo do resto: liberar
o Casa Cheia para uma parte das casas novas por sorteio e comparar as coortes. `[HIPÓTESE]`

**A métrica do case, e a prova do negócio.** O case parte de "só 20% divulgam no salão"
`[FICTÍCIO]`. A norte mede se a casa ganhou cliente; a parte das casas com divulgação no salão
**verificada** é o número que o iFood acompanha. A tese de que uma move a outra se testa com o mesmo
sorteio: casas que recebem o Casa Cheia agora contra casas que recebem oito semanas depois, e quantas
passam a divulgar. Como o iFood ganha na mensalidade, o resultado principal desse sorteio é a casa
que **paga a 1ª mensalidade**, no 4º mês. E, como o CRM da casa só alcança quem já é cliente, o
cliente novo se mede com um sorteio **na vitrine**, entre quem vê a casa no app. O desenho, o tamanho
de amostra, os contrapesos e a base legal de cada dado estão em
[`docs/metricas-de-sucesso.md`](docs/metricas-de-sucesso.md).

### Os contrapesos do produto inteiro

- **Nenhuma casa com valor final negativo medido por duas semanas seguidas** sem a ação parar. Já é
  regra do motor.
- **O grupo de controle custa:** 1 em 5 clientes fica sem a ação extra. Ele não cresce além disso.
- **"Em análise" é saúde, não defeito**, mas tem teto: se a maioria das leituras fica nele por
  muitas semanas, a medida não está servindo ao dono.
- **Zero número escrito pela IA** e **zero dado pessoal** fora do agregado. São travas de código,
  e um caso que passe é incidente.

**Cada contrapeso tem contenção:** o limite, o que o produto faz sozinho quando ele é passado e quem
decide depois. A tabela completa, com o deslocamento de clientes entre parceiros e o custo por
check-in quando o iFood paga o benefício, está em
[`docs/metricas-de-sucesso.md`](docs/metricas-de-sucesso.md), §6.3.

**O que explicitamente não é métrica:** recomendações geradas, cartões abertos, mensagens trocadas. São
uso de software, e nenhuma delas diz se o restaurante ganhou dinheiro.

### Por que isto escala

- **Não depende de integração com o caixa.** A entrada são agregados que o Comer Fora já tem. Casa sem
  PDV entra na primeira semana.
- **O custo marginal por restaurante é de centavos.** O motor é determinístico e local; o LLM escreve
  três frases por semana, e as casas de exemplo são pré-calculadas.
- **A decisão continua do dono.** O produto nunca envia nada: ele mostra o que **sairia** pelo Comer
  Fora e grava a decisão.
- **O dado agregado volta para o iFood** como leitura de quais frentes funcionam por categoria e por
  região, sem dado pessoal em nenhum momento.

---

## 7. Como isto foi construído

O briefing pede um slide de processo com **prompts, APIs e riscos**. O caminho inteiro está versionado
aqui: a pesquisa, as decisões descartadas, o escopo congelado e a spec.

### O caminho, em ordem

| Etapa | Produto | Onde |
|---|---|---|
| O caminho inteiro | Discover, Define, Develop e Deliver, com o que foi descartado | [`docs/double-diamond.md`](docs/double-diamond.md) |
| Discover e Define | Pesquisa com fontes públicas, etiquetadas uma a uma | [`docs/pesquisa-comer-fora-discover-define.md`](docs/pesquisa-comer-fora-discover-define.md) |
| Validação de uma hipótese | A 3B.3, sobre quais indicadores servem | [`docs/validacao-3B3-indicadores.md`](docs/validacao-3B3-indicadores.md) |
| A primeira proposta | O copiloto de salão com sorteio de turnos, os cortes e por que foi substituído | [`docs/proposta-anterior/`](docs/proposta-anterior/README.md) |
| A decisão de produto | A semana do Comer Fora, e por que ela ganhou do desenho anterior | [`docs/decisao-final.md`](docs/decisao-final.md) |
| Spec de implementação | Blocos, schema, assinaturas, invariantes | [`docs/spec-implementacao-casa-cheia.md`](docs/spec-implementacao-casa-cheia.md) |
| Como medir o sucesso | A norte, a métrica do case, a prova do negócio, contrapesos e LGPD | [`docs/metricas-de-sucesso.md`](docs/metricas-de-sucesso.md) |
| O texto da semana | A régua do juiz e o que a nota não prova | [`docs/avaliacao-do-texto.md`](docs/avaliacao-do-texto.md) |

**A spec foi reescrita no meio do caminho**, quando o sorteio de turnos deixou de ser o motor do
produto. A versão antiga está no histórico do git, e o que sobreviveu dela está no Apêndice A da spec,
com o número antigo, para quem procurar por ele.

### Sobre os prompts

O prompt do agente **encolheu** a cada rodada. Começou explicando como calcular, e terminou proibido de
calcular: hoje ele recebe a saída do motor já pronta, escolhe fichas e escreve três frases. Cada corte
veio de uma falha observada numa avaliação, não de intuição.

O prompt é **testado como código**: a avaliação E6 é uma asserção estrutural sobre o texto do prompt, e
roda sem chamar a API. Se alguém reintroduzir uma instrução de cálculo, ou um campo que não venha do
motor nem das fichas, o teste fica vermelho.

### Como o teste separa o nosso código do modelo

Três camadas, e a fronteira entre elas é deliberada:

- **Motor puro** — função pura, sem rede, sem banco, sem relógio.
- **Banco com PGlite** — Postgres de verdade, em memória, rodando as migrations reais.
- **Agente com cliente falso** — um duplo que grava cada payload, conta chamadas e devolve respostas de
  fábrica: resposta feliz, resposta com número cru, com marcador inexistente, fora do catálogo, e uma
  que falha.

> **O falso prova o nosso código; a avaliação prova o modelo. Confundir os dois é como testar o freio
> com o carro desligado e dizer que o carro freia.**

`npm test` **não toca a rede nem a chave**, por construção: `tests/setup/sem-rede.ts` troca
`globalThis.fetch` por uma função que lança. As avaliações que precisam do modelo real rodam
separadas, e a rodada que vale para a apresentação é contra a URL pública.

### Riscos, e o que foi feito sobre cada um

| Risco | Mitigação, no código |
|---|---|
| **O modelo inventa número** | A trava de números: o modelo escreve marcador, o motor substitui e confere o texto final |
| **O modelo promete resultado** | O revisor de saída, com quatro motivos de reprovação |
| **Texto seguro, mas ruim para o dono** | O juiz do texto com rubrica de cinco critérios, aprovação calculada no código e correção devolvida ao escritor |
| **A evidência externa envelhece** | Prazo por tipo de ficha, ficha vencida não chega ao prompt, e um conferidor fora da suíte |
| **Recomendação que destrói margem** | Catálogo fechado de frentes, teto de resgates obrigatório, pior caso em reais antes de aprovar, segunda confirmação acima do limite |
| **Afirmar efeito que não existe** | Veredito conservador, "em análise" com dado curto, e a calibragem testada na E1 |
| **Repetir uma ação que não deu certo** | Dois vereditos "abaixo do equilíbrio" seguidos tiram a ação da eleição, e a semana pergunta ao dono |
| **Estouro de custo da API** | Teto de gasto no workspace, pré-cálculo das casas de exemplo, modelo barato em produção |
| **Chave vazando para o navegador** | A chave só existe no servidor; nada leva o prefixo `NEXT_PUBLIC_` |
| **LGPD** | Nenhum dado pessoal entra no banco; sete barreiras com um teste cada |
| **O link cair depois da entrega** | Tag de congelamento apontando para o último deploy bom |

### Privacidade: sete barreiras, cada uma com teste

Nenhuma imagem entra; o schema de entrada só aceita número, data e enum (`.strict()` recusa `nome` e
`cpf`); o texto livre do dono passa por um filtro de padrões que recusa CPF e telefone mas deixa passar
"R$ 1.234,56"; nada grava sem o clique do dono; o banco só guarda agregado, conferido por varredura de
nomes de coluna; contagem abaixo de 5 aparece como **"menos de 5"**; e todo campo do prompt vem do
motor ou das fichas — o cliente falso grava o payload e o teste falha com qualquer campo de outra
origem. O limite de uso guarda **hash com sal, nunca o IP**.

### Os dados: o tratamento da semana

Todo dado faz o mesmo caminho, com nome e endereço em
[`lib/dados/tratamento.ts`](lib/dados/tratamento.ts). O teste confere que cada arquivo existe.

| Etapa | O que faz | Onde |
|---|---|---|
| 1. Extrair | Lê só agregados: contagem por dia e turno, cartelas por faixa de selos, grupos do sorteio | `lib/db/leitura.ts` |
| 2. Validar | Contrato em Zod: inteiro, não negativo, faixa dentro da cartela, margem entre 0 e 1. Dado fora do contrato vira "em análise", não cartão | `lib/dados/contrato.ts` |
| 3. Calcular | O motor faz a conta e dá nome a cada número | `lib/motor/` |
| 4. Anonimizar | Contagem de clientes de 1 a 4 sai como **"menos de 5"**, sem o valor exato, na tela e no prompt | `lib/dados/protecao.ts` |
| 5. Declarar confiança | Cada número leva o nível: medido, contado, estimado ou premissa | `lib/dados/confianca.ts` |
| 6. Decidir quem decide | Dinheiro, evidência fraca ou "em análise" mandam o cartão para o dono | `lib/agente/humano.ts` |
| 7. Escrever | O modelo escreve com marcadores; sem modelo, entra o texto reserva | `lib/agente/prompt.ts` |
| 8. Travar | Esquema, trava de número, fichas e revisor | `lib/agente/` |
| 9. Gravar | Cartão com versão do motor, versão do prompt e hash da entrada | `lib/agente/gravar.ts` |

### Seus dados

O que o Casa Cheia guarda de cada restaurante, e o que acontece com cada coisa.

| Dado | Origem | Tratamento | Onde fica | Quem vê | Até quando | Como apagar |
|---|---|---|---|---|---|---|
| Check-ins por dia e turno | QR do Comer Fora | Só contagem, sem cliente | `contagem_diaria`, `checkin_turno` | O dono da casa | Enquanto a permissão estiver ativa | Revogar a permissão apaga em cascata |
| Cartelas por faixa de selos | Cartela do Comer Fora | Contagem por faixa; faixa abaixo de 5 sai como "menos de 5" | `selos_distribuicao` | O dono da casa | Enquanto a permissão estiver ativa | Revogar a permissão |
| Grupos do sorteio | Sorteio feito no Comer Fora | Só totais por grupo e semana | `resultado_controle` | O dono da casa | Enquanto a permissão estiver ativa | Revogar a permissão |
| Ticket e margem | O dono informa | Validados pelo contrato; nunca vão ao modelo | `restaurante` | O dono da casa | Enquanto a conta existir | A revogação não apaga a linha da casa; no protótipo não há botão para isso |
| Decisão sobre cada ação | O clique do dono | Gravada só com o clique | `acao` | O dono da casa | Enquanto a casa usar | Revogar a permissão |
| Texto livre do dono | Campo de ajuste | Filtro recusa CPF, CNPJ, e-mail e telefone; o texto não é guardado | Lugar nenhum | Ninguém | Não fica | Não há o que apagar |
| Uso do link público | Cada chamada | Hash do IP com sal, nunca o IP; uma linha por dia | `uso_api` | Só a operação | Sem limpeza automática no protótipo | Apagar as linhas antigas à mão |

**Base legal:** a definir com o jurídico. No protótipo, o aceite é a tela de permissão, e revogar
apaga em cascata o que a casa deu.

---

## 8. Técnico

### Stack

**Next.js 16 (App Router) + TypeScript** na Vercel · **Neon Postgres + Drizzle** (14 tabelas) ·
**Zod** nos contratos · **Tailwind 4** · **Vitest + PGlite** nos testes · **`tsx`** nos scripts.

### Como rodar

```bash
npm install
npm run dev            # servidor local
npm test               # 955 testes. Não toca a rede nem a chave
npm run test:watch     # o laço vermelho-verde
npm run build          # build de produção, com TypeScript
npm run lint
npm run db:generate    # migrations do Drizzle
npm run db:migrate
npm run db:seed        # popula o banco com as casas de exemplo
```

Scripts fora da suíte, com `npx tsx`:

```bash
npx tsx scripts/gerar-casas.ts        # as quatro casas de exemplo, com semente fixa
npx tsx scripts/conferir-validade.ts  # confere o prazo das fichas de evidência
npx tsx --env-file=.env.local scripts/pre-calcular.ts --modelo --juiz --escrever  # texto da semana, com o juiz
npx tsx --env-file=.env.local scripts/avaliar-textos.ts --escritores <modelo> --juiz <modelo>  # nota do texto, sem gravar
npx tsx --env-file=.env.local scripts/eval-ia.ts --juiz --saida avaliacao.md                # avaliação da IA com o modelo real, uma vez por casa
```

Quatro variáveis de ambiente: `DATABASE_URL`, `MODELO_AGENTE`, a chave do provedor e
`SAL_LIMITE_USO`, que embaralha o endereço de quem escreve pelo link. Sem o sal, toda escrita pública
fica fechada: é o desenho do guarda em `lib/privacidade/guarda-escrita.ts`. A conferência das quatro
roda na partida do servidor, em [`instrumentation.ts`](instrumentation.ts): faltando qualquer uma, o
servidor não atende, com a variável nomeada no erro. É melhor que servir um link navegável com todo
botão mudo. E dá para conferir de fora, sem entrar em painel nenhum:

```bash
curl -s https://casa-cheia-ebon.vercel.app/api/saude
```

A rota [`app/api/saude/route.ts`](app/api/saude/route.ts) responde 200 quando as quatro variáveis
existem e o banco responde, e 503 quando falta alguma, dizendo **qual**. Ela diz se cada variável
existe, nunca o valor de nenhuma; não escreve nada e não chama o modelo, então não custa chamada de
API. Traz também a versão do prompt e a do motor, que é o que torna um texto da semana rastreável. Uma
opcional,
`MODELO_JUIZ`, para o juiz do texto no pré-cálculo. O provedor sai do nome do modelo: um modelo
`gemini-…` usa o Gemini com `GEMINI_API_KEY`; os outros usam a Anthropic com `ANTHROPIC_API_KEY`
(`clienteDoModelo`, em `lib/agente/cliente.ts`). Os dois clientes têm o mesmo contrato, o mesmo tempo
limite e passam pelas mesmas travas. O arquivo `.env*`
está no `.gitignore` desde o primeiro commit, e a chave nunca leva o prefixo `NEXT_PUBLIC_`.

### Estado da construção

Dez blocos, **19 horas** de orçamento. O que está verde hoje:

| Bloco | Estado |
|---|---|
| **0 · Esqueleto** | ✅ Next, Tailwind, Vitest sem rede, Drizzle, PGlite |
| **N1 · Motor da semana** | ✅ `beneficio`, `cartela`, `horarios`, com os números da spec escritos à mão no teste |
| **N2 · Controle e semana** | ✅ `estimarF`, `veredito`, `valorFinal`, `elegerFrentes` com os invariantes |
| **N3 · Casas de exemplo** | ✅ Gerador com semente fixa; o E1 de calibragem dentro do `npm test` |
| **N4 · Banco** | ✅ 14 tabelas, migrations, seed, revogação, invariantes rodando no PGlite; `ai_runs` registra cada chamada ao modelo |
| **N5 · Fichas** | ✅ 15 fichas com fonte, limite, procedência e prazo; seleção por regra; validador de citação |
| **N6 · Agente** | ✅ Esquema, trava de números, revisor, juiz do texto com rubrica, até três tentativas com todos os achados, texto reserva, cliente injetado, pré-cálculo e proveniência (versão do cálculo e hash da entrada) |
| **N7 · Telas** | ✅ As telas leem a Neon; "Entender esta ação" em cada cartão; aprovar, ajustar e recusar gravam no banco, com "recomeçar demonstração"; a avaliação da semana é gravada |
| **N8 · Travas e telas estáticas** | ✅ Travas no código e no banco feitas; a tela do kit existe |
| **N9 · Proteger o link** | ✅ As casas de exemplo são pré-calculadas. A casa nova chama o modelo uma vez, atrás do limite de escritas do link (3 casas por visitante, 50 no dia), com tempo limite de 20 segundos e o reserva se falhar |
| **N10 · Evals contra a URL e a tag** | ○ Depois do deploy |

**O que falta:** as avaliações contra a URL publicada, o texto escrito pelo modelo em duas das
quatro casas de exemplo (cantina e pizzaria estão no texto reserva, que passa pelas mesmas travas) e a
tag de congelamento.

### A conexão com o Comer Fora é simulada, e o laço fecha

O botão que o dono aperta não morre no banco. A decisão aprovada sai por uma API de conexão — três
rotas em `app/api/comer-fora/` — que faz o papel do Comer Fora com contrato de verdade, para o laço
do produto fechar de ponta a ponta.

**Ela não fala com nenhum sistema do iFood, e não existe uma API real a pedir.** Nenhuma rota faz
chamada de saída. O contrato inteiro, com o que é simulado e o que seria real de cada lado, está em
[`docs/spec-api-conexao-comer-fora.md`](docs/spec-api-conexao-comer-fora.md).

| Rota | O que faz |
|---|---|
| `POST /api/comer-fora/acoes` | Publica a ação aprovada. O id sai de HMAC do próprio pedido, então repetir a chamada devolve a mesma ação em vez de criar outra |
| `GET /api/comer-fora/acoes/<id>` | O estado da ação, derivado do relógio |
| `POST /api/comer-fora/eventos` | O caminho de volta, assinado, e sempre agregado por dia e turno — não existe campo para pessoa em schema nenhum desta API |

Quando a publicação acontece, o dono lê uma linha na tela: publicada, já valendo de antes, ou
recusada com o motivo. Quando não houve publicação nenhuma, a tela fica calada — silêncio, não erro,
e a decisão fica gravada do mesmo jeito.

**O que ela não resolve, e está medido:**

- **A maior parte dos cartões não publica.** O cartão da semana é gravado sem parâmetro operacional
  nenhum, então só o **ajuste** do dono tem o que a plataforma pediria. As recusas são honestas, com
  motivo nomeado, em vez de número inventado.
- **O estado é do processo, não do banco.** Publicar e consultar podem cair em instâncias
  diferentes, e aí a consulta não acha. Medido nos dois sentidos em 07/12/2026, abaixo. Fechar isso
  pede tabela e migration, que não entraram.
- **A rota que publica não autentica quem chama.** O segredo ali assina a saída; ele não barra a
  entrada. O alcance é o estado do simulador, que morre com o processo: sem dado pessoal, sem
  escrita no banco, sem chamada de saída.

### A ordem de corte, decidida antes da madrugada

Se o relógio apertar, sai nesta ordem: a eval E5 automática vira demonstração manual; a tela do kit
vira imagem estática; a tela de decisão vira link para a `docs/decisao-final.md`; e o agente ao vivo para
casa nova cai no reserva.

**Nunca saem:** a conta do benefício, o grupo de controle com "em análise", a trava de números, as
fichas com validador, o reserva, a proteção do link, e a avaliação contra a URL pública.

### Conferências manuais

Nenhuma é código, e por isso nenhuma tem teste automático. Registradas aqui, com data.

| Conferência | Feita em | Resultado |
|---|---|---|
| Deploy abre em navegador sem sessão | 07/12/2026 | A entrada e `/casa/cantina-do-bairro` leem do banco, sem erro de console |
| As variáveis do link existem em produção | 07/12/2026 | `DATABASE_URL`, `MODELO_AGENTE`, `GEMINI_API_KEY` e `SAL_LIMITE_USO` presentes, e o deploy no ar é posterior a todas |
| A partida falha quando falta variável | 07/12/2026 | `next start` com o ambiente vazio: `Failed to prepare server`, as três nomeadas, e HTTP 500 em `/` |
| `GET /api/saude` responde o estado | 07/12/2026 | 503 com `banco.respondeu: false` e as quatro variáveis em `true`, sem vazar valor nenhum |
| `GET /api/saude` com a Neon de verdade | 07/12/2026 | Na prévia do PR: 200, quatro variáveis em `true`, `banco.respondeu: true` com 5 casas, e a versão do prompt no ar |
| `GET /api/saude` no link publicado | 07/12/2026 | Depois da promoção: 200, `no-store`, quatro variáveis em `true`, `banco.respondeu: true` com 5 casas, `gemini-2.5-flash`, prompt `semana-n6-v9` |
| Uma escrita pelo link, ponta a ponta | 07/12/2026 | Tentada em produção: a trava barrou com "Muitas tentativas agora", e o log disse `teto_do_ip` — o sal e o contador na Neon estão vivos. A escrita em si segue sem prova: são 3 cadastros por endereço por dia, e o deste já estava gasto |
| Limite de gasto do provedor, abaixo do crédito | — | Pendente, e é da Ana: fica na conta Google que emitiu a chave, fora da Vercel. Chave do plano gratuito não tem gasto a limitar; chave de projeto com faturamento tem orçamento no faturamento do projeto |
| Recarga automática de crédito desligada | — | Pendente, na mesma conta |
| O laço com o Comer Fora, inteiro, em produção | 07/12/2026 | Publicou, assinou o pacote de volta e recebeu: os dois turnos enviados (120+110, 31+27, 40+36, 8+7, 11+10) voltaram somados como 230/58/76/15/21, no formato que o histórico do produto usa. Números sintéticos, enviados pela própria conferência |
| As quatro formas de assinatura do caminho de volta | 07/12/2026 | Ausente, malformada e bem formada mas errada: 401 em cada uma, sem repetir o segredo na mensagem. Válida: 200 |
| Cliques simultâneos na mesma ação | 07/12/2026 | Seis publicações disparadas ao mesmo tempo com a mesma chave: um id só, nenhuma ação duplicada — mas as seis se disseram a primeira. A frase na tela pode repetir; a ação, não |
| O estado do simulador não é compartilhado entre instâncias | 07/12/2026 | A consulta logo depois das seis publicações: 404. Numa sequência calma, antes, a mesma consulta deu 200. É por isso que a consulta não entra na demonstração ao vivo |
| Corpo acima do limite da plataforma | 07/12/2026 | 6 MB: 413 da Vercel, antes de chegar no código deste repositório |
| O dono aprovando pela tela, com a frase da publicação | — | Não exercitado. O laço está provado pela API e por teste determinístico; pela tela, não |
| A tag de congelamento aponta para o último deploy bom | — | Pendente até o congelamento |

---

## 9. O que este produto não sabe

Esta seção não é rodapé. Ela é parte do produto: as mesmas linhas aparecem numa tela, não só aqui.

1. **A dor do dono não foi validada com donos.** `[LACUNA]` Sem as entrevistas da §8.3 da pesquisa, a
   escolha do público é aposta informada.
2. **Todos os dados são sintéticos.** O produto demonstra o método. Ele não prova o efeito.
3. **Os números de partida são fictícios** e não medem o mercado.
4. **O grupo de controle depende do iFood.** No MVP ele é simulado no gerador sintético. Sem o sorteio
   acontecendo dentro do Comer Fora, a medida não existe — e esse é o pedido de integração mais
   importante da apresentação.
5. **O grupo de controle mede a ação extra, não a pessoa.** Ele responde se o cupom ou a mensagem
   trouxe gente a mais, não se o convite funcionou para quem o recebeu.
6. **Oito das quinze fichas nunca viram dado.** São regra de plataforma, conduta de produto e premissa
   do briefing. Elas carregam o próprio limite escrito, e o revisor barra quem as trata como fato.
7. **Nem todo benefício do Comer Fora foi observado.** O que não foi está marcado como risco na spec,
   com plano B escrito.
8. **Não há integração com PDV nem com o caixa.** A entrada são agregados.
9. **Adesão, permanência no plano e usuário ativo não são medíveis no MVP** — precisam de dado do
   iFood e de meses de história. O MVP mede a métrica norte e os KPIs semanais, com dado sintético.

---

## Documentos

[`DOCUMENTOS.md`](DOCUMENTOS.md) é o índice da pesquisa e das decisões, com a ordem de leitura sugerida
para cada objetivo: entender o produto, construir, ou discutir uma decisão.

---

**Congelamento: 07/12/2026.** Depois da tag `demo-07-12` nada é tocado, e o link precisa sobreviver
sozinho por tempo indeterminado.
