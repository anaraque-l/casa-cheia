# Revisão de gargalos do escopo do Casa Cheia

Revisão feita em 05/12/2026, sábado, com o olhar de um gestor técnico do iFood que vai julgar o case. A régua é o briefing (`briefing-case-ifood.txt`). As fontes públicas foram abertas de novo nesta revisão, em 05/12/2026. Não mudei nenhum outro arquivo.

**Atualização no mesmo dia, depois da conversa com a Ana.** Entraram estas decisões:
- a stack está definida em `stack-recomendada.md`;
- a Ana vai trabalhar todas as horas necessárias até a entrega;
- os dias do benefício viram uma condição, com uma versão conservadora para o que é inferência;
- a entrada de números do dono fica flexível e opcional;
- o "antes" dos ajustes é construído com as semanas coletadas;
- a foto vira extra opcional, e não peça do caminho principal;
- a migração entre delivery e salão entra como métrica de negócio;
- a integração com a IA que o iFood já tem é dita como proposta;
- foi criada a seção "Escalabilidade" (§5).

As seções 3, 4, 5, 6 e 8 já trazem essas decisões.

## Nota refeita em 05/12, depois das decisões

**Média: 7,6 de 10.** A nota antiga era 6,6. Diagnóstico 7,5, Solução funcionando 7, Profundidade 8,5, Visão de negócio 7,5, Domínio 7,5. A régua é o escopo como a Ana decidiu, construído até segunda. Decisão tomada não conta como coisa construída, e fato sem fonte continua com o rótulo que tem.

- **O que subiu.** Stack definida, entrada flexível, a métrica do produto, a simulação de 1.000 restaurantes, o texto de reserva e a foto fora do caminho principal.
- **O que segura.** Nenhum dono ouvido. O dia do benefício continua sem fonte. A regra ainda não escolhe a alavanca. O `stack-recomendada.md` ainda contradiz quatro decisões. E o case do Mateus cobre a mesma persona com um desenho de medição mais forte.
- **Dos 12 gargalos:** 4 resolvidos, 4 parciais e 4 abertos. Detalhe, notas por critério, comparação com os outros seis cases e os 3 riscos para segunda estão na §8.

---

## Resumo

1. **Nota antes das decisões: 6,6 de 10** na primeira versão, e 6,8 depois que a stack foi definida. As notas avaliavam o escopo como está escrito em `escopo-mvp-casa-cheia.md`. A estimativa de 8,5 supunha todas as recomendações desta revisão aplicadas, inclusive as que a Ana não decidiu. A nota refeita, só com as decisões dela, é 7,6 (seção acima e §8).
2. **Gargalo 1. O risco deixou de ser falta de horas e passou a ser a ordem de construção.** A stack está definida e há horas de relógio para o escopo inteiro. O perigo agora é chegar a segunda com tudo quase pronto e nada rodando ponta a ponta. Esse critério vale nota inteira.
3. **Gargalo 2. A "evidência média" depende de o benefício variar por dia, e isso só tem observação da Ana no app, sem fonte oficial.** O blog oficial de 26/11/2026 não trata de dia nem de horário. A saída combinada é tratar o dia como condição e só recomendar mudar os dias quando o Portal permitir.
4. **Gargalo 3. Faltam poder estatístico e o "antes", e a avaliação E1 é circular.** As saídas combinadas são três: entrada flexível com todos os dias do período, "antes" construído pelas semanas coletadas para medir cada ajuste, e simulação com 1.000 restaurantes para mostrar o efeito mínimo detectável.
5. **Veredito: com as decisões desta atualização, o escopo fica pronto para construir.** Falta escrever as decisões no escopo, o que cabe à Ana. A §4 dá a ordem de construção, e a §5 lista o que fica para Escalabilidade.

---

## 1. Como esta revisão foi feita

- **Base.** Li os quatro arquivos inteiros. Depois abri as fontes públicas que sustentam as decisões do escopo. Toda fonte vai com link, data de publicação e data de acesso (05/12/2026).
- **Etiquetas.** Uso as do documento de pesquisa: [FATO], [FATO-IFOOD], [INFERÊNCIA], [HIPÓTESE] e [LACUNA]. [FATO-IFOOD] quer dizer que a empresa afirmou aquilo em material próprio ou em entrevista. Não quer dizer que o dado foi auditado.
- **Números do briefing.** São fictícios, e o próprio briefing marca as páginas 3, 4 e 7 como "Dados fictícios". Aqui eles aparecem só como sinal do que a banca quer discutir, sempre com a marca [FICTÍCIO].
- **Exemplos de cálculo.** Os números de poder estatístico do Gargalo 3 usam parâmetros hipotéticos escolhidos para ilustrar. Não representam restaurante real.

---

## 2. Conferência das afirmações contra as fontes

### 2.1 Afirmações [FATO-IFOOD] centrais

A fonte principal é o blog oficial de parceiros, *iFood pra Comer Fora: como atrair novos clientes para o salão e fazer eles voltarem*, publicado e atualizado em 26/11/2026: <https://blog-parceiros.ifood.com.br/comer-fora/>. Acessado em 05/12/2026, com HTTP 200 e texto completo.

| # | Afirmação do escopo | O que a fonte diz | Situação |
|---|---|---|---|
| F1 | Mensalidade de R$ 99, 3 meses isentos, sem comissão | "Os três primeiros meses são isentos e, depois, a mensalidade é de R$ 99." E também "não há comissão sobre os pedidos do salão" | **Confirma** [FATO-IFOOD]. A página remete a "condições atualizadas no Portal do Parceiro", então o valor pode mudar |
| F2 | 2 por 1 só na primeira visita, "conforme a regra da casa" | "2 por 1 na primeira visita", "lançado como campanha promocional, conforme a regra da casa" | **Confirma** [FATO-IFOOD]. O que a "regra da casa" cobre: **a página não trata** [LACUNA] |
| F3 | O restaurante define o programa de selos e a recompensa | "Você define o programa de selos e a recompensa" | **Confirma** [FATO-IFOOD]. Quantidade de selos: **não trata** [LACUNA] |
| F4 | Recompensa liberada na visita do último selo, sem outro momento | "liberado na mesma visita do último selo"; "Não é possível configurar outro momento" | **Confirma** [FATO-IFOOD] |
| F5 | As duas mecânicas ficam sempre ligadas, e a contratação é conjunta | "As duas mecânicas ficam sempre ligadas ao mesmo tempo"; "A contratação é conjunta" | **Confirma** [FATO-IFOOD]. Pausar ou desligar: **não trata** [LACUNA] |
| F6 | Check-in pelo app ou pelo QR; pelo QR o 2 por 1 some | "o 2 por 1 deixa de aparecer"; "você não gasta a oferta de primeira visita com quem já decidiu vir" | **Confirma** [FATO-IFOOD] |
| F7 | Sem integração com o caixa; o garçom orienta e lança o pedido normalmente | "não depende de integração com o seu sistema"; "O garçom orienta o cliente, e o pedido é lançado normalmente" | **Confirma** [FATO-IFOOD]. O 2 por 1 entra no caixa "como campanha promocional", e a visita de fidelidade é "pedido normal" |
| F8 | Palavra-chave do dia contra fraude, opcional | "uma palavra-chave do dia para validar a visita"; "a adesão não é obrigatória" | **Confirma** [FATO-IFOOD] |
| F9 | O restaurante já vê o perfil de cada cliente, tem CRM 1:1 e enxerga quem já pede delivery | "a frequência, as preferências e o histórico de cada um"; "fala diretamente com cada cliente"; "quem frequenta o salão e pede no delivery" | **Confirma** [FATO-IFOOD] |
| F10 | O restaurante acompanha "quantos clientes novos vieram, quantos voltaram", sem método de comparação | Trecho literal presente. Nenhum método de comparação é citado | **Confirma** [FATO-IFOOD]. **Consequência para o escopo no Gargalo 4** |
| F11 | Só para salão físico; kit em 5 a 7 dias | "para restaurantes com salão físico"; kit com "display de balcão, displays de mesa com QR Code e um adesivo com as instruções para a equipe"; "5 a 7 dias" | **Confirma** [FATO-IFOOD]. A página não fala em cartaz; o cartaz do Casa Cheia é peça nova, e não há problema nisso |
| F12 | CEO: o Comer Fora não existe para gerar receita | "Não é um negócio para que a gente ganhe dinheiro, vamos receber apenas uma mensalidade." Diego Barreto, InfoMoney/Agência O Globo, 16/09/2026: <https://www.infomoney.com.br/business/ifood-lanca-servico-de-entrega-para-lojas-fora-do-app-em-parceria-com-nuvemshop/> | **Confirma** [FATO-IFOOD]. A matéria não dá o valor da mensalidade |
| F13 | A pausa programada fecha a loja de delivery, é recomendada em feriados e não cita o Comer Fora | Publicada em 13/04/2022 e atualizada em 07/07/2025: <https://blog-parceiros.ifood.com.br/pausa-programada/>. A loja fica "fechada no aplicativo". Recomenda a pausa para "Natal, ano novo e Páscoa". Não aparece Comer Fora, salão nem benefício | **Confirma** [FATO-IFOOD] |
| F14 | Toqan gratuito, piloto com mais de 3.800 restaurantes, integração com PDV do salão prevista | GiroNews, 17/09/2026: <https://gironews.com/food-service/ifood-lanca-toqan-ia-para-gestao-de-restaurantes/>. Piloto com "mais de 3.800 restaurantes"; ligação com sistemas de ponto de venda "nos próximos meses"; não cita o Comer Fora | **Confirma** [FATO-IFOOD]. **A integração com PDV encurta a janela do Casa Cheia (Gargalo 4)** |
| F15 | O iFood orienta o parceiro a medir por "antes vs depois" (ref. 58 da pesquisa) | A URL da ref. 58 e duas variações dão **404**. A Canaltech, de 17/09/2026, confirma que o Toqan permite "comparar o desempenho entre períodos" e olhar o "mês anterior": <https://canaltech.com.br/apps/ifood-lanca-ia-que-ajuda-restaurantes-a-vender-mais-e-envia-relatorios-pelo-whatsapp> | **Confirma em parte.** A ferramenta compara períodos [FATO-IFOOD]. A frase de que o iFood "orienta" medir assim **não pôde ser conferida** [LACUNA]. No slide, cite a Canaltech, não a ref. 58 |
| F16 | "71% dos parceiros usam IA, só 11% em análise" (ref. 58) | Fonte em 404 | **Não verificável.** Fica fora do slide |
| F17 | O iFood "pode sugerir campanhas" (55content, 17/09/2026) | A frase da pesquisa não é literal. O texto diz que o iFood "poderá sugerir ações de marketing", com campanhas para novos clientes, recuperação e migração entre delivery e salão: <https://55content.com.br/noticia/ifood-amplia-programa-pra-comer-fora-para-mais-de-50-cidades/> | **Confirma no sentido.** Corrigir a citação na pesquisa (§2.2) para não pôr aspas em paráfrase |
| F18 | "Os dados ficam com o restaurante" | Central do Varejo: Juliana Yamada, VP de Novos Negócios, diz que "os dados de consumo ficam com o próprio restaurante". A página não mostra data: <https://centraldovarejo.com.br/ifood-investe-na-tagme-e-expande-o-comer-fora-para-mais-de-50-cidades/> | **Confirma** [FATO-IFOOD] |
| F19 | Google lançou reserva conversacional no Modo IA, com TagMe e GetIn | GiroNews, 01/12/2026: <https://gironews.com/food-service/google-lanca-recurso-de-ia-para-reservas-de-mesas-em-restaurantes/> | **Confirma** [FATO] |
| F20 | LGPD: dado pessoal (art. 5º, I) e dado anonimizado fora da lei se não puder ser revertido (art. 12) | Planalto, Lei 13.709/2018: <https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm>. Art. 5º, I: "informação relacionada a pessoa natural identificada ou identificável". O art. 12 abre exceção quando a anonimização "puder ser revertido" com "esforços razoáveis" | **Confirma** [FATO] |

**Fato novo que o escopo não usa.** Segundo o Diário do Rio de 12/11/2026, o iFood afirma ter registrado "63% de recorrência entre os clientes" em menos de um mês de Comer Fora no Rio, sem metodologia publicada: <https://diariodorio.com/rio-de-janeiro/2026/11/12/ifood-lanca-no-rio-aplicativo-de-descontos-para-quem-prefere-comer-fora.html>. [FATO-IFOOD] Isso mostra que **recorrência é a métrica que o iFood escolhe divulgar**, e serve de âncora para a métrica do produto (Gargalo 6). A mesma matéria lista três tipos de benefício: "descontos na conta, cashback e promoções do tipo 2 por 1". O blog de 26/11/2026 cita só o 2 por 1 e a cartela. A divergência continua aberta [LACUNA].

### 2.2 Afirmações [OBS-ANA], [INFERÊNCIA] e [HIPÓTESE] que sustentam decisões do escopo

| # | Afirmação | Decisão que ela sustenta | O que as fontes dizem | Veredito |
|---|---|---|---|---|
| H1 | A regra da casa cobre dias, porque um benefício "de segunda a quinta" apareceu no app [OBS-ANA → INFERÊNCIA] | Evidência média (§4 do escopo), alavancas A1 e A5, campo "em que dias vale o benefício" no perfil | **Nenhuma fonte trata.** Não falam de dia nem de horário: o blog oficial (26/11/2026), o Diário do Rio (12/11/2026) e a Central do Varejo. A Seu Crédito Digital (30/04/2026) fala em "promoções específicas para horários de baixa demanda", no tom de intenção do piloto: <https://seucreditodigital.com.br/ifood-comer-fora-funcao-restaurantes/>. A Central do Varejo diz que o restaurante usa os dados "para identificar os dias de maior oportunidade de vendas", o que é uso de dado e não configuração. **Explicação alternativa:** o benefício de segunda a quinta pode ser "desconto na conta" ou "cashback", que a imprensa lista, e não o 2 por 1 | **Não tratada pelas fontes. É a premissa mais frágil do escopo** (Gargalo 2) |
| H2 | A quantidade de selos entra no "programa de selos" [INFERÊNCIA] | Alavanca A3 | O blog diz "você define o programa de selos e a recompensa" e não fala de quantidade | **Não tratada.** A3 precisa do aviso "conferir no Portal", como A1 |
| H3 | O check-in é o único registro digital da visita e só acontece com benefício [INFERÊNCIA, §6.3 da pesquisa] | Os dois níveis de leitura e a necessidade de o dono informar o total | O blog confirma que não há integração com o sistema do restaurante. Como a cartela fica sempre ligada (F5), **todo check-in dá algum benefício**, ao menos um selo | **Confirma em parte.** Ajuste de redação: o check-in acontece sempre que o cliente quer o selo, e não só no dia do 2 por 1 |
| H4 | O fim da isenção, no 4º mês, é quando o dono decide se fica [INFERÊNCIA] | Passo 6, o lembrete | A fonte confirma a isenção de 3 meses (F1). O comportamento de decisão do dono **não é tratado** por nenhuma fonte | **Plausível, não confirmado.** Serve de narrativa, não de métrica |
| H5 | Usuário secundário: o consultor dos 30 dias de onboarding [HIPÓTESE] | §1 do escopo | A própria pesquisa diz que a página de parceiros (ref. 52) trata de delivery e não fala do Comer Fora. Não reabri a página nesta revisão | **Não tratada para o Comer Fora.** Tire do slide ou mantenha como hipótese |
| H6 | Toqan e iFood IA não cobrem o salão nem a prova de efeito [INFERÊNCIA] | Diferencial do produto | Nenhum dos dois cita o Comer Fora (GiroNews e Canaltech, 17/09/2026). **Mas** o Toqan prevê ligação com PDV "nos próximos meses" (F14) | **Confirma hoje, com prazo de validade curto.** Ver Gargalo 4 |
| H7 | "O Comer Fora mostra resultado sem método de comparação" | Proposta de valor | Confirma (F10) | **Confirma** |
| H8 | Feriados nacionais de calendário público bastam para limpar semanas atípicas | §4 do escopo | Não é afirmação de fonte. Feriado municipal, jogo e evento de bairro ficam de fora | **Limitação de método.** Declare no slide |
| H9 | "CMV padrão da categoria" na leitura básica | §3 do escopo | Nenhuma fonte nos quatro arquivos dá CMV por categoria de cozinha | **[LACUNA].** Mostre como parâmetro editável e rotulado, nunca como dado |

---

## 3. Gargalos do case, do mais grave ao menos grave

### Gargalo 1. O risco é a ordem de construção

**Atualização.** A stack está definida em `stack-recomendada.md`: Next.js e TypeScript na Vercel, Postgres da Neon e o SDK da Anthropic. A Ana vai trabalhar todas as horas necessárias. Entre sábado à tarde e segunda de manhã são cerca de 40 horas de relógio, e a estimativa abaixo, de cerca de 33 horas, cabe nelas no papel. O risco que sobra é chegar a segunda com várias peças quase prontas e nenhum fluxo ponta a ponta. A saída é a ordem de construção da §4: primeiro o esqueleto no ar, depois o fluxo completo, depois os extras.

- **O que acontece.** O escopo tem nove peças: gerador sintético, motor de diferença em diferenças, agente com 4 ferramentas, trava de números, leitura por foto (cardápio e fechamento), material de salão com prévia da cartela, fluxo de 6 passos, 9 tabelas guardadas e 6 avaliações automáticas.
- **Estimativa** [INFERÊNCIA; horas de uma pessoa experiente, sem imprevisto]:

| Peça | Horas |
|---|---|
| Stack, deploy do esqueleto e banco | 2 |
| Gerador sintético e motor, com testes | 4 |
| Regras de alavanca e simulação | 2 |
| Texto do LLM, trava e saída de reserva | 3 |
| Interface: perfil, resultado, recomendação e material | 5 |
| Material de salão (texto e QR) | 1,5 |
| Leitura por foto (cardápio e fechamento) | 3 a 4 |
| Prévia da cartela do consumidor | 1,5 |
| Lembrete da isenção como fluxo | 1 |
| Avaliação automática E1 a E6 | 2,5 |
| Slide do processo | 2 |
| Ensaio da demo de 8 minutos | 2 |
| Folga para deploy e defeitos | 3 |
| **Total** | **cerca de 33** |

- **Tempo disponível.** Cerca de 40 horas de relógio até segunda de manhã. O horário-limite da entrega na segunda não está no briefing [LACUNA].
- **Por que derruba a nota.** "Solução funcionando: o fluxo roda do começo ao fim, sem depender de você" (briefing, p. 8). Um fluxo pela metade perde mais nota do que qualquer funcionalidade a menos.
- **Saída.** Construir na ordem da §4. Deixar a trava de números e a simulação, as peças em que um erro bobo custa mais, para um horário descansado, ou rodar a avaliação automática de novo depois. Segunda de manhã fica travada, sem código novo.

### Gargalo 2. A comparação entre dias depende de um fato que nenhuma fonte confirma

- **O fato.** O escopo assume que o 2 por 1 pode valer em alguns dias e não em outros (evidência média, A1 e A5). Nenhuma fonte pública diz isso (H1). O blog oficial diz que as mecânicas ficam "sempre ligadas" (F5) e não fala de dia.
- **O que cai se o fato for falso.**
  - A1 e A5 deixam de existir.
  - Todo restaurante passa para "evidência fraca", e a leitura vira antes e depois.
  - O Toqan já compara períodos de graça (F15). O diferencial da §9.5 da pesquisa, "leitura de incrementalidade com comparação por horário", fica sem base.
- **Mesmo se o fato for verdadeiro,** a cartela fica ligada todos os dias (F5). O "dia sem benefício" nunca existe para a cartela: é só um dia sem 2 por 1. O motor mede o efeito do 2 por 1 com a cartela ao fundo, e a tela precisa dizer isso [INFERÊNCIA].
- **Atualização: a observação da Ana.** No app, a Ana viu benefícios "de segunda a quinta" em alguns restaurantes e "todos os dias" em outros [OBS-ANA]. Isso mostra variação **entre** restaurantes. Ainda não mostra que **o restaurante escolhe** os dias do 2 por 1 no Portal. O benefício de segunda a quinta pode ser "desconto na conta" ou "cashback", tipos que a imprensa lista (Diário do Rio, 12/11/2026) e o blog oficial não cita.
- **Como transformar a observação em evidência, em 10 minutos.** Tirar um print do app em que o **mesmo card** mostre "2 por 1" e a validade "seg a qui". Se aparecer, H1 passa de [INFERÊNCIA] para [OBS-ANA] com print datado. O print vai para o slide sem nome nem marca do restaurante. Se só aparecer em "desconto" ou "cashback", a escolha de dias é de outro benefício, e o 2 por 1 continua sem prova.
- **O que o método precisa.** A diferença em diferenças precisa de **variação**: dias com benefício e dias sem. Ela não precisa que o dono possa escolher. Um restaurante com o benefício de segunda a quinta já tem o grupo de comparação na sexta, no sábado e no domingo, mesmo que os dias tenham vindo do iFood. Para um restaurante com "todos os dias", o dia não serve de comparação e a leitura cai para "fraca".
- **Versão conservadora, que custa cerca de 1 hora.**
  - Cada alavanca do catálogo ganha o campo `base: confirmado | inferido`. Ficam `confirmado`: A2 (recompensa), A4 (material de salão) e A6 (não mexer). Ficam `inferido`: A1 e A5 (dias do 2 por 1) e A3 (quantidade de selos).
  - A regra só recomenda como **principal** uma alavanca `confirmado`. Uma alavanca `inferido` aparece como segunda opção, com o aviso "confira no Portal se o seu plano permite".
  - O perfil pergunta "em que dias o seu benefício vale?", com "todos os dias" como padrão. A resposta é usada como **condição** do método, para separar dia com e dia sem, e não como alavanca.
  - Se o print confirmar a escolha de dias, basta trocar A1 e A5 para `confirmado`. É uma linha de configuração.
- **Narrativa.** A leitura forte do produto passa a ser a do **material de salão (A4)**, medida pelos check-ins por QR, um dado digital, diário e grátis. A comparação entre dias vira um bônus para quem tem dias diferentes.
- **Se der tempo no domingo,** abrir o Portal do Parceiro com algum dono conhecido. O suporte de parceiros atende "de segunda a sexta, das 9h às 21h", segundo o blog, então no fim de semana é improvável.

### Gargalo 3. Falta poder estatístico, falta o "antes" e a avaliação é circular

- **Não existe o "antes".** A diferença em diferenças compara "antes e depois do início" (§4 do escopo). Mas o fluxo só coleta números **depois** que o dono entra, um por semana (§3 e §7). Nada no perfil pede o histórico de clientes por dia da semana de antes da adesão. Sem o "antes", não há diferença em diferenças [INFERÊNCIA].
- **O "1 número por semana" são dois.** O escopo pede "o total de clientes no dia com benefício e num dia sem benefício". São dois números, e o texto de tela não pode prometer um.
- **Poder estatístico.** Exemplo com parâmetros **hipotéticos**, só para ilustrar:
  - Desvio-padrão do total diário de clientes σ = 10, num salão de cerca de 80 clientes por dia.
  - Dias independentes; 4 semanas antes e 8 depois.
  - Variância da diferença em diferenças: 2σ²/4 + 2σ²/8 = 50 + 25 = 75. Erro-padrão ≈ 8,7 clientes por dia.
  - Para 80% de poder a 5%, o efeito mínimo detectável é cerca de 2,8 × 8,7 ≈ **24 clientes por dia**, cerca de 30% do movimento.
  - Mesmo com 12 semanas antes e 12 depois, o efeito mínimo fica em cerca de 16 por dia.

  Um 2 por 1 de primeira visita dificilmente move tanto [INFERÊNCIA]. Para um restaurante real, a resposta quase sempre será "inconclusivo".
- **A avaliação E1 é circular.** "Recupera o efeito plantado, 9 de 10" testa o estimador nos mesmos pressupostos que geraram o dado. Um intervalo de 95% bem calibrado acerta cerca de 9,5 vezes em 10 por construção, então a meta mostra pouco. A pergunta difícil é outra: o que acontece quando o mundo foge do pressuposto?
  - O 2 por 1 da terça puxa cliente da quarta, que é o dia de comparação.
  - A casa começa o benefício logo depois de uma semana ruim (regressão à média).
  - A tendência é diferente entre os dias.
- **Saída combinada, em três partes.**

**Parte 1. Entrada flexível e opcional.** Nada de "um número por semana" obrigatório.
  - O dono informa quando quiser e pelo **intervalo de datas** que tiver: uma semana, um mês, o que estiver no caderno ou no sistema do caixa. O app pede o total de **todos os dias** do intervalo, e não de dois dias escolhidos.
  - Duas formas de entrada: digitar numa grade de dias ou **importar um CSV** exportado do sistema do caixa, lido por código determinístico, sem LLM.
  - Histórico de antes da adesão, de 4 a 8 semanas, é **opcional** e rotulado. Quem não tem fica com a leitura básica e com a medição dos ajustes da Parte 2.
  - Lacunas não quebram nada: o motor usa só os intervalos completos e mostra na tela quantos dias entraram.
  - Isso não fere o briefing. O briefing pede "dados públicos ou de exemplo criados por você" e "nada de dados reais" (p. 7). No MVP, toda entrada é sintética, e a demo usa os restaurantes gerados.

Por que usar todos os dias ajuda, com os mesmos parâmetros **hipotéticos** de antes (σ = 10, dias independentes, 80% de poder a 5%):

| Desenho | Dias com benefício × sem, por semana | Semanas antes e depois | Efeito mínimo detectável |
|---|---|---|---|
| Escopo atual: um dia de cada | 1 × 1 | 4 e 8 | cerca de 24 clientes por dia |
| Todos os dias, benefício de segunda a quinta | 4 × 3 | 4 e 8 | cerca de 13 |
| Todos os dias, mais histórico | 4 × 3 | 8 e 8 | cerca de 11 |

Conta da segunda linha: σ² × (1/16 + 1/32 + 1/12 + 1/24) ≈ 21,9; erro-padrão ≈ 4,7; 2,8 × 4,7 ≈ 13. A independência entre dias da mesma semana é uma simplificação. A diferença em diferenças tira o choque da semana que afeta todos os dias por igual, mas não tira o que afeta só alguns. [INFERÊNCIA]

**Parte 2. O "antes" é construído com as semanas coletadas.**
  - Sem histórico, o app não mede "quanto o Comer Fora trouxe". Mede **o efeito de cada ajuste**: as semanas antes do ajuste são o "antes" daquele ajuste. Isso é honesto e é o que o dono decide de verdade: "mudo a recompensa ou não?".
  - A primeira semana não se perde. Se o kit do iFood chega em 5 a 7 dias (F11), a semana sem display no salão é o "antes" natural da A4. Ela também serve de linha de base para os intervalos seguintes.
  - Para não confundir efeitos, o app sugere **um ou dois ajustes por trimestre**, com pelo menos 4 semanas entre eles. Dois ajustes ao mesmo tempo dão uma leitura só, e a tela diz isso.
  - A frase de abertura do produto, "quantos clientes o Comer Fora trouxe", só aparece para quem informou histórico. Para os outros, a tela diz "a partir de agora, medimos cada mudança que você fizer".

**Parte 3. A simulação com 1.000 restaurantes, cerca de 2 horas. É a peça que mais sobe a nota de Profundidade.**
  - Rodar o gerador em **1.000 restaurantes sintéticos**: leva segundos e não usa LLM.
  - Medir três coisas: (a) a cobertura do intervalo; (b) a taxa de falso positivo nos restaurantes de efeito nulo; (c) o viés com transbordo entre dias e com regressão à média.
  - Simular também o **viés de quem escolhe o que informa**: o dono que só manda as semanas boas. É o risco novo da entrada flexível, e a simulação mostra o tamanho dele.
  - Mostrar na tela "com o ruído da sua casa, só conseguimos ver efeitos acima de X clientes por dia".
  - No slide, dizer que a resposta causal forte vem de **experimento entre restaurantes**, que só o iFood pode fazer (Gargalo 6).

### Gargalo 4. A leitura básica repete o que o iFood já mostra, e o diferencial depende do esforço do dono

- **O que o escopo chama de leitura básica** são primeiras visitas, retornos pela cartela e quem já pedia delivery. O blog oficial já entrega isso ao restaurante: "Veja quantos clientes novos vieram, quantos voltaram" e "quem frequenta o salão e pede no delivery" (F9 e F10). O que o nível básico soma é só o custo estimado com um CMV de categoria que não tem fonte (H9).
- **O diferencial real**, os clientes a mais e a margem incremental, só existe no nível completo. O nível completo depende de o dono mandar números toda semana. Nenhum dono confirmou que topa (§14 do escopo, conversa não feita).
- **O Toqan vai ganhar o PDV do salão** "nos próximos meses" (F14). Com o total de clientes vindo do PDV, o principal atrito do Casa Cheia some, mas a banca vai perguntar "por que isto não é uma pergunta ao Toqan?".
- **Saída.**
  - Não posicionar o Casa Cheia como produto separado. Posicionar como **módulo do Comer Fora dentro do Portal, com a lógica pronta para ligar no PDV quando o Toqan ligar**.
  - O diferencial a defender não é "conversa sobre dados". São três coisas: método com efeito mínimo detectável, catálogo de ações que cabem nas regras do benefício e material de salão.
  - Na leitura básica, mostrar algo que o Portal não mostra: **a parcela de check-ins por QR contra check-ins pelo app**, que mede se o salão divulga (A4). Isso liga direto ao número do briefing de que só 20% divulgam no salão [FICTÍCIO].
- **Atualização: pode dizer que integra com a IA que o iFood já tem?** Pode, como **proposta**. Não fere nenhuma regra do briefing, que proíbe dado interno e dado pessoal (p. 7), e não proíbe propor integração. O que fere a regra desta revisão é afirmar uma funcionalidade que não existe. Duas frases, uma de cada lado:
  - **Segura:** "Numa versão de produção, o Casa Cheia leria o total de clientes do PDV pela ligação que o iFood anunciou para o Toqan (GiroNews, 17/09/2026), e a explicação poderia chegar pelo mesmo canal do Toqan. Hoje essa ligação não existe, e o MVP não depende dela."
  - **A evitar:** "O Casa Cheia usa os dados do Toqan" ou "o iFood IA já mede o salão". Nenhuma fonte diz isso (H6).
  - Bem dita, a integração **ajuda**: responde "por que isto não é uma pergunta ao Toqan?" com "porque o Toqan não tem o método nem o catálogo de ações do salão. Ele seria a porta de entrada".
- **Atualização: migração entre delivery e salão como métrica de negócio.** O iFood cita campanhas de "migração entre delivery e salão" (55content, 17/09/2026; F17), e o restaurante já vê quem pede delivery e frequenta o salão (F9). A métrica para o iFood pode ser a parcela de clientes do salão que também pedem delivery, antes e depois de cada ajuste [HIPÓTESE].
  - No MVP, o delivery é **sintético**, gerado junto com o salão, e a tela diz isso.
  - Com dado real, a leitura precisa separar canibalização (o cliente trocou o delivery pelo salão) de ganho (o cliente passou a usar os dois). Isso fica para Escalabilidade (§5).

### Gargalo 5. O link público pode quebrar sem o autor por perto

- **O critério.** "Funcionando, para qualquer pessoa abrir e usar" (p. 6) e "sem depender de você" (p. 8).
- **O que pode dar errado.**
  - O provedor do LLM cai ou estoura o limite de requisições.
  - A chave fica exposta no navegador.
  - O custo dispara se o link circular.
  - A trava barra o texto e o usuário fica olhando uma tela vazia. O escopo diz "o texto é barrado" (§8 do escopo) e não diz o que aparece no lugar.
- **Saída, cerca de 1 hora.**
  - Chave só no servidor e limite de uso por sessão.
  - Cache da explicação por leitura.
  - **Saída de reserva determinística:** se o LLM falhar ou a trava barrar duas vezes, aparece um texto de modelo com os números do motor e o aviso "explicação simplificada".
  - Mostrar isso na demo vale ponto de Domínio.
- **Atualização: isso já está em `stack-recomendada.md`** (§5.2 e §7). Há limite por IP guardado como hash, teto global diário, limite de gasto no workspace da Anthropic e texto de reserva quando a API devolve 400 ou 429. As recomendações dos 10 restaurantes sintéticos ficam pré-calculadas.
- **Limite que não atrapalha o uso.** Quem bate no limite não vê erro: vê a mesma tela, com o texto de reserva e o aviso "modo demonstração". Os números continuam do motor, e o fluxo segue até o fim. Com isso, o teto pode ser apertado sem custo para a banca. Antes da sessão, conferir o gasto no Console e, se preciso, liberar o IP da apresentação.
- **Repositório fechado com deploy.** O briefing pede "Solução em um link, funcionando, para qualquer pessoa abrir e usar" (p. 6). Não pede código aberto. O link público com o repositório privado atende. Para o critério de Domínio, vale levar o repositório aberto no computador, para mostrar o código se a banca pedir.

### Gargalo 6. Falta a métrica que prova que o produto funcionou

- **O critério.** "Deixe claro quem usa e qual número mostra que funcionou" (p. 7).
- **O que o escopo tem.** Mede o efeito do benefício para o restaurante (clientes a mais, margem). Não diz **qual número mostra que o Casa Cheia funcionou**, nem para o dono nem para o iFood. O rascunho da §13 da pesquisa (margem incremental por real de benefício, % que publica depois da simulação) não entrou no escopo.
- **Proposta de métricas**, todas [HIPÓTESE] a validar:
  - **Principal, para o iFood:** restaurantes que seguem pagando no 5º mês, ou seja, no segundo mês pago, entre os que usaram o Casa Cheia contra os que não usaram.
  - **Antecedente, para ler em semanas:** % de restaurantes com pelo menos uma alavanca aplicada nas 4 primeiras semanas, e crescimento dos check-ins por QR.
  - **Proteção:** margem incremental não negativa entre quem seguiu a recomendação; parcela de leituras "inconclusivo" mostradas como tal; nota de avaliação nas visitas com benefício contra sem benefício.
  - **Como o iFood mediria:** sortear restaurantes recém-aderidos para ter ou não o Casa Cheia e comparar a retenção no 5º mês. Esse experimento é possível, ao contrário do controle por cliente.
  - **Âncora pública:** o próprio iFood divulga "recorrência" como métrica do Comer Fora (Diário do Rio, 12/11/2026), sem método publicado. A métrica de antecedente pode conversar com ela.
- **Custo.** 1 hora de texto e uma tela de "como medimos o Casa Cheia". Com isso, a expectativa da p. 7 fica atendida.

### Gargalo 7. Nenhum dono foi ouvido

- **O critério.** "Para quem você resolve, qual é a dor" (p. 8). O documento de pesquisa diz duas vezes que a dor do dono não está medida (§7, §9.5), e as conversas continuam "em aberto" (§14 do escopo).
- **A régua do iFood.** O head de Produto cita entre os princípios do "Jeito iFood de Fazer Produto" a proximidade com o usuário e as decisões orientadas por dados (TI Inside, 03/06/2026; ver §7).
- **Saída.** No domingo, 3 conversas de 15 minutos com donos de restaurante do bairro, depois do pico do almoço, com o roteiro da §4 de `validacao-3B3-indicadores.md`. Três perguntas bastam:
  1. Como soube se a última promoção valeu?
  2. Mandaria o total de clientes de dois dias por semana?
  3. O seu benefício no iFood pode valer só em alguns dias? Se o dono for parceiro, isso também resolve o Gargalo 2.

  Custo: cerca de 3 horas com o deslocamento. Uma frase real de dono no slide vale mais que três referências dos EUA. Registre sem nome da pessoa nem da casa, como manda a §8.4 da pesquisa.

### Gargalo 8. A leitura por foto contradiz a promessa de que o LLM não recebe dado pessoal

- **A contradição.** O escopo promete "O LLM nunca recebe dado pessoal" (§5 do escopo) e testa que nome e CPF "não passam" (E6). Mas a extração por foto **envia a imagem inteira ao modelo de visão**, que é um LLM de terceiro. O filtro só age depois. Se o cupom do fechamento tiver CPF na nota, o dado já saiu [INFERÊNCIA].
- **Por que pesa.** A banca vai ler isso como risco mal tratado, e "riscos" é um dos três pontos obrigatórios do slide (p. 6).
- **Atualização: o problema é a frase, não a lei.** Na primeira versão, esta revisão mandava cortar a foto. Revendo com `stack-recomendada.md`, a foto não é ilegal nem proibida pelo briefing:
  - no MVP, toda foto é sintética, feita à mão com dados inventados (`evals/casos/`);
  - a stack põe sete barreiras testáveis no caminho (§7.1 de `stack-recomendada.md`): a imagem não fica guardada, o schema da visão só aceita números, um filtro recusa padrão de CPF, telefone e e-mail, o dono confirma, o banco só tem agregado, grupo pequeno é suprimido e o prompt do agente não leva dado pessoal.

  O que continua falso é a frase "o LLM nunca recebe dado pessoal", porque a imagem inteira chega ao modelo de visão. A frase correta para o slide: "A foto vai ao modelo de visão, não fica guardada e só os totais numéricos voltam. O agente que recomenda nunca recebe dado pessoal." Antes de escrever "não fica guardada" do lado do provedor, conferir a política de retenção da API da Anthropic [LACUNA: não conferida nesta revisão].
- **Qual foto.** A foto do **cardápio** não serve ao Casa Cheia: dá nome e preço, e o motor precisa de total de clientes e de CMV. Preço de venda não é custo. A foto que serve é a do **fechamento de caixa**, justamente a que pode trazer CPF na nota.
- **Como dois candidatos trataram a foto.** A Ana pediu para olhar dois repositórios públicos, que parecem ser do mesmo processo. Li o código em 05/12/2026, sem executar nada:
  - **[terceiro/repositorio](https://github.com/terceiro/repositorio)**, último commit em 23/11/2026. A foto é do **cardápio**, e não do caixa. A imagem é reduzida no navegador, vai a um modelo de visão pelo OpenRouter, vive só na memória e é descartada (`app/api/parceiro/cardapio/extrair/route.ts`). O pedido ao OpenRouter leva `data_collection: "deny"` (`src/modules/ia/openrouter-gateway.ts`). A revisão dele achou que o rastreamento do Langfuse enviava a imagem por padrão e corrigiu com máscara e com o envio de mídia desligado (`docs/fatias/S0/revisao/revisao.md`, achado 1). O texto lido na imagem é tratado como dado, e a saída passa por um filtro de PII. O dado pessoal real que ele recebe é o e-mail de login, guardado como HMAC e criptografado, com "Apagar meus dados" e o risco declarado numa página "Como funciona". **Correção:** a §9 de `stack-recomendada.md` diz que ele lê a foto com OCR local, sem LLM. No código, o OCR com Tesseract é só a linha de base da avaliação (decisão D128), e o produto usa o modelo de visão.
  - **[terceiro/repositorio](https://github.com/terceiro/repositorio)**, último commit em 03/12/2026. Também é foto do **cardápio**, lida pelo Gemini (`cardapio.py`). O dono revisa numa tabela antes de salvar, e o código barra texto que parece instrução. A parte de LGPD trata do telefone do cliente, mascarado antes de ir ao rastreamento (`observabilidade.py`). Não achei gravação da imagem no código lido.
  - **O que isso diz ao Casa Cheia.** Os dois escolheram a foto sem dado pessoal. O Casa Cheia precisa da foto com risco, e por isso as barreiras da stack valem mais do que nos dois casos. A ideia que vale levar, sem copiar, é a do Mateus: **medir quanto a IA acrescenta** comparando a visão com uma linha de base sem LLM.
- **Saída.**
  - **Decisão da Ana:** o caminho principal da entrada é **digitar ou importar CSV** (Gargalo 3). A foto do **cardápio** vira extra atrás de um botão. A foto do **fechamento** vai para Escalabilidade, com anonimização no celular.
  - Com isso, a frase "o LLM nunca recebe dado pessoal" volta a valer no MVP, desde que o extra use cardápios sintéticos. Um cardápio impresso não traz dado de cliente.
  - Atenção ao valor do extra: a foto do cardápio não alimenta o motor, porque não dá CMV nem total de clientes. Serve para escolher o prato da recompensa (A2) e para o material de salão. Se custar mais de 2 horas, é a primeira coisa a ficar de fora.
  - Deixar a foto para Escalabilidade **perde pouco**: ela é um atalho para a entrada, e não a fonte do valor. O valor está no método, no catálogo e na recomendação. A perda real é uma demonstração de "IA onde faz sentido", que a tradução do "e se" (Gargalo 9) e a adaptação do material de salão já cobrem.
  - Em Escalabilidade (§5), a versão de produção anonimiza a imagem no aparelho antes do envio.

### Gargalo 9. O LLM escolhe a alavanca onde uma regra escolheria melhor

- **A regra do briefing.** "IA onde faz sentido" (p. 7). A regra desta revisão: não usar IA generativa onde a regra determinística é melhor.
- **O problema.** O catálogo tem 6 alavancas, e a escolha delas pode ser escrita como regra:

| Situação da leitura | Alavanca |
|---|---|
| Leitura básica | Pedir a leitura completa |
| Intervalo cruza o zero | A6, não mexer |
| Canibalização acima do limite e dias configuráveis | A5 |
| CMV da recompensa alto | A2 |
| Poucos check-ins por QR | A4 |

  Deixar o LLM escolher abre um risco (recomendação errada) sem ganho que a regra não dê. A banca vai perguntar "por que LLM aqui?".
- **Saída.**
  - A regra devolve as alavancas elegíveis, com o motivo.
  - O LLM faz o que só ele faz bem:
    1. explicar em português simples;
    2. adaptar o material de salão ao tom da casa;
    3. traduzir a pergunta "e se" do dono, como "e se eu tirar o 2 por 1 da sexta?", em parâmetros de `simular_cenario`.

  O item 3 é o uso de ferramentas que se justifica, e é demonstrável ao vivo.

### Gargalo 10. A trava por correspondência de números vai dar alarme falso

- **O problema.** Conferir "todo número no texto existe na saída do motor" esbarra em várias coisas:
  - formato: "R$ 1.234,50" contra 1234.5;
  - arredondamento;
  - percentuais derivados;
  - números por extenso;
  - constantes legítimas, como "2 por 1", "3 meses", "A1" ou "12 semanas".

  Cada caso vira alarme falso ou brecha [INFERÊNCIA].
- **Saída mais forte e mais barata.**
  - Gerar o texto com **marcadores**, como `{clientes_a_mais}`, em saída estruturada. O código troca o marcador pelo número formatado.
  - A trava fica como segunda camada: rejeita qualquer dígito fora de marcador que não esteja numa lista de constantes permitidas.
  - Assim a garantia vem da construção e não de expressão regular, e isso se explica em uma frase na banca.

### Gargalo 11. A unidade de medida não está definida

- **O problema.** Três unidades diferentes convivem no escopo, e nada diz como se convertem:
  - o check-in é de um usuário, que pode estar numa mesa de quatro;
  - o 2 por 1 cobre duas pessoas ou dois pratos;
  - o total do caixa pode ser de pessoas ou de comandas.

  "Canibalização: check-ins com benefício que não viraram clientes a mais" (§4) mistura check-in com cliente.
- **Saída.** Fixar "comanda" ou "pessoa" no perfil, converter o check-in com um parâmetro de pessoas por mesa e mostrar a unidade na tela. Custo: 30 minutos.

### Gargalo 12. O slide do processo não tem material para "prompts"

- **O critério.** O briefing pede "como você construiu e evoluiu os prompts e como conversou com a IA" (p. 6). O escopo não prevê nenhum registro disso.
- **Saída.**
  - Guardar os prompts em arquivos versionados (v1, v2, v3).
  - Rodar a avaliação E2 a E5 a cada versão e guardar o placar.
  - O slide mostra a tabela "versão × falhas da trava × fora do catálogo × afirmou ganho sem evidência".

  É a forma mais convincente de responder "prompts" com dado. Custo: quase zero, se começar agora.

---

## 4. Ordem de construção e o que fica opcional

**Atualização.** Com a stack definida e todas as horas disponíveis, os cortes da primeira versão viraram **opcionais**. Duas decisões ficam de pé, porque sobem a nota independentemente do tempo:
- **decidido pela Ana:** a foto sai do caminho principal. A do cardápio vira extra atrás de um botão, e a do fechamento vai para Escalabilidade, com anonimização no celular (Gargalo 8);
- **recomendado por esta revisão, ainda não decidido:** a regra escolhe a alavanca, e o LLM explica, adapta o material e traduz o "e se" (Gargalo 9). O `stack-recomendada.md` ainda põe a escolha no agente.

O resto depende só da ordem. Cada fase termina com um critério verificável no link público. A fase seguinte só começa com a anterior verde.

| Fase | Quando [HIPÓTESE, ajuste ao seu ritmo] | O que entra | Pronto quando |
|---|---|---|---|
| 1. Esqueleto no ar | Sábado à tarde | Stack, deploy, banco e uma tela com um restaurante sintético | A URL pública abre numa aba anônima |
| 2. Ponta a ponta mínimo | Sábado à noite e domingo de manhã | Gerador e motor com testes, com unidade fixa (Gargalo 11), dia como condição e campo `base` (Gargalo 2). Regra de alavanca. LLM com marcadores, trava e texto de reserva. Entrada por grade de dias e por CSV (Gargalo 3). Tela de resultado. Material de salão com texto e QR | Alguém que não é a Ana vai do começo ao fim no link, sem ajuda |
| 3. Acréscimos baratos | Domingo à tarde | Simulação de 1.000 restaurantes e efeito mínimo detectável na tela. Métrica do produto e tela "como medimos". Botão "avançar uma semana". Prompts versionados com placar. Limite de uso | `npm run avaliar` verde e o placar das versões guardado |
| 4. Extras opcionais | Domingo à noite, só com as fases 1 a 3 verdes | Foto do cardápio atrás de um botão, com cardápios sintéticos. Prévia da cartela. Lembrete da isenção como fluxo | Cada extra tem um interruptor. Desligado, o fluxo da fase 2 continua igual |
| 5. Segunda de manhã travada | Segunda de manhã | Sem código novo. Teste do link em aba anônima e no celular, slide, ensaio cronometrado de 8 minutos e das 10 perguntas da §6 | Fluxo completo duas vezes seguidas, e a tag do último deploy bom |

Fora das fases de código, no domingo depois do almoço: as três conversas com donos (Gargalo 7) e o print do card com "2 por 1" e validade (Gargalo 2).

A ordem difere do plano da §6 de `stack-recomendada.md`. Lá, a foto do fechamento entra no domingo à noite, junto com o material e a avaliação. Pela decisão da Ana, ela sai do MVP, e só a foto do cardápio entra, como extra (§8.5).

**Simplificações que continuam disponíveis se o tempo apertar.** Nenhuma delas tira nota.

| Simplificação | Economia | Efeito na nota |
|---|---|---|
| Prévia da cartela → uma imagem estática no material, ou nada | 1,5 h | Neutro. A banca não procura isso |
| Lembrete da isenção como fluxo → um cartão "faltam N semanas de isenção" na tela de resultado | 1 h | Neutro |
| Nove tabelas → cinco: restaurante, contagem diária, leitura, recomendação e material | 1 h | Neutro. Os dados continuam guardados |
| Leitura básica e completa em telas separadas → uma tela só, com o nível como estado | 1 h | Neutro |
| Importar CSV → só a grade de dias | 1 h | Pequeno. A entrada continua flexível |

**O que nunca sai.** O motor, o gerador, a trava com marcadores, a avaliação automática com a simulação de 1.000 restaurantes, a frase do garçom e o texto do cartaz, os dados guardados, o texto de reserva do LLM, o limite de uso e o slide.

---

## 5. Escalabilidade e backlog

### 5.1 O que fica para Escalabilidade

São os itens de 3 a 4 dias ou mais, ou que dependem do iFood. No slide, entram como "próximos passos", sem prometer data.

| Item | Por que fica para depois | O que precisa | Gargalo |
|---|---|---|---|
| Foto do fechamento com anonimização no aparelho | No MVP, a foto é extra com fotos sintéticas. Com dado real, o recorte ou o borrão precisa acontecer antes do envio | Recorte ou borrão no navegador; OCR local para os totais, com o LLM só confirmando; política de retenção do provedor conferida | 8 |
| Total de clientes vindo do PDV | Tira o principal atrito do dono, que é informar números | A ligação com o PDV que o iFood anunciou para o Toqan (F14), dita como proposta | 4 |
| Agregar restaurantes parecidos | Um restaurante sozinho tem pouco poder estatístico | Modelo hierárquico por categoria e região; o efeito médio da categoria como ponto de partida | 3 |
| Experimento entre restaurantes | É a prova causal do Casa Cheia para o iFood | Sorteio entre restaurantes recém-aderidos e retenção no 5º mês, conduzido pelo iFood | 6 |
| Confirmar no Portal o que o restaurante configura | Decide se A1, A3 e A5 passam a `confirmado` | Acesso ao Portal ou ao time do Comer Fora | 2 |
| Validar a dor do dono com gente | Não cabe antes de 07/12, e survey feito às pressas vale menos do que a lacuna declarada com honestidade | Survey com critério de refutação definido antes de coletar; roteiro de 3 a 5 conversas com donos de salão; teste de uso com 15 a 45 sessões no próprio link, medindo se o dono entende a leitura sem ninguém explicar | 6, e o critério Diagnóstico |
| Migração entre delivery e salão com dado real | No MVP, o delivery é sintético | Dado do restaurante, já visível a ele (F9), e o método para separar troca de canal de ganho | 4 |

### 5.2 Backlog de limitações para trabalhar depois

| # | O que falta | Como resolver | Custo estimado | Bloqueia a entrega? |
|---|---|---|---|---|
| B1 | Saber se o restaurante configura dias e horários do 2 por 1 (H1) | Print de um card com "2 por 1" e validade no mesmo card; ver o Portal com um dono parceiro; ligar para o suporte em dia útil; auditoria do app com prints datados (§8.3 da pesquisa) | 10 min para o print; 1 a 3 h para o resto | Não. O dia é condição, e A1 e A5 ficam `inferido` (Gargalo 2) |
| B2 | Histórico de antes da adesão para a diferença em diferenças | Histórico opcional de 4 a 8 semanas, por grade ou CSV; sem ele, o "antes" de cada ajuste vem das semanas coletadas; depois, PDV (§5.1) | Incluído na fase 2 da §4; PDV em semanas | Não. Sem histórico, a tela mede cada ajuste e não diz "quanto o Comer Fora trouxe" (Gargalo 3) |
| B3 | Pouco poder estatístico por restaurante | Todos os dias do período já reduzem o efeito mínimo de cerca de 24 para 13 clientes por dia (exemplo hipotético, Gargalo 3); o resto vai para Escalabilidade (§5.1) | Dias a semanas | Não |
| B4 | Leitura por foto sem vazar dado pessoal | **Resolvido em 05/12 por corte: não há foto nenhuma no MVP**, nem do cardápio nem do fechamento. O Gargalo 8 fecha, e a frase "o LLM nunca recebe dado pessoal" passa a ser estrutural em vez de política. Em produção, anonimização no aparelho antes do envio (§5.1) | 1 a 2 dias a versão de produção | Não, e deixou de ser risco |
| B5 | CMV por categoria sem fonte (H9) | Achar fonte setorial com método ou pedir o CMV ao dono na adesão; até lá, parâmetro editável e rotulado | 1 a 2 h de pesquisa | Não |
| B6 | Dor do dono validada em escala | **Foi para Escalabilidade (§5.1) em 05/12: não cabe antes de 07/12.** Até lá, a lacuna é declarada na tela e no slide, com a hipótese escrita e o que cada uma precisaria para ser testada. Depois: survey com critério de refutação, 3 a 5 conversas e card sorting dos indicadores (§4 da validação) | 3 h as conversas; 1 semana o conjunto | Não, mas é a maior perda no Diagnóstico |
| B7 | Divergência entre os tipos de benefício (blog de 26/11 contra imprensa de 12 e 13/11) | Conferir no app e no Portal; se o desconto na conta existir, entra no catálogo | 1 h | Não |
| B8 | Feriados municipais e eventos fora do calendário | Campo "semana atípica" marcado pelo dono; calendário municipal por cidade | 2 h | Não |
| B9 | Tamanho mínimo do grupo agregado (LGPD) | Decisão do jurídico do iFood; no MVP, um limite conservador e declarado (por exemplo, não mostrar grupo menor que 5) | Fora do controle da Ana | Não |
| B10 | Regressão à média e transbordo entre dias | Pôr os dois na simulação; alerta quando o início da campanha segue uma semana atípica | 2 h | Não |
| B11 | Unidade comanda × pessoa (Gargalo 11) | Parâmetro no perfil | 30 min | **Sim, no motor:** sem unidade fixa, a conta da margem fica errada |
| B12 | Satisfação da equipe com o cliente do benefício (E2 da validação) | Pergunta curta ao dono depois de cada ciclo | 1 h | Não |
| B13 | Usuário secundário (consultor) sem base (H5) | Tirar do slide ou validar com o iFood | 0 h | Não |
| B14 | Citações não literais na pesquisa (F17) e ref. 58 em 404 (F15, F16) | Corrigir as aspas; trocar a ref. 58 pela Canaltech; tirar 71% e 11% | 20 min | Não, mas um avaliador que abra a fonte vai notar |

---

## 6. Simulação da banca: as 10 perguntas mais duras

| # | Pergunta provável | O escopo atual responde? | Resposta que falta |
|---|---|---|---|
| 1 | "Onde está escrito que o dono escolhe em que dias vale o 2 por 1?" | **Não.** Nenhuma fonte trata (H1) | "Não está escrito em fonte pública. Vi no app benefícios de segunda a quinta em umas casas e de todo dia em outras. Por isso o dia é condição do método, e não alavanca principal: as alavancas que dependem disso estão marcadas como inferidas e só aparecem como segunda opção, com 'confira no Portal'." Com o print do card (B1), a resposta fica mais forte |
| 2 | "Por que isso não é uma pergunta ao Toqan, que é grátis e vai ganhar o PDV do salão?" | **Em parte.** A pesquisa diz que o Toqan não cita o salão | "O Toqan compara períodos. O Casa Cheia diz se a diferença é maior que o ruído da casa e qual ação do Comer Fora tomar, dentro das regras do benefício. Numa versão de produção, o Toqan seria a porta de entrada e traria o PDV que o iFood anunciou. Hoje essa ligação não existe, e o MVP não depende dela." (Gargalo 4) |
| 3 | "Com dois números por semana, em quantas semanas você detecta um efeito?" | **Não** | "Não peço dois números: peço todos os dias do período, o que reduz o efeito mínimo pela metade no exemplo da simulação. Mesmo assim, em muitas casas vai dar inconclusivo por semanas, e a tela diz isso em vez de inventar." (Gargalo 3) |
| 4 | "Seu teste recupera o efeito que você mesmo plantou. Isso não é circular?" | **Em parte** ("provam o método", §13) | Cobertura, falso positivo e viés com transbordo e regressão à média em 1.000 restaurantes |
| 5 | "Por que um LLM escolhe a alavanca se são 6 opções com regra clara?" | **Não**, no escopo atual | "Não escolhe. A regra escolhe; o LLM explica, adapta o material e traduz o 'e se' do dono." (Gargalo 9) |
| 6 | "Quantos donos você ouviu?" | **Não** (zero) | Três conversas no domingo (Gargalo 7) |
| 7 | "Que número prova que o Casa Cheia funcionou para o iFood, e como você testaria?" | **Não** | Retenção no 5º mês, medida com sorteio entre restaurantes recém-aderidos (Gargalo 6) |
| 8 | "E se o LLM cair agora, na demo?" | **Não** | Saída de reserva determinística, mostrada ao vivo (Gargalo 5) |
| 9 | "A foto do fechamento vai para um LLM de terceiro. E o CPF na nota?" | **Contradição** no escopo (Gargalo 8) | "No MVP não há foto do fechamento: a entrada é por digitação ou CSV, e a única foto é a do cardápio, que não tem dado de cliente. A foto do fechamento fica para a versão de produção, com anonimização no celular antes do envio." (Gargalo 8) |
| 10 | "De onde vem o 'antes' da sua diferença em diferenças?" | **Não** | "Quem tem histórico informa de 4 a 8 semanas, por grade ou CSV. Quem não tem não vê 'quanto o Comer Fora trouxe'. Vê o efeito de cada ajuste, com as semanas anteriores ao ajuste como 'antes', e a primeira semana, antes do kit chegar, é o 'antes' do material de salão." (Gargalo 3) |

**Outras que podem vir.**

- "Check-in conta mesa ou pessoa?" (Gargalo 11)
- "E se o dono errar ou inflar o número?" Resposta possível: comparar com os check-ins, porque o total do dia não pode ser menor que os check-ins do dia.
- "E se o dono só mandar as semanas boas?" Resposta possível: a simulação mede esse viés, e a tela mostra quantos dias entraram (Gargalo 3).
- "Quanto custa o LLM por restaurante por mês?"
- "Muda isto agora: a isenção passou para 2 meses." O parâmetro já está previsto no escopo, e é bom ensaiar.

---

## 7. Régua do "jeito iFood", com fonte

São todas falas de executivos do iFood à imprensa [FATO-IFOOD]. Não achei página oficial que liste os valores. A página `carreiras.ifood.com.br` carrega o texto por JavaScript e a leitura automática não trouxe conteúdo [LACUNA]. Não acrescentei valor que as fontes não dizem.

| O que a fonte diz | Quem e onde | Como o Casa Cheia fica nessa régua |
|---|---|---|
| A cultura se chama "Jeito iFood de Trabalhar". Os valores são "a inovação, o resultado, o all together e o empreendedorismo", com "sonhar grande" e "conflitos produtivos" entre os comportamentos | Raphael Bozza, VP de Pessoas. Bloomberg Línea, 26/09/2025: <https://www.bloomberglinea.com.br/negocios/no-molho-secreto-do-ifood-um-programa-que-prepara-liderancas-para-novos-projetos/> | **Resultado:** falta a métrica do produto (Gargalo 6). **Conflitos produtivos:** a banca vai questionar o método, e ganha quem defende com dado (Gargalo 3) |
| A cultura é "inegociável"; o Manifesto de IA, de abril de 2025, diz que o tema "é da empresa inteira"; a avaliação de desempenho considera IA | Bozza, Startups, 30/09/2026: <https://startups.com.br/negocios/por-dentro-do-ifood-como-cultura-e-pessoas-sustentam-o-crescimento/> | O uso de IA na construção conta. Mostre no slide como a IA ajudou a construir e como você a verificou |
| "A gente primeiro pergunta qual é o problema. Depois decide qual ferramenta usar." E também: não adianta o melhor modelo se não resolve "um problema real" ou não "gera impacto para o negócio". O "Jeito iFood de Fazer Produto" cita decisões orientadas por dados, foco em resultado de negócio, proximidade com o usuário e desenvolvimento incremental | Pablo Silva, head de Produto. TI Inside, 03/06/2026: <https://tiinside.com.br/03/06/2026/o-que-acontece-quando-agentes-de-ia-passam-a-participar-das-decisoes-de-produto/> | **Problema antes da ferramenta:** o escopo começa pelo problema, o que é bom. **Proximidade com o usuário:** falta (Gargalo 7). **Incremental:** a ordem de construção da §4, com extras atrás de interruptor, combina com essa régua |
| A adoção de IA é "resguardada com um guia com princípios e diretrizes" | Thiago Cardoso, diretor sênior de IA. Meio & Mensagem, 27/05/2026: <https://www.meioemensagem.com.br/proxxima/como-o-ifood-adota-ia-de-forma-sistemica> | O conteúdo do guia não é público [LACUNA]. Não cite princípios que não estão escritos |
| A meta com IA é ter "primeiros bons resultados, não necessariamente massivos" | Diego Barreto, CEO. Bloomberg Línea, 28/10/2025: <https://www.bloomberglinea.com.br/negocios/no-ifood-uso-de-ia-tem-impacto-crescente-sobre-o-resultado-operacional-diz-ceo/> | Combina com a honestidade do "inconclusivo, faltam N semanas" |
| Os dados que o restaurante põe no Toqan ficam criptografados e "não são utilizados atualmente para treinar modelos de terceiros" | Canaltech, 17/09/2026 (F15) | É o padrão de cuidado com dado que o iFood já comunica. O slide de riscos do Casa Cheia deve ter o mesmo cuidado (Gargalo 8) |

Uma busca por publicações do blog de tecnologia do iFood sobre experimentação e inferência causal não trouxe texto oficial. Vagas no Greenhouse citam "plataforma de experimentação" e "inferência causal" como competências [FATO-IFOOD, anúncio de vaga]. **Leitura** [INFERÊNCIA]: a banca técnica tem gente que conhece desenho de experimento. A resposta à pergunta 3 da §6 precisa estar pronta.

---

## 8. Nota refeita em 05/12, depois das decisões

**A régua.** A nota vale para o escopo como a Ana decidiu, construído até segunda. Três regras:
- decisão tomada não conta como coisa construída;
- um fato sem fonte continua com o rótulo que tem, mesmo que a decisão contorne o problema;
- recomendação desta revisão que a Ana não decidiu não conta a favor.

As decisões usadas são oito: a stack do `stack-recomendada.md`; as cerca de 40 horas de relógio; a foto do cardápio como extra e a do fechamento em Escalabilidade; a versão conservadora com o dia como condição e o campo `base`; a entrada flexível com histórico opcional; o delivery só para medir migração entre canais; o repositório fechado com deploy público e proteção de uso; e os acréscimos baratos (efeito mínimo, simulação, métrica do produto, texto de reserva e unidade).

### 8.1 Situação dos 12 gargalos

| # | Gargalo | Situação | Motivo |
|---|---|---|---|
| 1 | Ordem de construção | **Parcial** | A stack e as horas estão decididas. Nada foi construído ainda, e a §6 de `stack-recomendada.md` ainda planeja 23 horas úteis com a foto do fechamento no bloco 5. A ordem da §4 desta revisão não foi adotada lá |
| 2 | Dia do benefício sem fonte | **Parcial** | O dia virou condição, e cada alavanca tem `base: confirmado \| inferido`. O fato continua [OBS-ANA] e [INFERÊNCIA]. O case do Mateus afirma "benefício por dia e turno" a partir de prints do app, com chips "Todos os dias" e "Dia e Noite". É uma observação que converge com a da Ana, não uma fonte oficial |
| 3 | Poder, "antes" e avaliação circular | **Parcial** | Entrada flexível, histórico opcional, "antes" coletado, simulação de 1.000 restaurantes e efeito mínimo na tela estão decididos, e isso resolve a circularidade. O poder por restaurante continua baixo. A entrada flexível traz um risco novo, o dono que só informa as semanas boas, e só a simulação mede o tamanho dele |
| 4 | A leitura básica repete o Portal, e o Toqan ameaça | **Parcial** | Toqan e PDV foram para Escalabilidade, e a migração entre canais virou métrica. A leitura básica ainda repete o Portal, porque a parcela de check-ins por QR contra pelo app não foi decidida. O diferencial ainda depende de o dono informar números |
| 5 | O link pode quebrar sem a autora | **Resolvido**, como decisão | Limite de uso no LLM, cache, explicações pré-geradas para os 10 restaurantes e texto de reserva. A stack já desenha tudo. Falta construir, e a volta para um deploy anterior no plano Hobby está **não confirmada** |
| 6 | Falta a métrica do produto | **Resolvido**, como decisão | Decisão 8. Falta escrever a tela "como medimos" |
| 7 | Nenhum dono ouvido | **Aberto** | Não entrou nas decisões |
| 8 | Foto contra a promessa sobre dado pessoal | **Resolvido** | A foto do fechamento saiu do MVP. A do cardápio não traz dado de cliente, desde que o extra use cardápios sintéticos. A §7 e a §7.1 da stack ainda descrevem a foto do fechamento como caminho principal (§8.5) |
| 9 | O LLM escolhe a alavanca | **Aberto** | Não foi decidido. A §1.2 da stack ainda põe a escolha no agente, com um enum de A1 a A6 |
| 10 | Trava por expressão regular | **Aberto, com o dano contido** | A §1.2 da stack mantém a trava por expressão regular, com tolerância. O alarme falso vira texto de reserva, e não número errado. Mas constante legítima e número por extenso continuam brechas, e os marcadores não foram decididos |
| 11 | Unidade de medida | **Resolvido**, como decisão | A unidade virou parâmetro rotulado |
| 12 | Sem material para "prompts" no slide | **Aberto** | O registro de versões com placar não foi decidido |

**Placar:** 4 resolvidos, 4 parciais e 4 abertos. Os quatro abertos custam juntos cerca de 5 horas: 3 das conversas, 1 da regra, 1 dos marcadores e quase nada do registro de prompts.

### 8.2 Nota por critério

#### Diagnóstico do problema: 7,5 (antes, 7)

- **O que sustenta.**
  - A persona, o JTBD e a dor do setor, que já sustentavam o 7.
  - A métrica do produto está decidida: retenção no 5º mês, check-ins por QR como antecedente e migração entre canais.
  - O ângulo "a mensalidade vale para a minha casa?", ligado à isenção de 3 meses (F1) e à fala do CEO (F12). Nenhum dos outros seis cases usa esse ângulo, pelo que li (§8.4).
- **O que ainda segura.**
  - Nenhum dono foi ouvido (Gargalo 7). Um dos seis cases, o BoraComerFora, traz um teste com 45 sessões. O Casa Cheia chega com zero conversas.
  - O dia do benefício segue sem fonte (H1). A decisão do dono no 4º mês segue como inferência (H4).
  - A persona não é exclusiva: outros dois cases miram o dono com salão, e um deles abre com o mesmo número dos 20% [FICTÍCIO].
- **A mudança que mais sobe a nota.** Três conversas com donos no domingo, com a pergunta sobre os dias do benefício. Ela fecha o Gargalo 7 e pode fechar o 2.

#### Solução funcionando: 7 (antes, 5)

- **O que sustenta.**
  - A stack está definida, com setup em ordem e testes que rodam sem rede e sem crédito.
  - Limite de uso, texto de reserva e recomendações pré-calculadas estão decididos.
  - Há horas para o escopo, e a §4 dá fases com critério de "pronto".
- **O que ainda segura.**
  - Nada está construído, e pela régua isso pesa.
  - O plano da stack contradiz as decisões: 23 horas úteis, a foto do fechamento no bloco 5 e um corte que tira o cardápio e mantém o fechamento, o contrário do que a Ana decidiu. Se a construção seguir esse plano, constrói a peça errada.
  - O escopo cresceu: CSV, histórico opcional, simulação, série sintética de delivery e o extra do cardápio.
  - PGlite com Drizzle e a volta de deploy no Hobby estão **não confirmados**.
- **A mudança que mais sobe a nota.** Antes do primeiro commit, alinhar a §6 da stack com a ordem da §4 desta revisão. Depois, pôr o esqueleto no ar ainda hoje.

#### Profundidade da construção: 8,5 (antes, 8)

- **O que sustenta.**
  - O motor separado do LLM, como antes.
  - A simulação de 1.000 restaurantes com o efeito mínimo na tela resolve a avaliação circular.
  - O campo `base`, a leitura de CSV por código determinístico e a unidade como parâmetro.
  - As sete barreiras de privacidade testáveis sem API, e o cliente falso do LLM nos testes.
- **O que ainda segura.**
  - O agente ainda escolhe a alavanca (Gargalo 9).
  - A trava ainda é por expressão regular (Gargalo 10).
  - O desenho de medição é mais fraco que o sorteio por cliente do case do Mateus (§8.4). A defesa existe, mas precisa estar pronta.
- **A mudança que mais sobe a nota.** A regra escolhe a alavanca, e o LLM explica e traduz o "e se". O texto sai com marcadores, e o código põe os números.

#### Visão de negócio: 7,5 (antes, 6)

- **O que sustenta.**
  - A métrica para o iFood, com o experimento entre restaurantes como prova.
  - A migração entre canais como métrica de negócio.
  - Toqan e PDV como proposta, sem afirmar funcionalidade que não existe.
  - A ligação com a mensalidade e com o fim da isenção.
- **O que ainda segura.**
  - Não há conta de sensibilidade em número, porque não foi decidida.
  - A série de delivery é sintética e não prova migração, só mostra como seria medida.
  - O "provar o retorno ao dono" também está no case do Mateus.
- **A mudança que mais sobe a nota.** Um slide "o que o iFood ganha", com a retenção no 5º mês e uma conta de sensibilidade sobre os números fictícios do briefing, rotulados como fictícios.

#### Domínio da sua solução: 7,5 (antes, 7)

- **O que sustenta.**
  - CMV e unidade como parâmetros rotulados, e o modelo trocado por variável de ambiente.
  - Cada decisão cabe numa frase, e o campo `base` explica o que é confirmado e o que é inferido.
- **O que ainda segura.**
  - O `stack-recomendada.md` descreve outra coisa: a foto do fechamento como caminho principal, o Sonnet como escolha já feita e o slide de APIs com "a foto vira 2 números". Apresentar a partir dele mostra contradição à banca.
  - Não foram decididos o arquivo de configuração para mudanças ao vivo, o ensaio dessas mudanças nem o registro de versões de prompt (Gargalo 12).
- **A mudança que mais sobe a nota.** Começar hoje o registro de versões de prompt com o placar da avaliação. Ensaiar três mudanças ao vivo: isenção de 3 para 2 meses, CMV e unidade.

**Média: (7,5 + 7 + 8,5 + 7,5 + 7,5) / 5 = 7,6.** A nota antiga era 6,6 (§8B). A diferença até os 8,5 da estimativa anterior são quatro recomendações que a Ana não decidiu: as conversas com donos, a regra escolhendo a alavanca, as versões de prompt e o ensaio de mudança ao vivo.

### 8.3 Os 3 riscos que mais podem derrubar a nota na segunda

1. **O fluxo não fechar ponta a ponta porque a construção seguiu o plano da stack.** A §6 da stack põe a foto do fechamento no domingo à noite e corta o item errado. Derruba Solução e Domínio. Sinal de alarme: domingo ao meio-dia sem o fluxo inteiro na URL. Defesa: a ordem da §4 e os extras atrás de botão.
2. **"Por que não sortear clientes?"** O sorteio por cliente é o desenho do case do Mateus e é o que um avaliador com experiência em experimento pensa primeiro. Sem resposta pronta, derruba Profundidade e Domínio. A resposta: o Casa Cheia mede um benefício que o iFood mostra a todos, então sortear cliente exigiria mexer no produto do iFood. A prova causal forte é o experimento entre restaurantes, que é do iFood. A simulação mostra o que a diferença em diferenças consegue ver.
3. **"Quantos donos você ouviu?" seguida de "onde está escrito que o dono escolhe os dias?"** Com zero conversas e a premissa sem fonte, as perguntas 6 e 1 da §6 em sequência derrubam Diagnóstico e Domínio. Defesa: as três conversas e o print do card com "2 por 1" e a validade.

### 8.4 Os outros seis cases públicos

A sessão de stack achou seis repositórios do mesmo case (§9 de `stack-recomendada.md`). Li em 05/12/2026 o README e a descrição de cada um. Em dois deles, li também parte do código. Não executei nada nem abri os sites.

| Repositório | Último commit | Para quem e o quê | Sobreposição com o Casa Cheia |
|---|---|---|---|
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | 23/11/2026 | Dono com salão. O cliente faz check-in e ganha um convite para voltar num horário vazio. Kit montado a partir da foto do cardápio, plano semanal e assistente. 1 em cada 10 clientes fica sem convite, e o painel compara os dois grupos, com intervalo de 95% e quatro estados, entre eles "ainda não dá para afirmar" | **Alta.** Mesma persona, o mesmo número dos 20% [FICTÍCIO], kit com QR e cartão do garçom, margem incremental com intervalo, contraste com o Toqan e números por referência no texto da IA |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | 27/11/2026 | Restaurante. Diagnóstico de horários de pouco movimento, campanha com teto de margem e kit com QR e roteiro de 15 segundos para a equipe. Mede acessos e resgates de cupom | **Média.** Persona e kit. Pelo README, não mede efeito contra uma comparação |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | 03/12/2026 | Cliente e restaurante. Agente que recomenda restaurante, fila, reserva e totem. Painel do restaurante com copiloto e foto do cardápio | **Baixa** |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | 28/11/2026 | Sem README. Pela estrutura do código, um concierge para o cliente, reserva, divisão da comanda e uma área do parceiro com métricas | **Baixa.** Li só a estrutura de pastas |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | 30/11/2026 | Jovem que quer sair. Feed de experiências e convite pelo WhatsApp. Teste com 45 sessões em 30/11 | **Nenhuma** no produto. Sobe a régua de "como medir", porque trouxe uso medido |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | 22/11/2026 | Grupo de amigos decidindo onde comer. "O algoritmo decide e a IA explica" | **Nenhuma** no produto. O princípio de a regra decidir e a IA explicar é o mesmo, então não diferencia |

**Onde o Casa Cheia se diferencia.**
1. **Mede o benefício que o Comer Fora já tem**, o 2 por 1 e a cartela, contra a mensalidade, para a decisão de ficar depois da isenção. O case do Mateus cria uma mecânica nova, o convite, e mede essa mecânica.
2. **Não pede dado do cliente.** Usa o total que o restaurante já tem. O case do Mateus recebe o e-mail real de quem testa e declara isso como risco aceito.
3. **Calibra o método.** Efeito mínimo detectável e simulação de 1.000 restaurantes, com transbordo e regressão à média. No README do Mateus vi o intervalo e o estado "amostra insuficiente". Não vi efeito mínimo nem simulação de cobertura, mas não li a especificação inteira.
4. **Catálogo restrito às regras públicas do benefício**, com a base confirmada ou inferida de cada ação.
5. **Métrica para o iFood ligada ao modelo de receita**: retenção no 5º mês, quando a mensalidade já é paga.

**Onde perde.** No desenho causal. O sorteio por cliente é mais forte que a diferença em diferenças entre dias com total informado pelo dono. A resposta está no risco 2 da §8.3.

**Quanto pesa.**
- **No Diagnóstico:** a persona e a dor não são exclusivas. O que destaca é o ângulo da mensalidade. Se o slide abrir com "só 20% divulgam no salão", igual ao do Mateus, perde de 0,5 a 1 ponto. Aberto pela pergunta "o Comer Fora vale os R$ 99 para a minha casa?", o 7,5 se mantém.
- **Na Visão de negócio:** a retenção no 5º mês é o que separa o Casa Cheia do case do Mateus. Sem ela no slide, os dois parecem a mesma ideia.
- **Duas coisas que não sei.** Primeiro, se a mesma banca vai ver esses cases: o do Mateus foi publicado em 22 e 23/11 e pode ser de outra turma [LACUNA]. Segundo, o Mateus, a Julia e a Catarina citam "opção 2" e "opção 3" do case, como "faça o dono do restaurante entrar, divulgar no salão e ter mais retorno com isso". O PDF de 10 páginas não tem opções numeradas, e é o mesmo PDF da Ana e o que está no repositório do Fernando. Pode existir outro material, de uma sessão ou de uma versão anterior [LACUNA]. Vale a Ana conferir se recebeu algo além do PDF.

### 8.5 Pontos do `stack-recomendada.md` que contrariam as decisões

Não mexi no arquivo. Cabe à Ana decidir o que muda.

| Onde | O que diz | Decisão que contraria |
|---|---|---|
| §6, abertura | "cerca de 23 horas úteis" | Cerca de 40 horas de relógio (decisão 2) |
| §6, bloco 5 | "Foto do fechamento → totais → confirmação" no domingo à noite | A foto do fechamento vai para Escalabilidade (decisão 3) |
| §6, "O que cortar", item 1 | Corta a foto do cardápio e mantém a do fechamento | O contrário: o cardápio é o extra, e o fechamento sai (decisão 3) |
| §6, "O que cortar", item 4 | "Ciclo semanal com histórico" como corte | O histórico opcional faz parte da entrada flexível (decisão 5) |
| §7, risco "LGPD na foto de caixa", e §7.1 | O diagrama começa pela foto do fechamento, como caminho principal | A entrada principal é digitar ou importar CSV (decisão 3) |
| §1, tabela, e §8, frase do slide | Sonnet 5.5 para o agente e a visão, "escolhido pelo eval"; "a foto vira 2 números" | O desenvolvimento é no Haiku, e o modelo da demo sai do eval (a própria §5.1 diz isso). A frase afirma o resultado antes de o eval rodar. E a foto de 2 números saiu do MVP |
| §5.1, §5.1.3 e §5.2 | Custo com 5 fotos por sessão; "a foto vira campo digitado"; "Foto sem crédito" | A foto do fechamento saiu. As contas e as linhas sobre foto mudam |
| §4.3, linha E1 | "O motor recupera o efeito plantado em 9 de 10" | É a avaliação circular do Gargalo 3. Falta a linha da simulação de 1.000 restaurantes (decisão 8) |
| §1.2 | O agente escolhe a alavanca; trava por expressão regular | Não contraria decisão, mas mantém abertos os Gargalos 9 e 10 |
| §9 | O case do Mateus "lê foto com OCR local, sem mandar a imagem para o LLM" | No código, o OCR é só a linha de base da avaliação, e o produto manda a imagem a um modelo de visão (Gargalo 8) |

**Continuam sem confirmação:**
- PGlite com Drizzle (§4.3);
- se a recarga automática da Anthropic vem ligada (§5.1.1);
- a volta para um deploy anterior no plano Hobby da Vercel (§7);
- a retenção de dados da API da Anthropic (§7);
- o tempo de cold start da Vercel (§1).

---

## 8B. Notas antes das decisões, mantidas para comparação

Primeira versão desta revisão: média **6,6**, com Solução funcionando 5. Depois que a stack foi definida, a Solução foi a 6 e a média a 6,8. As subseções abaixo são essa versão. Entre parênteses, a nota que supunha todas as recomendações aplicadas.

### 8B.1 Diagnóstico do problema: 7 (com as mudanças, 8,5)

- **O que sustenta a nota.**
  - Persona clara: dono independente com salão, parceiro do iFood.
  - JTBD do dono e do iFood.
  - Dor ancorada no setor: 65% das casas com prejuízo citam queda de clientes [FATO 🇧🇷, FGV/Abrasel, ref. 47 da pesquisa].
  - O alerta do #Logout de 2019 [FATO, ref. 54].
  - Leitura correta de que o CEO não quer receita de mensalidade (F12).
  - Separação clara entre uso e resultado.
- **O que tira do 10.**
  - Nenhum dono ouvido (Gargalo 7).
  - A métrica de sucesso do produto não está escrita (Gargalo 6).
  - A premissa dos dias configuráveis não tem fonte (Gargalo 2).
  - Quase toda a evidência de indicador é dos EUA e de cupom pré-pago (§1 da validação).
- **A mudança que mais sobe a nota.** Três conversas com donos no domingo, com uma frase real no slide.

### 8B.2 Solução funcionando: 6, era 5 na primeira versão (com as mudanças, 8,5)

- **O que sustenta a nota.** O fluxo de 6 passos está desenhado, o modelo de dados existe, há dois níveis de leitura e a leitura básica funciona sem entrada do dono.
- **O que tira do 10.**
  - Nove peças sem ordem de construção, com o risco de nada rodar ponta a ponta (Gargalo 1). A stack, que pesava na primeira versão, já está definida.
  - O escopo não prevê saída de reserva para falha do LLM (Gargalo 5). A stack já prevê, e falta levar ao escopo.
  - Quem cria um restaurante do zero só vê "inconclusivo", porque falta o botão de avançar semanas.
- **A mudança que mais sobe a nota.** Seguir as fases da §4: esqueleto no ar antes de qualquer prompt, e extras só com o fluxo ponta a ponta verde.

### 8B.3 Profundidade da construção: 8 (com as mudanças, 9)

- **O que sustenta a nota.**
  - Motor determinístico separado do LLM.
  - Trava de números.
  - Catálogo fechado que respeita as regras públicas do benefício.
  - Gerador com efeito plantado (positivo, nulo e só canibalização).
  - Avaliação automática a cada mudança de prompt.
  - Teste de injeção de prompt.

  É a peça mais forte do case.
- **O que tira do 10.**
  - A avaliação E1 é circular (Gargalo 3).
  - A trava por expressão regular é frágil (Gargalo 10).
  - O LLM escolhe a alavanca (Gargalo 9).
  - A unidade de medida não está definida (Gargalo 11).
- **A mudança que mais sobe a nota.** Simular 1.000 restaurantes, com cobertura, falso positivo, viés com transbordo e efeito mínimo detectável, e mostrar o gráfico no material extra.

### 8B.4 Visão de negócio: 6 (com as mudanças, 8)

- **O que sustenta a nota.**
  - Boa leitura estratégica: ecossistema contra mensalidade (F12).
  - Casos internacionais com a lição certa: o restaurante paga por resultado visível (§4 da pesquisa).
  - Risco de margem.
- **O que tira do 10.**
  - Não diz que resultado o produto gera **para o iFood** em número, nem como o iFood mediria (Gargalo 6).
  - O posicionamento diante do Toqan com PDV está fraco (Gargalo 4).
  - Não usa o sinal mais forte do briefing, só 20% divulgam no salão [FICTÍCIO], como métrica central.
- **A mudança que mais sobe a nota.** Uma tela e um slide com a métrica principal (retenção no 5º mês), a métrica antecedente (check-ins por QR) e o experimento entre restaurantes. Pode haver uma conta de sensibilidade com os números fictícios do briefing, rotulados: 400 mil restaurantes, dos quais 25% com salão [FICTÍCIO]. Por exemplo: "cada ponto de retenção a mais em N restaurantes significa…".

### 8B.5 Domínio da sua solução: 7 (com as mudanças, 8,5)

- **O que sustenta a nota.**
  - O escopo mostra escolhas justificadas e limites declarados (§13).
  - Parâmetros previstos, como a duração da isenção.
  - Rastreio de fonte por etiqueta.
- **O que tira do 10.**
  - Três perguntas da §6 (1, 3 e 10) não têm resposta hoje.
  - Peças complexas, como a diferença em diferenças e a leitura por foto, aumentam a chance de não conseguir mudar a solução ao vivo. Com a foto atrás de um interruptor, sobra a diferença em diferenças.
- **A mudança que mais sobe a nota.** Pôr catálogo, limite de canibalização, CMV, duração da isenção e unidade num arquivo de configuração. Ensaiar três mudanças ao vivo e responder as 10 perguntas em voz alta, cronometradas.

**Média: (7 + 6 + 8 + 6 + 7) / 5 = 6,8.** Com as decisões desta atualização, a estimativa vai a (8,5 + 8,5 + 9 + 8 + 8,5) / 5 = 8,5.

---

## 9. As três expectativas da página 7

| Expectativa | Situação no escopo atual | O que falta |
|---|---|---|
| **Funciona de verdade.** "Interface, lógica e dados guardados. Alguém consegue usar do começo ao fim." | **Em parte.** Interface, lógica e modelo de dados estão desenhados, mas nove peças sem ordem ameaçam o "começo ao fim" (Gargalo 1), e o escopo não prevê saída de reserva (Gargalo 5), que a stack já prevê | Fases da §4, com extras atrás de interruptor; texto de reserva e limite de uso; botão "avançar uma semana"; teste em aba anônima |
| **IA onde faz sentido.** "No produto, na construção ou nos dois. Uma conversa com IA, sozinha, não é um produto." | **Atende, com ressalva.** O cálculo é determinístico e o LLM explica, o que está certo. A ressalva é que o LLM escolhe a alavanca (Gargalo 9) e a leitura por foto contradiz a promessa sobre dado pessoal (Gargalo 8). O uso de IA na construção não aparece no escopo | Regra escolhe a alavanca; LLM explica, adapta o material e responde o "e se"; slide com a IA na construção e o placar de avaliação por versão de prompt (Gargalo 12) |
| **Para quem e como medir.** "Deixe claro quem usa e qual número mostra que funcionou." | **Em parte.** "Para quem" está claro. "Qual número" existe para o efeito do benefício no restaurante, mas não para o produto (Gargalo 6) | Retenção no 5º mês, check-ins por QR como métrica antecedente, migração entre delivery e salão como métrica de negócio, com delivery sintético no MVP, e o experimento entre restaurantes |

---

## 10. Fontes abertas nesta revisão

Todas acessadas em 05/12/2026.

1. iFood para Parceiros. *iFood pra Comer Fora: como atrair novos clientes para o salão e fazer eles voltarem.* Publicado e atualizado em 26/11/2026. <https://blog-parceiros.ifood.com.br/comer-fora/>
2. iFood para Parceiros. *Como utilizar a pausa programada no iFood.* Publicado em 13/04/2022 e atualizado em 07/07/2025. <https://blog-parceiros.ifood.com.br/pausa-programada/>
3. InfoMoney/Agência O Globo, 16/09/2026. <https://www.infomoney.com.br/business/ifood-lanca-servico-de-entrega-para-lojas-fora-do-app-em-parceria-com-nuvemshop/>
4. Central do Varejo, sem data na página. <https://centraldovarejo.com.br/ifood-investe-na-tagme-e-expande-o-comer-fora-para-mais-de-50-cidades/>
5. 55content, 17/09/2026. <https://55content.com.br/noticia/ifood-amplia-programa-pra-comer-fora-para-mais-de-50-cidades/>
6. Seu Crédito Digital, 30/04/2026. <https://seucreditodigital.com.br/ifood-comer-fora-funcao-restaurantes/>
7. GiroNews, 17/09/2026. *iFood lança Toqan, IA para gestão de restaurantes.* <https://gironews.com/food-service/ifood-lanca-toqan-ia-para-gestao-de-restaurantes/>
8. Canaltech, 17/09/2026. <https://canaltech.com.br/apps/ifood-lanca-ia-que-ajuda-restaurantes-a-vender-mais-e-envia-relatorios-pelo-whatsapp>
9. Diário do Rio, 12/11/2026. <https://diariodorio.com/rio-de-janeiro/2026/11/12/ifood-lanca-no-rio-aplicativo-de-descontos-para-quem-prefere-comer-fora.html>
10. GiroNews, 01/12/2026. *Google lança recurso de IA para reservas de mesas em restaurantes.* <https://gironews.com/food-service/google-lanca-recurso-de-ia-para-reservas-de-mesas-em-restaurantes/>
11. Planalto. Lei 13.709/2018 (LGPD), texto compilado. <https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm>
12. Bloomberg Línea, 26/09/2025. *No 'molho secreto' do iFood, um programa que prepara líderes para novos projetos.* <https://www.bloomberglinea.com.br/negocios/no-molho-secreto-do-ifood-um-programa-que-prepara-liderancas-para-novos-projetos/>
13. Startups, 30/09/2026. *Por dentro do iFood: como cultura e pessoas sustentam o crescimento.* <https://startups.com.br/negocios/por-dentro-do-ifood-como-cultura-e-pessoas-sustentam-o-crescimento/>
14. TI Inside, 03/06/2026. *O que acontece quando agentes de IA passam a participar das decisões de produto.* <https://tiinside.com.br/03/06/2026/o-que-acontece-quando-agentes-de-ia-passam-a-participar-das-decisoes-de-produto/>
15. Meio & Mensagem, 27/05/2026. *Como o iFood adota IA de forma sistêmica.* <https://www.meioemensagem.com.br/proxxima/como-o-ifood-adota-ia-de-forma-sistemica>
16. Bloomberg Línea, 28/10/2025. *No iFood, uso de IA tem impacto crescente sobre o resultado operacional, diz CEO.* <https://www.bloomberglinea.com.br/negocios/no-ifood-uso-de-ia-tem-impacto-crescente-sobre-o-resultado-operacional-diz-ceo/>
17. Repositório *repositorio-de-terceiro*, último commit em 23/11/2026. Código lido em 05/12/2026, sem executar: <https://github.com/terceiro/repositorio>
18. Repositório *repositorio-de-terceiro*, último commit em 03/12/2026. Código lido em 05/12/2026, sem executar: <https://github.com/terceiro/repositorio>

**Páginas que falharam.**

- `blog-parceiros.ifood.com.br/ia-para-restaurante/`, `/toqan-para-restaurantes/` e `/ifood-ia/`: erro 404.
- `carreiras.ifood.com.br`: a página carrega o texto por JavaScript, e a leitura automática não trouxe conteúdo.

**Fontes da pesquisa que não reabri** e que continuam valendo como estavam etiquetadas lá: os estudos acadêmicos (refs. 1 a 11 e 39 a 50), os casos internacionais (refs. 53 a 56) e a página de ferramentas de parceiros (ref. 52).
