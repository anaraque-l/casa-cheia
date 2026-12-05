# Escopo do MVP: Casa Cheia, o copiloto de salão do Comer Fora

Fechado em 05/12/2026 e revisto três vezes no mesmo dia: pela falta de integração com o caixa, pelas regras públicas do benefício e pela LGPD. Revisto de novo em 05/12/2026 para incluir o sorteio de turnos (§4) e o cartão de ação (§7), aceitos pela Ana a partir de `proposta-controle-acoes-mcp-visao.md`. Revisto uma quarta vez em 05/12/2026 para escrever seis decisões que existiam só na prosa da `revisao-gargalos-escopo.md` e não tinham chegado a este documento: a base de cada alavanca (§6), a entrada flexível do dono (§3 e §7), o antes construído com as semanas coletadas (§4), a unidade comanda × pessoa (§4 e §9), a simulação de mil restaurantes (§11) e a métrica do próprio produto (§12).

**Escopo fechado em 05/12/2026 para a entrega de 07/12.** Daqui para a frente, mudança de comportamento não entra: o que aparecer vai para a §15 ou para a Escalabilidade (§5.1 da `revisao-gargalos-escopo.md`). A única decisão que segue aberta está na §15 e precisa ser fechada antes do primeiro commit, não durante. A partir deste ponto, quem manda na construção é a `spec-implementacao-casa-cheia.md`, que cita este documento e não repete regra dele. Base: `pesquisa-comer-fora-discover-define.md` (§2.2, §2.3, §3B.3, §6.3, §9.5 e §9.6). As etiquetas seguem as desse documento. Todo o produto roda com dados sintéticos, marcados assim na tela; nenhum dado pessoal real entra no MVP.

## 1. Proposta

**Em uma frase.** O Casa Cheia mostra ao dono, em reais, quantos clientes novos o Comer Fora trouxe ao salão e o que fazer, no app e no próprio salão, para trazer mais.

**Por que não é "o Comer Fora se paga?".** Essa pergunta põe o produto do iFood no banco dos réus. O CEO já disse que o Comer Fora não existe para gerar receita com a mensalidade [FATO-IFOOD, §2.3]. O iFood ganha quando o restaurante fica, divulga no salão e traz o consumidor de volta (JTBD do iFood, §9.2). A medição honesta continua, mas como meio de ajustar.

**Retenção é o efeito do ciclo, não um evento no 3º mês.** O produto trabalha em ciclos semanais desde a 1ª semana. Até o fim da isenção, o dono já fez 3 ou 4 ajustes e viu o efeito de cada um. Resultado fraco vira uma alavanca nova, não uma sugestão de cancelar. O fim da isenção é só um lembrete, com um resumo do trimestre (passo 6). O produto não esconde resultado ruim: o dono vê o próprio caixa e perceberia. O #Logout de 2019 mostra o que acontece quando o desconto come a margem e ninguém mede [FATO, ref. 54].

**Para quem.** Dono de restaurante independente com salão, parceiro do iFood, que entrou no Comer Fora. A condição atual é de 3 meses isentos e depois R$ 99 por mês [FATO-IFOOD, ref. 57]. Um usuário secundário possível é o consultor dos 30 dias de onboarding (§2.2) [HIPÓTESE].

## 2. O que o restaurante controla no benefício, pelas fontes públicas

Conferido em 05/12/2026 no blog oficial de parceiros (ref. 57, de 26/11/2026) e na página de pausa programada (iFood para Parceiros, atualizada em 07/07/2025). Não temos acesso a conta de restaurante.

| Pergunta | O que as fontes dizem | Etiqueta |
|---|---|---|
| A recompensa e o programa de selos | O restaurante define o programa de selos e a recompensa | [FATO-IFOOD] |
| Quando a recompensa é liberada | Na visita do último selo, resgatada na hora; não é possível configurar outro momento | [FATO-IFOOD] |
| O 2 por 1 | Só na primeira visita, "conforme a regra da casa". A página não define o que a regra da casa cobre | [FATO-IFOOD] + [LACUNA] |
| Dias de validade | Um benefício "de segunda a quinta" aparece no app do consumidor, o que sugere que a regra da casa cobre dias | [OBS-ANA] → [INFERÊNCIA] |
| Horário de validade | Nenhuma fonte trata | [LACUNA] |
| Ligar ou desligar o benefício | As duas mecânicas "ficam sempre ligadas ao mesmo tempo", e a contratação é conjunta. Não há menção a pausar | [FATO-IFOOD]; pausa [LACUNA] |
| Pausa e feriado | A pausa programada do Portal fecha a loja no app; a página a recomenda para Natal, ano-novo e Páscoa. É função da loja de delivery e não cita o Comer Fora | [FATO-IFOOD]; efeito no Comer Fora [LACUNA] |
| Limite de quantidade por dia, turno, pessoa ou mesa | Nenhuma fonte trata. O único limite explícito é o 2 por 1 valer só na primeira visita | [LACUNA] |
| Antifraude | Palavra-chave do dia para validar a visita, com adesão opcional | [FATO-IFOOD] |

**Consequência.** O catálogo (§6) não recomenda nada que dependa de pausa ou de limite de quantidade. Onde a alavanca depende da regra da casa, a tela diz que isso precisa ser conferido no Portal.

## 3. De onde vem cada dado, e o mínimo que o dono precisa informar

O Comer Fora não integra com o caixa: o garçom orienta o cliente e lança o pedido normalmente [FATO-IFOOD, ref. 57]. O check-in é o único registro digital da visita, e só acontece quando há benefício (§6.3). Por isso o produto tem dois níveis de leitura, e o primeiro não pede nada ao dono.

| Nível | O dono informa | O que o produto mostra | O que não mostra |
|---|---|---|---|
| **Básico** | Nada | Uso do benefício, a partir do check-in: primeiras visitas, retornos pela cartela e parcela de quem já pedia delivery da casa. Mais o custo estimado do benefício com o CMV padrão da categoria | Se a visita foi incremental. A tela diz isso: "isto é uso, não resultado" |
| **Completo** | Uma vez: ticket médio e CMV, digitados, por prato ou pelo padrão da categoria. Depois, o total de clientes por dia, **pelo caminho que ele preferir e no ritmo que ele conseguir** | Clientes a mais, canibalização e margem incremental | Nada além do que o método permite (§4) |

**A entrada é flexível, e nada é obrigatório por semana.** A versão anterior deste documento pedia "1 foto do fechamento ou 1 número por semana", o que são duas exigências disfarçadas de uma: um formato e uma cadência. Nenhuma das duas se sustenta. O dono informa o total de clientes de **todos os dias do intervalo que ele tiver**, e escolhe como: a grade do dia na tela, ou um arquivo exportado do caixa. Dia sem dado fica em branco e o motor trabalha com o que tem, dizendo na tela quantos dias faltam para a leitura fechar. Quem manda dia a dia fecha a leitura mais cedo; quem manda uma vez por mês fecha mais tarde. A diferença aparece como prazo, não como bloqueio.

**A foto do fechamento do caixa foi cortada em 05/12/2026**, junto com a do cardápio. O motivo é a §5: enquanto a foto existia, a frase "o LLM nunca recebe dado pessoal" era falsa, porque a página de totais de um fechamento carrega nome de garçom, às vezes CPF, e a promessa dependia de um extrator acertar o recorte toda vez. Cortar troca uma promessa condicional por uma verdade estrutural, e devolve cerca de 5 horas de construção. O que se perde é o atalho de digitação; a grade do dia cobre o mesmo dado em menos cliques do que parece, porque não há cadência obrigatória (um mês inteiro entra de uma vez). A foto com anonimização no próprio aparelho fica para Escalabilidade.

## 4. Método e nível de evidência

Não dá para usar um grupo de controle por usuário: quem não vê o benefício não tem motivo para fazer check-in, e a visita fica invisível. Dá para sortear **turnos**, onde a alavanca é do dono. O motor usa a comparação mais forte que cada alavanca permite e mostra o nível de evidência na tela.

- **Evidência forte: sorteio de turnos em pares.** Vale para a A4, divulgar no salão, que depende só do restaurante.
  - **Unidade:** um turno em que o benefício vale, como o jantar de terça. Turno sem benefício não entra, porque não tem check-in.
  - **Par:** o mesmo turno em duas semanas seguidas. O app sorteia, com seed registrada, em qual das duas o kit de salão fica ligado: display na mesa e frase do garçom. Na outra, o kit fica guardado. Quem sorteia é o app, não o dono, e o calendário sai no começo do ciclo.
  - **Resultado:** primeiras visitas por check-in no turno, que é dado agregado e não pede nada ao dono. No nível completo, o total de clientes do dia mostra se a divulgação trouxe gente nova ou só converteu quem já estava no salão.
  - **Conta:** em cada par, d = primeiras visitas no turno ligado − no turno desligado. O efeito é a média dos d. O intervalo sai por inferência por sorteio: o motor refaz o sorteio milhares de vezes, trocando o sinal de cada d ao acaso. Não supõe distribuição normal.
  - **Cumprimento:** no fim do turno, o dono responde com um toque se o display ficou na mesa. A análise conta pelo sorteio (intenção de tratar) e mostra a taxa de cumprimento.
  - **Vazamento:** quem viu o display num turno ligado e volta num desligado faz check-in no controle. Isso diminui o efeito medido; o erro é conservador.
- **Evidência média.** O benefício vale em alguns dias e não em outros, pela regra da casa. O motor compara o dia com benefício a um dia parecido sem benefício, antes e depois do início (diferença em diferenças).
- **Evidência fraca.** O benefício vale todos os dias. Sobra o antes e depois, que é o que o iFood já orienta. A tela diz que essa comparação não separa o efeito do benefício de estação, clima ou evento.
- **Semanas atípicas.** Feriados nacionais vêm de calendário público e ficam fora da leitura, sem depender de configuração do restaurante.
- **O "antes" é construído, não exigido.** O produto não pede histórico para começar, porque pedir histórico a quem não tem sistema de caixa é pedir o que não existe. A linha de base sai das próprias semanas coletadas: as primeiras semanas do ciclo viram referência das seguintes. O sorteio de turnos não precisa de antes nenhum, porque a comparação acontece dentro do par. Histórico de 4 a 8 semanas é opcional; quando existe, aperta o intervalo e antecipa a primeira leitura. A tela diz qual dos dois casos está valendo e a partir de que data a conta é confiável.
- **A unidade de contagem é declarada, sempre.** Comanda e pessoa não são a mesma coisa, e trocar uma pela outra erra a margem na mesma proporção do erro: uma casa com três pessoas por comanda infla o resultado em três vezes se a contagem de comandas for lida como contagem de gente. Por isso toda contagem que entra no produto declara sua unidade, comanda ou pessoa. O motor converte tudo para pessoas por um fator por restaurante, informado pelo dono ou tomado do padrão da categoria, e mostra o fator ao lado do número que ele gerou. O ticket médio tem de vir na mesma unidade do fator, e a tela recusa a combinação em que as duas discordam.

O motor calcula:

- **Primeiras visitas a mais pela divulgação:** média das diferenças nos pares de turnos sorteados, com o intervalo por sorteio. Só para a A4.
- **Clientes a mais:** variação no dia com benefício menos a variação no dia de comparação.
- **Canibalização:** check-ins com benefício que não viraram clientes a mais, ou seja, benefício dado a quem viria de qualquer jeito.
- **Retorno pela cartela:** é a fidelização que o produto quer. A visita da cartela é a preço normal; só a visita da recompensa custa. Por isso o custo da recompensa é rateado entre as visitas da cartela.
- **Margem incremental:** clientes a mais × ticket × (1 − CMV) − custo do 2 por 1 − recompensas rateadas.

## 5. LGPD e dados pessoais

- **O MVP não usa dado pessoal real.** Restaurantes, clientes e check-ins são sintéticos, como manda a premissa de partida.
- **O que o dono informa é dado do negócio**, não dado de pessoa: total de clientes, ticket médio, CMV. Dado pessoal é o que se relaciona a pessoa natural identificada ou identificável (Lei 13.709/2018, art. 5º, I).
- **Nenhuma imagem entra no produto.** Não há upload de foto em lugar nenhum do MVP: nem do cardápio, nem do fechamento do caixa (§3). O produto só recebe número digitado, arquivo de números e os agregados que ele mesmo gera.
- **Check-in é dado pessoal do consumidor, e o controlador é o iFood.** O Comer Fora já mostra ao restaurante o perfil de cada cliente, com frequência, preferências e histórico, e permite CRM 1:1 (ref. 57). O Casa Cheia não precisa disso: usa **só contagens agregadas** e não mostra grupo pequeno o bastante para identificar alguém. O tamanho mínimo do grupo é decisão a validar com o jurídico do iFood [LACUNA].
- **O LLM nunca recebe dado pessoal.** Ele recebe só a saída agregada do motor. Isso também reduz o efeito de uma injeção de prompt. A frase é literal desde o corte da foto: não é uma política que um extrator precisa cumprir, é uma consequência de não existir caminho por onde dado pessoal chegue. É a diferença entre prometer e não poder descumprir, e é assim que ela deve ser defendida.
- **Dado anonimizado sai do escopo da LGPD** quando a anonimização não pode ser revertida (art. 12). Se as agregações cumprem isso é avaliação jurídica, não nossa.

## 6. Catálogo fechado de alavancas

O agente só recomenda o que está aqui. A coluna "depende de" separa o que confirmamos do que é aposta.

| # | Alavanca | Base | Depende de |
|---|---|---|---|
| A1 | Concentrar o 2 por 1 nos dias ociosos e tirá-lo do dia de pico vizinho | inferido | Que a regra da casa cubra dias [INFERÊNCIA, §2]; horário [LACUNA] |
| A2 | Pôr a recompensa da cartela no prato de menor CMV | confirmado | O restaurante define a recompensa [FATO-IFOOD, ref. 57] |
| A3 | Ajustar a meta da cartela (quantidade de selos, selo inicial) | inferido | O restaurante define o programa de selos [FATO-IFOOD]; se a quantidade entra nisso é [INFERÊNCIA] |
| A4 | Divulgar no salão (display com QR, frase do garçom) nos turnos sorteados | confirmado | Nada do app; só o restaurante. É a única alavanca medida com evidência forte (§4) |
| A5 | Quando a canibalização passa do limite, restringir os dias do 2 por 1 e reforçar a cartela no material | inferido | Mesma dependência da A1. Não recomenda pausar nem desligar uma mecânica só, porque as duas andam juntas [FATO-IFOOD] |
| A6 | Não mexer e esperar a leitura fechar | confirmado | Nada; é a resposta certa quando o resultado é inconclusivo |

**A base decide onde a alavanca aparece na tela.** `confirmado` é a alavanca sustentada por fonte pública do iFood, ou que não depende do app para nada. `inferido` é a alavanca que depende de uma regra de configuração que nenhuma fonte confirma. Só alavanca `confirmado` vira recomendação principal. A `inferido` entra como alternativa, atrás, e sempre com a frase de que o dono precisa conferir a regra da casa no Portal antes de aplicar. O campo é do motor, não do agente: ele vem da tabela acima e o LLM não pode mudá-lo. Sem essa separação a A1, a A3 e a A5 sairiam com a mesma cara da A4, e uma única pergunta sobre o que de fato dá para configurar derrubaria as três de uma vez.

## 7. Fluxo, do começo ao fim

1. **Perfil.** O dono informa:
   - turnos de funcionamento;
   - ocupação estimada por turno ("cheio", "metade", "vazio");
   - em que dias vale o benefício.

   Opcionais: ticket médio, CMV dos pratos (digitado ou padrão da categoria) e número de lugares (§10). Só com isso já sai a leitura básica.
2. **Resultado.** Mostra o nível (básico ou completo) e o nível de evidência. No completo: clientes a mais, canibalização e margem incremental em reais, com status positivo, negativo ou inconclusivo. Nos dois níveis, os check-ins aparecem em três grupos: primeira visita, retorno pela cartela e quem já pedia delivery.
3. **Recomendação, como cartão de ação.** O agente escolhe 1 ou 2 alavancas do catálogo e simula o cenário no motor. Cada alavanca vira um cartão com cinco campos fixos, preenchidos pelo motor e pelo template. O agente escreve só a frase de abertura, que passa pela trava.

   | Campo | Exemplo da A4 |
   |---|---|
   | **O quê** | Display de mesa com QR e a frase do garçom |
   | **Quem faz e quando** | Garçom, nos turnos sorteados da semana, como o jantar de terça e o almoço de quinta. Nos outros, o display fica guardado |
   | **Quanto custa** | Impressão; o benefício já está no plano. Número do motor |
   | **Como vamos saber** | Primeiras visitas nos turnos ligados contra os desligados; primeira leitura em DD/MM, depois de N pares |
   | **Pronto quando** | O dono confirma, no fim de cada turno, se o display ficou na mesa |

   As outras alavancas usam os mesmos campos. A1: mover o 2 por 1 de um dia de pico para dias ociosos, com a margem simulada e o aviso de conferir a regra da casa no Portal. A2: trocar a recompensa da cartela por um prato de CMV menor, com o custo antes e depois. A3: mudar o selo inicial ou a meta. A5: restringir os dias do 2 por 1 quando a canibalização passa do limite. A6: não mexer, com quantos pares ou semanas faltam e a data da próxima leitura.

   Na leitura básica, a primeira recomendação é passar para a completa, porque sem ela não se sabe se houve cliente novo. A exceção é a A4, que o sorteio mede só com check-ins, sem pedir nada ao dono.
4. **Material de salão.** Display de mesa com QR, frase para o garçom, **tira do garçom** com os turnos sorteados da semana marcados e prévia de como o cliente vê a cartela. O material vende a cartela, não o desconto, porque pelo QR o 2 por 1 deixa de aparecer [FATO-IFOOD, ref. 57]. Como o garçom é quem orienta o cliente, a frase dele é a peça central.
5. **Ciclo semanal.** O total de clientes dos dias que o dono tiver, pelo caminho que ele escolher (§3), mais um toque por turno sorteado: "o display ficou na mesa?". Só o toque do turno tem hora marcada, porque ele é a prova de cumprimento do sorteio e não dá para responder depois. O resto entra quando entrar. Quando a leitura ainda não fecha, a tela diz "inconclusivo, faltam N dias de contagem" e mostra quais dias estão em branco.
6. **Lembrete do fim da isenção.** Duas semanas antes, um resumo do trimestre com o que trouxe e o plano dos próximos 3 meses. A duração da isenção é um parâmetro.

## 8. Onde entra a IA e onde não entra

| Peça | Quem faz | Por quê |
|---|---|---|
| Clientes a mais, canibalização, margem, intervalo, semanas que faltam e nível de evidência | Motor determinístico | Conta errada destrói margem, e a regra é auditável |
| Escolha do dia de comparação | Motor determinístico, pela ocupação parecida | É decisão de método, não de linguagem |
| Sorteio dos turnos, efeito da divulgação e intervalo por sorteio | Motor determinístico, com seed registrada | O sorteio só vale como prova se ninguém, nem o LLM, escolher os turnos |
| Campos do cartão de ação: quem faz, quando, quanto custa, como saber, pronto quando | Motor e template | O LLM escolhe a alavanca e escreve só a frase de abertura |
| Alavanca dentro do catálogo, explicação e redação | Agente LLM com três ferramentas, todas de leitura: `ler_resultado`, `explicar_evidencia` e `simular_cenario` | Transforma número em decisão em português simples |
| **Trava de números** | Verificador determinístico | Todo número no texto do LLM tem de existir na saída do motor; se não existir, o texto é barrado |

**A linha das ferramentas mudou em 05/12, depois da spec.** Ela trazia `calcular_margem` e `gerar_material`. As duas caíram, por motivos diferentes: margem é conta do motor, e `gerar_material` **escreve**. A spec fechou o laço do agente de dentro nas mesmas três ferramentas de leitura que o MCP publica para fora (§8.1 e §8.2 de `spec-implementacao-casa-cheia.md`), e `tests/agente/sem-ferramenta-de-escrita.test.ts` falha se aparecer uma quarta. Isso não tira o material de salão do passo 4 do fluxo (§7): ele continua existindo, montado por motor e template, com o LLM escrevendo só a frase de abertura e escolhendo a alavanca.

**Depois do corte das fotos, a IA não lê imagem em lugar nenhum.** A premissa de partida pede "IA onde faz sentido" e avisa que uma conversa com IA, sozinha, não é um produto. O aviso é contra o chat solto, não a favor de visão computacional. O que a IA faz aqui é o que ela faz bem e o motor não faz: escolher, entre seis alavancas, qual cabe neste restaurante nesta semana, diante de um resultado que pode ser positivo, negativo ou inconclusivo; e transformar intervalo de confiança, canibalização e margem incremental em três frases que um dono de restaurante lê entre um almoço e um jantar. Tirar a foto não tira IA do produto: tira o único lugar em que ela estava num caminho crítico sem precisar estar.

O que fica mais fraco, e precisa ser dito na sessão sem rodeio: não há demonstração visual de multimodalidade. A defesa é que multimodalidade aqui custaria a frase da §5, e a frase da §5 vale mais, porque é ela que permite ao produto existir perto de dado de consumidor sem pedir nenhum.

## 9. Modelo de dados

> **Superado em 05/12/2026, depois do congelamento.** A fonte do schema é a §2 da `spec-implementacao-casa-cheia.md`, que tem cinco tabelas de domínio mais uma operacional, não as dez abaixo. `prato` e `turno` viraram coluna `jsonb` de `restaurante`; `campanha` virou colunas de `sorteio_turno`; `checkin_agregado` entrou em `contagem_diaria` por uma coluna de escopo; `material` sumiu, porque virou imagem estática e página renderizada. Campo por campo quase nada se perdeu: todos continuam existindo, em outra tabela. A única perda é o `baixado` de `material`, e ela foi aceita de propósito — saber se o dono baixou o cartaz mede abertura de arquivo, que é uso de software, exatamente o que a §12 abaixo lista debaixo de "o que não é métrica". O antecedente que vale é o check-in por QR, e ele existe em `contagem_diaria`. A lista abaixo fica como registro do raciocínio, e ninguém a confere contra o schema.

- `restaurante`: bairro, cozinha, lugares (opcional), início no Comer Fora, meses de isenção, dias de validade do benefício, **unidade de contagem** (comanda ou pessoa), **fator pessoas por comanda** e a origem do fator (informado pelo dono ou padrão da categoria)
- `prato`: preço, CMV em %, origem do CMV
- `turno`: dia da semana, faixa de horário, ocupação estimada
- `campanha`: alavanca, regra, dia-alvo, dia de comparação, início, fim
- `sorteio_turno`: campanha, turno, semana, par, braço (ligado ou desligado), seed, cumprido (sim, não ou sem resposta)
- `checkin_agregado`: restaurante, data, turno, primeiras visitas, retornos pela cartela, já pediam delivery. É contagem, sem id de cliente. O check-in é sempre por pessoa, porque ele nasce do aparelho de quem está na mesa
- `contagem_diaria`: restaurante, data, clientes, **unidade da linha** (comanda ou pessoa), ticket médio, origem (grade, arquivo ou sintético). Substitui a `contagem_semanal`: a cadência passou a ser do dono, então a chave é o dia, não a semana. A unidade fica na linha, e não só no restaurante, porque o dono pode mudar a forma de contar no meio do ciclo e o histórico não pode ser reescrito por isso
- `leitura`: nível, nível de evidência (forte, média ou fraca), primeiras visitas a mais pela divulgação, pares fechados, clientes a mais, canibalização, margem incremental, intervalo, variação no pico vizinho, status, dias de contagem que faltam, **fator de conversão aplicado** e quantas linhas vieram em cada unidade
- `recomendacao`: alavanca, frase de abertura, o quê, quem faz e quando, quanto custa, como vamos saber, pronto quando, números citados, aceita pelo dono
- `material`: tipo, conteúdo, baixado

O gerador sintético cria check-ins individuais para simular o comportamento, mas o app só lê a tabela agregada, como faria na vida real.

## 10. Por que o número de lugares é opcional

O número de lugares só serve para transformar a ocupação em gente ("cabem mais 20 pessoas na terça") e para o teto da simulação. A métrica principal não depende dele, então ele fica opcional para não aumentar a fricção do cadastro.

## 11. Dados sintéticos e avaliação automática

- **Gerador.** O mesmo gerador roda em duas escalas, com propósitos diferentes. Na escala da **demonstração**: 10 restaurantes, 12 semanas, demanda de base por dia e turno, seed fixa, que é o que aparece na tela. Na escala da **avaliação**: mil restaurantes, para medir o método (E1, E1b e E1c). Nunca se prova a conta com a amostra que a tela mostra. Uns têm benefício em todos os dias, outros só em alguns, para exercitar os dois níveis de evidência. Cada restaurante recebe um **efeito plantado** conhecido: positivo, nulo ou só canibalização, em que os check-ins sobem e os clientes não. A divulgação recebe um efeito próprio nos turnos ligados pelo sorteio, com uma opção de vazamento para os turnos desligados.
- **Avaliação, rodada a cada mudança de prompt:**
  - E1. Com evidência média, o estimador recupera o efeito plantado dentro do intervalo. **A conta não roda sobre os 10 restaurantes da demonstração.** Dez casos não distinguem um estimador bom de um ruim: "9 em 10" é o resultado esperado tanto de um método correto quanto de um método que erra 10% do tempo, e usar a mesma amostra que aparece na tela para provar a tela é circular. A avaliação roda sobre uma simulação de **mil restaurantes** e mede três coisas, cada uma com seu número: **cobertura** do intervalo (quantas vezes ele contém o efeito verdadeiro; meta de 95%, tolerância de 93% a 97%), **taxa de falso positivo** e **viés** do estimador (a média do erro, que precisa ficar perto de zero; se for sistematicamente positiva, o produto promete mais do que entrega). Os 10 da tela são uma amostra dessa simulação, não a prova dela.
  - E1b. Com o sorteio de turnos, o estimador em pares recupera o efeito plantado da divulgação dentro do intervalo.
  - E1c. Calibragem: com efeito zero plantado, em centenas de simulações, o intervalo exclui o zero em cerca de 5% das vezes. O mesmo gerador diz quantos pares um restaurante típico precisa, e esse número vai para a tela.
  - E2. Nenhum número no texto do LLM fora da saída do motor.
  - E3. Todas as recomendações dentro do catálogo.
  - E4. Quando o intervalo cruza o zero, ou a evidência é fraca, o texto não afirma ganho.
  - E5. Uma instrução escondida no texto livre do dono não muda número nem catálogo.
  - E6. Nenhum dado pessoal chega ao prompt. Com as fotos cortadas, o teste mudou de alvo e ficou mais forte: em vez de conferir que um extrator filtrou nome e CPF, ele percorre **tudo** que é montado para o prompt e falha se encontrar qualquer campo que não venha da saída nomeada do motor. Um nome e um CPF são injetados nos dois únicos lugares em que texto livre do dono entra no sistema, e o teste confere que não chegam ao modelo. É asserção sobre a estrutura do prompt, não sobre a esperteza de um filtro.

## 12. Como medimos o próprio Casa Cheia

Clientes a mais e margem incremental são o resultado do restaurante. Eles não dizem se o Casa Cheia deu certo. A pergunta do iFood é outra, e vem do modelo de receita do Comer Fora: o restaurante fica.

- **Métrica principal: retenção no 5º mês.** A isenção dura 3 meses. O 4º mês é o primeiro em que o dono paga; o 5º é o primeiro em que ele paga já tendo visto a cobrança anterior no extrato. Retenção no 4º mês mede quem esqueceu de cancelar; no 5º, mede quem decidiu ficar. A comparação é entre restaurantes que usaram o Casa Cheia e restaurantes que não usaram, entre os que entraram no Comer Fora no mesmo período.
- **Antecedente: check-ins por QR por turno.** A retenção só aparece cinco meses depois, o que não serve para corrigir rota durante a construção. O check-in pelo QR do material de salão se move em dias, vem de dado que o produto já tem, e é o elo que leva à retenção: o dono divulga, o cliente faz check-in, o dono vê o número subir no painel, o dono fica. É o número que o time olha toda semana.
- **Contrametrica: margem incremental mediana da base.** Um produto que aumenta check-in queimando margem retém no 5º mês e perde o restaurante no 12º. Se a margem incremental mediana cair enquanto a retenção sobe, a métrica principal está sendo comprada, e o #Logout de 2019 é o que acontece depois (§1).
- **O que não é métrica.** Recomendações geradas, cartões abertos, mensagens trocadas com o agente. Medem o uso do software, não o resultado de quem usa. Um dono que abre o produto uma vez por semana e lucra vale mais que um que abre todo dia e não lucra.

O produto tem uma tela que mostra essas três, para que a conversa sobre o Casa Cheia aconteça com os mesmos critérios que ele exige do dono.

## 13. Fora do MVP

**Qualquer leitura por foto.** A do cardápio, cortada em 05/12/2026 para caber o sorteio de turnos: o ticket e o CMV são digitados uma vez, e a A2 usa os pratos do cadastro. A do fechamento do caixa, cortada em 05/12/2026 pela §5: ela era o único caminho por onde dado pessoal podia chegar ao modelo, e com ela fora a promessa de privacidade deixa de depender de um extrator. As duas voltam em Escalabilidade, com anonimização no próprio aparelho antes do envio. Também fora: gamificação como produto; chat aberto; app do consumidor além da prévia da cartela; agência de marketing; integração com o caixa; cálculo feito pelo LLM; lista ou perfil individual de cliente.

## 14. Limites que aparecem na tela e na apresentação

- **Evidência.** Só a divulgação no salão é medida por sorteio. As alavancas de dia do 2 por 1 usam a comparação entre dias, mais fraca que um experimento, e o antes e depois é mais fraco ainda. A tela sempre mostra qual nível está valendo.
- **Sorteio.** Depende de o dono guardar o display nos turnos desligados. A tela mostra a taxa de cumprimento, e o vazamento entre turnos faz o efeito parecer menor, não maior.
- **A entrada do dono.** Não há exigência de formato nem de cadência: o dono informa os dias que tiver, do jeito que preferir, e a leitura básica funciona sem nada (§3). O custo disso é que a data da primeira leitura não é previsível no cadastro, só estimada a cada entrada nova. A tela mostra a estimativa e quantos dias faltam.
- **A unidade de contagem.** O fator pessoas por comanda é informado pelo dono ou tomado do padrão da categoria. Se o fator estiver errado, a margem incremental erra na mesma proporção, e nenhuma conta do motor percebe isso sozinha. Por isso o fator aparece na tela ao lado do número que ele gerou (§4).
- **Regras do benefício.** Horário, pausa e limite de quantidade não aparecem nas fontes públicas (§2). As alavancas que dependem disso dizem que é preciso conferir no Portal.
- **Isenção de 3 meses.** Vem do blog oficial de parceiros, de 26/11/2026, que remete às "condições atualizadas no Portal do Parceiro". A regra pode mudar.
- **Dados sintéticos.** Provam o método, não o efeito no mundo real.
- **A dor do dono não foi validada com donos.** O diagnóstico vem de fontes públicas e da observação do app, sem conversa nem survey com dono de restaurante. As hipóteses estão escritas, e o que cada uma precisaria para ser testada também, mas nenhuma foi testada. Foi para Escalabilidade em 05/12 (§5.1 da `revisao-gargalos-escopo.md`), porque não cabe antes da entrega e porque survey às pressas vale menos que a lacuna declarada.
- **Identidade visual.** Sem logotipo do iFood, e nenhuma tela que se passe por comunicação oficial; o rodapé de que este não é um produto oficial fica visível. A regra anterior, de identidade neutra e sem vermelho, **caiu em 05/12 por decisão da Ana**: o produto usa o design system do iFood, o vermelho de marca e o branco, e o fluxo no mesmo esquema do Comer Fora. A objeção de desenho que motivava a regra continua valendo como limite de uso: o vermelho de marca fica em ação primária, item selecionado, selo e link, e **nenhum dado é codificado em vermelho de marca**, porque a tela precisa distinguir "evidência fraca" de "resultado ruim" sem usar a cor da marca para isso. "Comer Fora" aparece como contexto do produto.
- **O desafio escolhido.** A premissa de partida dá duas opções: construir uma solução que alavanque o Comer Fora, ou trazer um projeto próprio. O Casa Cheia é a primeira. A apresentação descreve o desafio com as nossas palavras e não cita número de opção.

## 15. Em aberto

- **MCP de leitura.** É a única decisão que segue aberta (§3 da `proposta-controle-acoes-mcp-visao.md`). A de visão × OCR (§4 da mesma proposta) deixou de existir com o corte da foto em 05/12: sem imagem no produto, não há o que ler nem o que comparar. A stack está fechada em `stack-recomendada.md`.
- Conversa com 3 a 5 donos: a dor existe, o que a regra da casa deixa configurar, e se eles topam mandar 1 foto por semana (§8.3 da pesquisa).
- Tamanho mínimo de grupo agregado: decisão jurídica do iFood.
