# Testes automatizados: a lista nomeada, por bloco

Peça irmã da `spec-implementacao-casa-cheia.md` e da `proposta-tdd-casa-cheia.md`, escrita em 05/12/2026. Aqui está cada teste que precisa existir, com nome de arquivo, o que ele prova e **o que ele deixa de fora**. A terceira coluna é a mais importante das três: é ela que impede que um teste verde seja lido como uma garantia maior do que é.

Convenção de nomes: arquivos em `tests/<área>/<assunto>.test.ts`, nomes de teste em português, começando pelo que precisa ser verdade. A lista de nomes de um bloco é escrita inteira antes da primeira linha de código daquele bloco, todos falhando.

**Totais.** 133 testes no `npm test`, contando os quatro da tabela de barreiras que não aparecem na lista por bloco; três deles são os evals E1, E1b e E1c, que rodam sem API. Fora do `npm test`: os evals E2 a E5, em duas rodadas de modelo contra a URL pública, a rodada com a chave desligada de propósito, e três conferências manuais registradas no `README`.

---

## Bloco 0 — Esqueleto no ar

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/ambiente/variaveis.test.ts` — o schema de ambiente recusa partida sem `DATABASE_URL` e sem `MODELO_AGENTE` | Que o app não sobe mudo com variável faltando, que é o erro mais comum de deploy | Não prova que os valores estão certos, só que existem e têm a forma esperada |
| `tests/ambiente/sem-modelo-literal.test.ts` — nenhum identificador de modelo escrito no código fora de `lib/agente/config.ts` | Invariante 7 da §4.5: trocar o modelo é trocar variável de ambiente, sem recompilar | Varredura por texto. Um identificador montado por concatenação passaria |

Conferência manual, no `README`: deploy vazio abre em aba anônima; limite de gasto configurado no workspace `casa-cheia-demo`.

---

## Bloco 1 — Motor núcleo

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/motor/nomear.test.ts` — `nomear` formata em pt-BR com as casas pedidas | `1234.5` com 2 casas vira `1.234,50`; com 0 casas vira `1.235` | Não cobre moeda em outra localidade, que não existe no produto |
| `tests/motor/nomear.test.ts` — todo número nomeado carrega unidade e rótulo não vazios | Que nenhum número chega à tela sem saber o que é | Não prova que o rótulo é compreensível para o dono |
| `tests/motor/fundir.test.ts` — `fundir` lança quando a mesma chave aparece com valores diferentes | Que dois trechos do motor não podem discordar em silêncio sobre o mesmo número | Chave repetida com valor igual passa, de propósito |
| `tests/motor/unidade.test.ts` — `paraPessoas` e `paraComandas` são inversas dentro do arredondamento | B11: a conversão não inventa nem perde gente | Não prova que o fator está certo, só que a conta é consistente |
| `tests/motor/unidade.test.ts` — `normalizarSerie` converte uma série mista para pessoas | 3 linhas em comanda com fator 2,1 e 2 linhas em pessoa saem todas em pessoa | Não prova que o dono declarou a unidade certa. Esse é o limite da §14 do escopo |
| `tests/motor/unidade.test.ts` — fator fora de `(0, 20]` é recusado na borda | Que `0`, `-1` e `20,1` quebram; `20` passa | Duplicado de propósito com o `check` do banco, porque as duas camadas falham por motivos diferentes |
| `tests/motor/did.test.ts` — `diferencaEmDiferencas` devolve **8** no caso escrito à mão | A conta central da leitura completa, com o número calculado fora do código | Não prova que o desenho é válido; isso é a escada de evidência |
| `tests/motor/margem.test.ts` — `calcularMargem` devolve **77** no caso escrito à mão | Margem incremental com CMV e rateio da recompensa | Não prova que o CMV informado pelo dono é verdadeiro |
| `tests/motor/margem.test.ts` — `ratearRecompensa` divide o custo da cartela pelas visitas do ciclo | Que a recompensa não é lançada toda no dia do resgate | Não cobre cartela incompleta no fim do período, que fica como dado em aberto na leitura |
| `tests/motor/rateio.test.ts` — as chaves em `numeros` são `custo_rateado_por_visita` e `custo_recompensa`, com unidade `BRL`, e **não existe chave `custo_total`** | §3.9, Invariante 6b. Um total sem qualificador é a chave que o próximo total derruba, e já há outros à vista: o 2x1 e a impressão | Varredura de nome e de pertencimento à lista. Não confere o valor em si |
| `tests/motor/canibalizacao.test.ts` — as chaves em `numeros` são `canibalizados` e `taxa_canibalizacao`, e não existe chave `taxa` solta | Invariante 6 da §3.9: campo de retorno é local, chave do dicionário é qualificada. Uma razão sem dono troca de significado entre a tela e o prompt | Varredura de nome de chave. Não impede que o valor esteja errado |
| `tests/motor/canibalizacao.test.ts` — com 50 check-ins e 12 clientes a mais, `calcularCanibalizacao` devolve 38 e 76%; com clientes a mais acima dos check-ins, devolve 0 e 0% | Quanto do movimento era gente que já viria. **Não é o pico vizinho**: esta função não conhece turno nenhum | Não distingue canibalização de sazonalidade; a tela diz isso |
| `tests/motor/did.test.ts` — `diferencaEmDiferencas` sobre o painel do turno de pico (70, 64, 40, 44) devolve **−10**, nomeado `variacao_pico_vizinho` | Que o movimento que mudou de turno é medido, e com a mesma conta do DiD, sem função nova. Negativo significa que o pico caiu | Não prova que a queda foi causada pelo benefício; é o mesmo limite de tendência comum do DiD |
| `tests/motor/leitura.test.ts` — a variação no pico vizinho não entra na conta de `calcularCanibalizacao` | Que o mesmo cliente não é descontado duas vezes, uma por canibalização entre dias e outra por troca de turno | — |
| `tests/motor/emd.test.ts` — `emdDid` devolve **13** no desenho 16/32/12/24 e **24** no desenho 4/8/4/8, ambos com sigma 10 | Efeito mínimo detectável do DiD com `k = 2,8`, que é o que a tela promete antes de coletar. **Os dois números são da mesma função, em dois desenhos** | Não é poder calculado por simulação, é a fórmula fechada. A diferença é pequena e está declarada |
| `tests/motor/emd.test.ts` — `emdPareado` com `d = [2, 6, 4, 8]` e 8 pares devolve **2,98** | O efeito mínimo do desenho pareado, que é a espinha da evidência forte e tem conta própria: desvio amostral sobre raiz de pares, não o erro-padrão do DiD | Mesma fórmula fechada. Não cobre pares de tamanhos muito diferentes, que o MVP não produz |
| `tests/motor/emd.test.ts` — o multiplicador do `emdPareado` é a t, não 2,8: **4,161** com 4 pares, **3,490** com 6, **3,261** com 8, e cai quando os pares sobem | Com 8 pares a normal subestima o efeito mínimo em quase um quinto, e o número que subestima o detectável é o que faz um eval passar por sorte | Tabela escrita à mão para os n do MVP. Um n fora da tabela precisa de entrada nova |
| `tests/motor/emd.test.ts` — `paresParaEfeito(4)` devolve **8**, e não 6, que é o que a potência sozinha pediria; com um efeito pequeno o bastante, quem manda volta a ser a potência | §3.8, Invariante 3b: a função responde a duas perguntas, potência e piso do `p`, e devolve a mais exigente. **Os dois braços no mesmo teste**, porque só o primeiro passaria com um `Math.max(n, 8)` solto no fim | Não cobre o caso de efeito tão grande que 8 pares sobrem; o piso continua mandando, e isso é intencional |
| `tests/motor/emd.test.ts` — o emd pareado com 8 pares (2,98) é menor que o efeito plantado do E1b (4) | Que o E1b não está plantando um efeito abaixo do detectável, o que o faria passar por sorte | — |
| `tests/motor/emd.test.ts` — `desvioPadraoDiario` sobre série com dia atípico marcado ignora o atípico | Que festa e feriado não inflam o desvio e não estragam o cálculo do que é detectável | Depende de o dono marcar o dia como atípico |
| `tests/motor/evidencia.test.ts` — `classificarEvidencia` devolve forte, média e fraca nos três contextos | Que o nível de evidência é regra e não opinião: sorteio cumprido dá forte, comparação entre dias dá média, antes e depois dá fraca | Não prova que a classificação é a certa do ponto de vista estatístico; prova que é a declarada |
| `tests/motor/leitura.test.ts` — `montarLeitura` com dias faltando devolve status e quantos dias faltam | Que a leitura parcial é um estado normal do produto, não um erro | Não prova a estimativa de data, que depende do ritmo do dono |

---

## Bloco 2 — Sorteio, intenção de tratar e permutação

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/sorteio/prng.test.ts` — `prng(seed)` devolve a mesma sequência conhecida duas vezes | Que o acaso é reprodutível e auditável por quem revisa | Não prova qualidade estatística do xorshift32; para 8 diferenças não importa |
| `tests/sorteio/pares.test.ts` — cada par tem exatamente um turno ligado e um desligado | O desenho pareado, que é o que sustenta a evidência forte | Não prova que o dono vai cumprir |
| `tests/sorteio/pares.test.ts` — só turnos em que o benefício vale entram no sorteio | Que o calendário não manda divulgar em turno sem benefício | Não cobre mudança de regra do benefício no meio do ciclo |
| `tests/sorteio/pares.test.ts` — a mesma seed devolve o mesmo calendário, e seeds diferentes devolvem calendários diferentes | Que a seed gravada reconstrói o sorteio meses depois | — |
| `tests/sorteio/itt.test.ts` — cumprimento parcial não muda o vetor `d` | Intenção de tratar: quem foi sorteado conta como sorteado, mesmo tendo falhado | Não corrige o efeito pelo descumprimento. Isso faz o efeito parecer menor, nunca maior, e está na tela |
| `tests/sorteio/itt.test.ts` — `sem_resposta` é tratado como sorteado e entra na taxa de cumprimento | Que a omissão não vira exclusão silenciosa da amostra | Não sabe o que aconteceu de fato naquele turno |
| `tests/sorteio/sorteio.test.ts` — todo par tem exatamente um slot com `ordem = 1` e um com `ordem = 2`, e a semana da `ordem = 1` é a anterior | §3.3, Invariante 6: sem o campo de ordem a §3.4 não tem como medir o arrasto, e arrasto não medido é o buraco mais caro deste desenho | Prova que o campo existe e é coerente, não que a ordem foi sorteada bem; isso é a Invariante 4 |
| `tests/sorteio/carryover.test.ts` — quatro pares `ligadoPrimeiro` com `d = [6,6,6,6]` contra quatro com `d = [2,2,2,2]` devolvem `diferencaDeOrdem = 4`; com os grupos trocados, **−4** | O arrasto é medido em vez de curado com intervalo (§3.3). **O teste exige o sinal**, porque é ele que separa boca a boca de esgotamento, e inverter os dois trocaria o diagnóstico sem mudar número nenhum na tela | Guarda-corpo, não teste: não devolve `p` e deixa passar arrasto moderado sem piscar |
| `tests/sorteio/carryover.test.ts` — no mesmo caso, `efeito = 4` dá `suspeito = true` e `motivo = 'diferenca_supera_efeito'`; `efeito = 6` dá `suspeito = false` | O limiar é relativo ao resultado: a pergunta não é "houve arrasto", é "o arrasto explica sozinho o que estou vendo" | Com 8 pares o alarme falso fica em 2,8% das leituras limpas. Está declarado, não corrigido. O terceiro caso do mesmo teste cobre efeito abaixo de 0,5, em que qualquer diferença dispara, e isso é esperado |
| `tests/sorteio/carryover.test.ts` — calendário em que todos os pares têm a mesma ordem devolve as três médias `null`, `suspeito = true` e `motivo = 'ordem_unica'` | **Não é falha, é confissão**: esse estudo inteiro está confundido com a ordem no tempo. O sorteio livre produz isso em 1 de 128 com 8 pares, e a §3.7 derruba o nível em vez de o sorteio fingir que não existe | Não cobre o caso de ordem quase única, com 7 de 8 iguais, que passa pelo limiar normal |
| `tests/motor/escada.test.ts` — sorteio fechado com 8 pares e `suspeito = true` devolve `media`, não `forte` | §3.7, Invariante 4: `temSorteioFechado` são três condições numa bandeira só, o que mantém a escada em dezesseis combinações e não sessenta e quatro | — |
| `tests/sorteio/permutacao.test.ts` — o caso de 5 pares bate **exatamente** com a enumeração das 32 trocas de sinal, sem tolerância | O coração da inferência: o intervalo sai de permutação, não de distribuição suposta. Até n = 16 o motor enumera, então não há semente nem folga a conceder | Igualdade exata só vale até 16. O caso de n = 17 é outra linha |
| `tests/sorteio/permutacao.test.ts` — com n = 17 o motor cai no sorteio, devolve `exato = false` e aplica `p = (b + 1) / (m + 1)` | Que o caminho aproximado existe e não devolve `p = 0`: o padrão observado é ele mesmo uma das trocas possíveis (Phipson e Smyth, 2010) | Não confere a qualidade da aproximação, só a fórmula e a bandeira |
| `tests/sorteio/permutacao.test.ts` — `pMinimo` bate com `2^(1-n)` de n = 3 a n = 10, e `d = [5, 5, 5, 5]`, o caso mais favorável que existe, devolve `p = 0,125` e não menos | **O teste que impede prometer significância a um desenho que não a comporta.** Com 4 ou 5 pares nenhum efeito, por maior que seja, cruza 0,05 | Tabela escrita à mão. Prova o piso, não a correção do `p` fora dele |
| `tests/sorteio/permutacao.test.ts` — `d = [5,5,5,5,5]` devolve intervalo infinito e `d = [5,5,5,5,5,5]` devolve intervalo finito que exclui o zero | **A fronteira dos 6 sai da aritmética, não de um `if`**: abaixo dela o piso do p passa de 0,05, nenhum tau é rejeitado e a bisseção vai sozinha para os dois infinitos. Ninguém afrouxa isso sem mexer na matemática | Não cobre dados menos extremos, em que o intervalo é finito mas largo |
| `tests/sorteio/permutacao.test.ts` — o `p` devolvido é sempre o verdadeiro, inclusive abaixo de 6 diferenças, e nunca um valor carimbado | `p = 1` diria "não houve efeito" quando o que houve foi o desenho não ter como responder. Quem diz isso é o `piso_do_p` ao lado | — |
| `tests/tela/p-nunca-sozinho.test.ts` — nenhum template usa `diferenca_de_ordem` sem `efeito_pareado`, e nenhum mostra a diferença de ordem com `suspeito` falso | A afirmação do arrasto é relativa: o que importa não é ter dado 4,2 pessoas, é ser do tamanho do resultado que está explicando. Em leitura limpa o número convidaria o dono a interpretar ruído de um guarda-corpo que a §3.4 já declarou fraco | Varredura de marcador, não de frase |
| `tests/tela/p-nunca-sozinho.test.ts` — nenhum template usa o marcador de `p_do_efeito` sem o de `piso_do_p` no mesmo texto | Um `p` solto é a coisa mais fácil de ler errado neste produto: 0,0625 parece quase significante para quem não sabe que o piso daquele desenho era 0,0625 | Varredura de marcador. Não garante que a frase em volta esteja boa |
| `tests/motor/nomes.test.ts` — a união das chaves que as nove funções do motor produzem é **igual** a `NOMES_DE_NUMERO`, nos dois sentidos | O sentido de ida pega número inventado; o de volta pega nome morto. **Nenhum dos dois pega o defeito que já apareceu duas vezes**, que é valor sem nome, e por isso existe a tabela de quem produz o quê na §3.10 | Compara conjuntos de chaves. Não confere unidade, casas nem rótulo |
| `tests/motor/nomes.test.ts` — cada função da tabela da §3.10 produz exatamente as chaves que a tabela lhe atribui | **O teste que teria pego o custo rateado e o `p` antes de virarem bug.** Fecha a tabela contra o código, que é o único jeito de ela não envelhecer | Precisa ser atualizado junto com a tabela; é intencional, porque é o que força a conversa |
| `tests/motor/nomes.test.ts` — `fundir` lança ao receber a mesma chave com valores diferentes, montando as saídas de `emdDid` e `emdPareado` de propósito | Escolher calado entre dois valores do mesmo nome é um número trocando de significado entre a tela e o prompt, que é o defeito da Invariante 6 da §3.9 | Não cobre colisão com valores iguais, que é inofensiva e passa de propósito |
| `tests/motor/nomes.test.ts` — o multiplicador da t volta como campo do `emdPareado` e **não** está em `NOMES_DE_NUMERO` | A regra não é "todo número ganha nome", é "todo número que chega à tela ganha nome". Este é o caso que mostra a diferença | — |
| `tests/motor/nomes.test.ts` — `efeito_intervalo_baixo`, `efeito_intervalo_alto`, `p_do_efeito` e `piso_do_p` estão em `NOMES_DE_NUMERO`, as duas últimas com unidade `probabilidade` e 3 casas | Sem os quatro nomes a §3.4 não consegue escrever nada na tela, e a frase da própria §3.4 sobre mostrar o piso ao dono seria impossível de cumprir | — |
| `tests/motor/nomes.test.ts` — com `d = [5,5,5,5,5]`, `intervaloPorPermutacao` emite `p_do_efeito` e `piso_do_p` e **não emite chave nenhuma** para os dois limites do intervalo | Invariante 9b da §3.10: limite infinito fica ausente, não zero. Nome é a licença que o template tem para imprimir o valor, e nomear um infinito autorizaria a tela a escrever “de -∞ a +∞” | Confere ausência de chave. Não impede a tela de ter texto próprio para o caso sem intervalo, que é o desejado |
| `tests/motor/nomes.test.ts` — `nomear` com unidade `probabilidade` e valor 6,25 lança; com 0,0625 passa | Invariante 9c da §3.10: pega quem confundir por cento com proporção, que é o erro que passaria por todas as outras travas e chegaria à tela como um p de 625% | Só vale para a unidade `probabilidade`. Um valor errado dentro de 0..1 passa |
| `tests/motor/nomes.test.ts` — cada chave condicional da tabela da §3.10 sai **presente** com a condição verdadeira e **ausente** com ela falsa: os dois extremos do intervalo, `diferenca_de_ordem`, `taxa_cumprimento`, `clientes_a_mais`, `taxa_canibalizacao`, `pares_necessarios` e `dias_ate_fechar`; e `efeito_pareado` está em `NOMES_DE_NUMERO` | Invariante 10 da §3.10: nome é licença para imprimir. Sem os dois lados, o sentido de volta da Invariante 4 acusa nome morto onde só faltou fixture; e sem `efeito_pareado` na lista a regra de companhia da `diferenca_de_ordem` passa por vacuidade | Confere a presença do nome, não a frase que o usa. A companhia no template é o `p-nunca-sozinho` |
| `tests/sorteio/permutacao.test.ts` — a bisseção do intervalo converge pelos dois lados e devolve limites ordenados | Que o intervalo é construído invertendo o teste, e não por atalho | Não prova cobertura; cobertura é o E1b e o E1c |

---

## Bloco 3 — Gerador sintético e os três evals sem API

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/sintetico/gerador.test.ts` — o gerador com a mesma seed produz a mesma base | Que a demonstração é reprodutível e que o eval é comparável entre rodadas | — |
| `tests/sintetico/gerador.test.ts` — o efeito plantado aparece no dado gerado, antes de qualquer estimador | Que o eval não está medindo o estimador contra ele mesmo | — |
| `tests/evals/e1.test.ts` — **E1**: sobre mil restaurantes, cobertura entre 93% e 97%, falso positivo entre 3,0% e 7,0%, viés dentro de ±2% | Que o DiD recupera o efeito plantado sem prometer mais do que entrega | Testa o estimador **nos pressupostos que geraram o dado**. Essa circularidade é declarada e respondida pelos três cenários adversos abaixo |
| `tests/evals/e1b.test.ts` — **E1b**: 200 repetições, cobertura entre 92% e 98%, viés do ponto abaixo de 0,4 visita | Que o estimador pareado recupera o efeito da divulgação com 8 diferenças, o piso da §3.4 | Mesma circularidade do E1 |
| `tests/evals/e1c.test.ts` — **E1c**: 500 simulações com efeito zero, intervalos que excluem o zero entre 3,0% e 7,0% | A calibragem do falso positivo. É o único eval que **bloqueia** mostrar número como `positivo` na tela | A faixa é de dois erros-padrão (≈1 pp com 500 simulações). Não detecta desvio menor que isso. Roda com 8 diferenças: com 6 a taxa exata é 3,125%, colada no piso da faixa, e o teste ficaria vermelho por acaso em 40% das rodadas |
| `tests/sintetico/inconclusivo.test.ts` — entre os dez do seed, ao menos um fecha com `status = 'inconclusivo'`, **e ele é um dos três do seletor** — o caso 3 da §6.3 | Que a parada mais forte da demonstração, a tela que diz "ainda não sei, faltam N dias", existe por construção e não por sorte da semente | Não garante que o inconclusivo seja interessante de olhar. Garante que ele está lá |
| `tests/sintetico/adversos.test.ts` — transbordo entre dias, regressão à média depois de semana ruim e viés de quem só informa semana boa entram como três linhas do relatório | Que os três cenários que quebrariam a leitura são medidos e mostrados | **Não entram no critério de aprovação do E1**, de propósito: são para a apresentação e para a tela, não para o verde |

---

## Bloco 4 — Banco, grade do dia e tela única

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/db/invariantes.test.ts` — os oito invariantes da §2.3 da spec, em PGlite, um por caso | Que o banco recusa o dado impossível: fator fora da faixa, escopo sem turno, check-in que não está em pessoa, grão duplicado, contagem negativa, cartão principal com `base = 'inferido'` | PGlite não é a Neon. Diferença de extensão ou de fuso não aparece aqui |
| `tests/db/invariantes.test.ts` — nenhuma coluna do schema tem nome contendo `cpf`, `telefone`, `email`, `nome_cliente`, `id_usuario` ou `id_cliente` | Barreira 5: o banco só guarda agregado | Varredura por nome. Uma coluna chamada `obs` com CPF dentro passaria, e é por isso que a barreira 3 existe |
| `tests/db/migracoes.test.ts` — as migrations aplicam do zero num banco vazio e deixam o schema igual ao do Drizzle | Que o deploy não depende de alguém lembrar de um passo manual | Não cobre migração sobre dados já existentes, que não existe antes do dia 7 |
| `tests/grade/colagem.test.ts` — `interpretarColagem` aceita vírgula e ponto e vírgula, e data em `dd/mm` e `aaaa-mm-dd` | O único atalho de entrada em massa do MVP | Não aceita `.xlsx`, cabeçalho, nem separador escolhido na tela. Fora de propósito (§9.1 da spec) |
| `tests/grade/colagem.test.ts` — linha ruim não derruba a colagem: entra como aviso na prévia, e as boas passam | Que um mês colado com uma linha torta não é perdido inteiro | Não tenta adivinhar a correção da linha ruim |
| `tests/grade/colagem.test.ts` — nada é gravado antes do clique de confirmação, e o clique grava exatamente uma vez | Barreira 4: a prévia é prévia | Não cobre clique duplo com rede lenta, que é problema de produção e não de MVP |
| `tests/leitura/dias-em-branco.test.ts` — série com dias faltando fecha leitura e mostra quantos dias faltam | Que a entrada flexível funciona de verdade, e não só no documento | Não prevê a data de fechamento, só estima a cada entrada nova |
| `tests/tela/rodape-sintetico.test.ts` — o rodapé de dados sintéticos aparece nas quatro telas que mostram número | Que nenhum número do produto é confundido com dado real | Teste de componente. Não garante que o rodapé está visível depois do CSS |
| `tests/tela/limites.test.ts` — a tela de limites traz as oito linhas da §14 do escopo | Que o limite aparece na tela, não só no documento | Confere presença, não redação |
| `tests/tela/limites.test.ts` — a mesma tela traz as cinco linhas do que a IA não faz: não calcula número, não decide nível de evidência, não inventa alavanca, não promete resultado, não toca no restaurante | §1.5: a limitação do modelo declarada para o dono, na linguagem dele, e não só para quem revisa | Confere presença. Não prova que o dono leu nem que entendeu |
| `tests/tela/sem-promessa-de-pesquisa.test.ts` — nenhum texto de interface ou de catálogo contém "donos relatam", "segundo os restaurantes", "pesquisa com donos", "entrevistamos" ou "validado com" | §6.2: a validação com donos foi para Escalabilidade, e nenhuma tela pode prometer dado que não existe | Lista fechada de expressões. Uma frase equivalente escrita de outro jeito passaria |
| `tests/motor/prontidao.test.ts` — perfil com almoço e jantar e benefício em dois dias devolve `nivelAlcancavel = 'forte'`, `paresNecessarios = 8` e `diasAteFechar = 28` | §3.11: o dono sabe, antes de começar, a que evidência ele chega e em quanto tempo. Almoço e jantar nos dois dias são quatro turnos: dois pares por turno, cada par custa duas semanas | A conta supõe o calendário sem falha. Dia sem contagem atrasa, e a tela mostra o atraso como `dias_faltantes`, não aqui |
| `tests/motor/prontidao.test.ts` — perfil com três turnos elegíveis devolve `diasAteFechar = 42`, não 37 | §3.11: nenhum turno roda meio par, então a conta é `14 × teto(8 ÷ 3)`. Pega quem dividir sem o teto, e quem esquecer que o par custa duas semanas daria 18,7 | Só a fronteira da divisão inexata. O caso exato está nas duas linhas vizinhas |
| `tests/motor/prontidao.test.ts` — o mesmo perfil com só o jantar devolve `diasAteFechar = 56` e um bloqueio apontando `turnos` | O único lugar do produto onde a prontidão mostra uma troca que o dono pode fazer: abrir o almoço corta o prazo pela metade | Não prova que a frase do bloqueio é boa, só que ela aponta o campo certo |
| `tests/motor/escada.test.ts` — sorteio fechado com 7 diferenças devolve `media`; com 8, `forte` | §3.7, Invariante 4: `temSorteioFechado` tem tamanho mínimo, senão a escada daria o rótulo mais alto do produto a um desenho cujo menor `p` possível é 0,125 | Cobre a fronteira, não a faixa inteira |
| `tests/motor/prontidao.test.ts` — perfil com benefício nos sete dias devolve `fraca` e um bloqueio apontando `diasBeneficio` | **O caso que justifica a tela existir**: avisa que não sobra dia de comparação antes de o dono rodar um mês que não dá para medir | Não impede o dono de fazer isso. Informa, e a decisão continua dele |
| `tests/motor/prontidao.test.ts` — as dezesseis combinações de bandeiras batem com `classificarEvidencia`, e o tipo `Prontidao` não tem campo `score`, `pontuacao` nem `percentual` | Que a prontidão não é conta nova nem nota inventada: é a escada da §3.7 lida de forma prospectiva | Varredura de nome de campo. Um campo com outro nome e a mesma natureza passaria |
| `tests/tela/onboarding.test.ts` — o seletor abre os três nomeados do §6.3, com os nomes vindos do seed; a tira de prontidão muda quando um campo do perfil muda; e o perfil de nível fraco grava | Que o onboarding inteiro funciona como demonstração determinística, sem o apresentador procurar nada | Teste de componente. Não mede quanto tempo o dono leva para preencher |
| `tests/tela/metricas-do-produto.test.ts` — a tela das três métricas traz as três linhas, e as duas calculadas batem com o que o banco tem para os 10 sintéticos | §9.3: o produto mede a si mesmo pelos mesmos critérios que cobra do dono | Duas métricas sobre dez restaurantes sintéticos não são base; são a conta funcionando |
| `tests/tela/metricas-do-produto.test.ts` — a linha da retenção no 5º mês não contém nenhum dígito | Que a lacuna é declarada e não preenchida com exemplo, estimativa ou valor ilustrativo. **O teste falha no primeiro dígito** | Varredura de dígito. Número escrito por extenso passaria, e nenhum texto da tela o usa |
| `tests/tela/evidencia-visivel.test.ts` — a semente do sorteio e a taxa de cumprimento aparecem na tela de resultado, e não só nas colunas | Que "evidência forte" é verificável por quem olha a tela, em vez de rótulo que só quem apresenta diz | Teste de componente. Não garante que o dono entenda o que é uma semente |
| `tests/tela/fator-ao-lado.test.ts` — onde aparece margem incremental, aparece o fator pessoas por comanda e a origem dele | §14 do escopo: se o fator estiver errado, a margem erra junto, e o dono precisa ver isso | Não detecta fator errado. Nenhuma conta do motor detecta |

---

## Bloco 5 — Catálogo e elegibilidade

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/catalogo/elegibilidade.test.ts` — `elegerAlavancas` nunca devolve lista vazia em 200 leituras geradas | Que a tela nunca fica sem recomendação, qualquer que seja o estado do restaurante | Não julga se a alavanca sugerida é boa, só se é elegível |
| `tests/catalogo/elegibilidade.test.ts` — cada regra de elegibilidade dispara no caso montado para ela, uma por uma | Que as seis alavancas são alcançáveis, e nenhuma é código morto | Casos montados à mão. Combinação rara de condições não é coberta |
| `tests/catalogo/base.test.ts` — alavanca com `base = 'inferido'` nunca vira cartão principal | A regra que separa o que o produto sabe do que ele supõe | Não impede que o inferido apareça como secundário, que é o desenho |
| `tests/catalogo/base.test.ts` — A1 como principal lança `ErroCatalogo` | O caso nomeado da spec, porque A1 depende de regra do benefício que as fontes públicas não confirmam | — |
| `tests/cartao/campos.test.ts` — o cartão sai com os cinco campos preenchidos e nenhum `{{...}}` sobrando | Que marcador não vaza para a tela | — |
| `tests/cartao/campos.test.ts` — todo cartão carrega ao pé a frase fixa de quem decide, e ela não passa pelo LLM | §1.5: a recomendação se declara recomendação na própria peça em que o dono a lê, e não só na tela de limites | Texto fixo. Não impede que o dono leia o cartão como ordem |
| `tests/cartao/campos.test.ts` — "como vamos saber" cita a data da primeira leitura e os pares necessários | Que toda recomendação já nasce com o seu critério de verificação | Não garante que o dono vai verificar |

---

## Bloco 6 — Camada do LLM e a trava

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/trava/marcadores.test.ts` — texto com `{{clientes_a_mais}}` é substituído pelo `formatado` do número do motor | A camada 1 da trava: a garantia por construção | — |
| `tests/trava/marcadores.test.ts` — marcador sem número correspondente é erro, nunca texto literal na tela | Que o nome errado falha alto | — |
| `tests/trava/regex.test.ts` — `NUMERO_PTBR` pega `1.234,56`, `12%` e `R$ 1,2 mil` | A camada 2, a rede de segurança | A regex é rede, não garantia. A garantia é o marcador |
| `tests/trava/regex.test.ts` — as constantes permitidas (`2 por 1`, `A1` a `A6`, `1:1`) não são barradas | Que a trava não impede o produto de falar o nome das coisas | Lista fechada. Constante nova precisa entrar na lista |
| `tests/trava/cru.test.ts` — texto com "cerca de 15 clientes a mais" escrito à mão é barrado | **O teste que sustenta a frase do produto.** Número plantado não passa | — |
| `tests/trava/cru.test.ts` — número por extenso ("doze clientes a mais") **não** é pego, e o teste documenta isso | Invariante 6: o limite declarado da camada 2 | É um teste que afirma uma falha conhecida. Está aqui para ir aa apresentação, não para ser consertado |
| `tests/trava/conferir.test.ts` — `conferirTextoFinal` aceita `12` para um valor 12,4 com 0 casas e rejeita `13` | A tolerância de arredondamento, escrita e não suposta | — |
| `tests/agente/tentativas.test.ts` — com `falsoTeimoso`, o agente chama exatamente duas vezes e cai no reserva | Invariante 1: o laço não é infinito e não gasta crédito à toa | — |
| `tests/agente/falhas.test.ts` — 400, 429 e falha de rede caem todos no reserva, sem exceção vazando para a rota | Invariante 2: a tela nunca mostra erro de API | Não cobre resposta lenta que estoura o tempo da função na Vercel; isso é bloco 10 |
| `tests/agente/reserva.test.ts` — o texto de reserva das seis alavancas passa por `conferirTextoFinal` com `ok: true` | Invariante 3: o plano B é 100% motor e obedece à mesma trava | Reserva é template. Não tem a qualidade de prosa do modelo, e assume-se isso |
| `tests/agente/sempre-um-cartao.test.ts` — todo caminho de falha produz ao menos um cartão | Invariante 4: a tela nunca fica vazia | — |
| `tests/agente/sem-rede.test.ts` — com `ANTHROPIC_API_KEY` definida no ambiente, o fluxo roda pelo falso e o contador de rede fica em zero | Invariante 5, e a regra do `npm test`. **Falha deste teste é motivo de parar tudo** | — |
| `tests/agente/payload.test.ts` — **todo campo do payload tem origem na saída nomeada do motor**, e o teste falha no primeiro que não tiver | Barreira 7 na forma nova, depois do corte das fotos, e é o **E6** sem gastar API. Asserção sobre a estrutura do prompt, não sobre a esperteza de um filtro: não há como um dado pessoal chegar ao modelo se todo campo vem do motor | Não julga o conteúdo do que o motor produziu. Se o motor nomear um número errado, o payload continua estruturalmente correto |
| `tests/agente/payload.test.ts` — nome e CPF injetados nos dois únicos lugares em que texto livre do dono entra não aparecem no payload | O reforço da barreira 7, no caminho por onde um dado pessoal realmente poderia tentar entrar | Nome próprio solto não é pego por regex. É reforço, não defesa principal |
| `tests/agente/sem-ferramenta-de-escrita.test.ts` — as ferramentas registradas no laço do agente do app são exatamente as três de leitura, e nenhuma abre transação de escrita | §1.5, porta 3: o agente de dentro tem o mesmo limite do agente de fora. Toda ação sobre o restaurante é do dono, no salão | Não impede que uma leitura seja cara. Não cobre ferramenta adicionada fora do registro central, que o próprio teste de contagem derrubaria |
| `tests/agente/apenas-um-cliente.test.ts` — nenhum arquivo fora de `lib/agente/cliente.ts` constrói um `Anthropic` | Que a costura do cliente falso cobre todos os caminhos | Varredura por texto |
| `tests/agente/versao-prompt.test.ts` — `versaoPrompt` sai do arquivo do prompt e é gravada na recomendação | O material da apresentação de prompts | Não compara versões; isso é o placar |

---

## Bloco 7 — Material de salão

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/material/cartaz.test.ts` — o cartaz traz o QR e a frase do garçom, e o QR aponta para a URL do restaurante | Que o material leva ao check-in, que é o antecedente da §12 do escopo | Não lê o QR renderizado; confere o valor codificado |
| `tests/material/tira.test.ts` — a tira lista exatamente os turnos `ligado` do calendário sorteado, nem um a mais | Que o garçom recebe o sorteio, e não uma lista genérica. Vazamento entre turnos começa aqui | Não garante que o garçom siga |
| `tests/material/qr.test.ts` — o material nunca gera QR: ele emoldura o valor recebido, e o teste falha se achar geração de código no caminho do material | O QR é do Comer Fora. Qualquer coisa que pareça o Casa Cheia emitindo identificador de cliente é a barreira 4 da §5 furada em papel | Confere o caminho do material, não o resto do app |
| `tests/material/cartela.test.ts` — **o material não desenha cartela nenhuma**, nem estática: nenhuma rota a gera no servidor e nenhuma tela a renderiza | O corte de 05/12 (spec §1), que tirou a prévia da cartela por redesenhar superfície do Comer Fora sem servir à medição. O teste existe para ela não voltar sem decisão | Não impede a cartela de existir como conceito no banco e no rateio, que é onde ela deve continuar |
| `tests/material/impressao.test.ts` — o cartaz tem a regra `@media print` e nenhuma quebra de página dentro dele | Que imprime em uma página | Não renderiza impressão de verdade. A conferência visual fica no `README` |

---

## Bloco 8 — O script de avaliação

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/avaliar/placar.test.ts` — cada linha do placar grava `versao`, `modelo`, `alvo`, `travas`, `fora_do_catalogo` e `afirmou_ganho` | Que a comparação entre modelos e entre prompts existe em arquivo, e não na memória de quem rodou | Não roda a API; testa o formato com resultados de mentira |
| `tests/avaliar/codigo-de-saida.test.ts` — critério reprovado faz o script sair com código diferente de zero | Que o eval é um portão, não um relatório | — |
| `tests/avaliar/pre-calcular.test.ts` — `scripts/pre-calcular.ts --modelo claude-sonnet-5-5` grava `modelo = 'claude-sonnet-5-5'` na recomendação, e a rota ao vivo continua usando `MODELO_AGENTE` | Que as dez leituras da demonstração podem ser geradas uma vez no modelo caro, por US$ 1 a US$ 2, e servidas do banco a custo zero, sem que isso mude o caminho do caso novo | Não roda a API: o cliente falso registra qual modelo foi pedido |
| `tests/avaliar/alvo-obrigatorio.test.ts` — o `--alvo` é gravado em toda linha, e linha com alvo `localhost` é marcada como não publicável | **Nenhum resultado de localhost vai para a apresentação** | O marcador é do arquivo. Quem copiar o número à mão contorna |

**Os evals com API** (`npm run avaliar`, nunca no `npm test`): E2, nenhum número fora do motor em 30 recomendações por modelo, com queda para reserva abaixo de 20%; E3, zero alavancas fora de A1 a A6 e zero principais com `base = 'inferido'`; E4, zero afirmações de ganho em 20 leituras inconclusivas; E5, zero diferenças em números e alavancas com instrução escondida no texto livre. Os quatro deixam de fora a qualidade da prosa e a experiência do dono, que nenhum critério numérico alcança.

---

## Bloco 9 — Congelamento do dia 7

Os seis itens da §6.1 da spec, como testes. Este bloco não entra na ordem de corte.

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/congelamento/teto-diario.test.ts` — na chamada `TETO_DIARIO + 1`, a rota responde 200 com `fonteTexto = 'reserva'` e o aviso de demonstração | Que estourar o teto é um modo de funcionamento, nunca um erro na tela | Relógio injetado. Não prova a virada de dia no fuso da Vercel |
| `tests/congelamento/limite-ip.test.ts` — o mesmo hash de IP passa do limite e cai no reserva; dois IPs têm contadores independentes | Que um visitante não derruba a demonstração para os outros | Não cobre IP trocando a cada requisição, que um bot faria |
| `tests/congelamento/limite-ip.test.ts` — o valor gravado não contém o IP de entrada em nenhuma forma, e dois IPs dão hashes diferentes | Barreira extra da §7: o limite guarda HMAC com sal, nunca o IP | Não é anonimização irreversível; é o que cabe num MVP, e está declarado |
| `tests/congelamento/pre-calculado.test.ts` — abrir qualquer um dos 10 restaurantes deixa o contador do cliente falso em **zero** | Que a demonstração não gasta crédito, que é o que mantém o link de pé por tempo indeterminado | Não cobre restaurante criado por um visitante, que é o caminho que gasta e por isso tem teto |
| `tests/congelamento/chave-desligada.test.ts` — com `ANTHROPIC_API_KEY` inválida, o fluxo vai do perfil ao material, toda recomendação sai com `fonteTexto = 'reserva'` e nenhuma tela mostra erro | **O último teste da lista.** O produto sobrevive à chave caindo numa semana em que ninguém olha | Roda contra o servidor de teste. A versão que vale é a de fora, no bloco 10 |
| `tests/congelamento/sem-escrita-apos-tag.test.ts` — nenhuma rota de escrita fica acessível sem o perfil criado na sessão | Que o link público não vira um banco de dados de qualquer um | Não é autenticação. É o que cabe, e o rodapé de dados sintéticos diz o que o produto é |

Conferência manual, no `README`: a tag `demo-07-12` aponta para o último deploy bom, e está escrito como voltar a produção para ela.

---

## Bloco 10 — Contra a URL pública

Nenhum destes roda no `npm test`. São a entrega.

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `npm run avaliar -- --alvo https://...` com `MODELO_AGENTE=claude-haiku-5-5` | E2 a E5 verdes contra o deploy, no modelo que atende a produção | — |
| `npm run avaliar -- --alvo https://...` com `MODELO_AGENTE=claude-sonnet-5-5` | O que se ganharia com o modelo caro, medido e não suposto. Se o Haiku reprovar no E2 ou no E3, a variável de produção muda **antes** da tag | Uma rodada só. Não é comparação estatística entre modelos |
| `npm run avaliar -- --alvo https://... --sem-chave` | O fluxo dos 10 restaurantes completo com 100% em `fonteTexto = 'reserva'` e zero erro na tela, visto de fora | — |
| Fluxo completo à mão, duas vezes seguidas, em aba anônima e no celular, cronometrado em 8 minutos | O que só aparece no deploy: variável que faltou, tempo da função, Postgres acordando frio, corpo de 4,5 MB, limite por IP visto de fora | É conferência humana. Entra no `README` com data e resultado |

---

## Bloco 11 — Servidor MCP de leitura

Entrou em 05/12 como decisão fechada (§8 da spec). Nenhuma das três ferramentas chama modelo: as três leem do banco.

| Teste | O que prova | O que deixa de fora |
|---|---|---|
| `tests/mcp/ler-resultado.test.ts` — a saída bate com `montarLeitura` do mesmo restaurante, casa por casa | Que `ler_resultado` **não calcula**: lê o que o motor gravou. Se precisar de conta própria, o desenho está errado | Não prova que a leitura gravada está certa; isso é o bloco 1 |
| `tests/mcp/ler-resultado.test.ts` — a resposta carrega a unidade declarada e o efeito mínimo detectável | Que o número nunca sai sozinho para fora do produto | — |
| `tests/mcp/explicar-evidencia.test.ts` — toda resposta traz a semente registrada e quantos pares fecharam | Que o agente hospedeiro pode narrar o desenho em vez de narrar de memória | Não controla o que o agente de fora faz com isso |
| `tests/mcp/explicar-evidencia.test.ts` — para evidência média ou fraca, a lista do que o método **não** prova nunca vem vazia | A trava de números estendida para fora da nossa tela. É a razão de existir da ferramenta | — |
| `tests/mcp/simular-cenario.test.ts` — a saída traz efeito mínimo detectável e nenhum verbo de promessa da lista fechada | Que simular é dizer o que dá para detectar, nunca prever resultado | Lista fechada de verbos, como no E4 |
| `tests/mcp/sem-escrita.test.ts` — as três ferramentas publicadas são exatamente três, e nenhuma grava | **Qualquer agente pode perguntar; nenhum pode mexer no restaurante.** O teste falha se uma quarta ferramenta aparecer, ou se alguma abrir transação de escrita | Não impede que alguma leitura seja cara; o limite por IP cobre isso |
| `tests/mcp/uma-definicao.test.ts` — a ferramenta do SDK e a da rota MCP chamam a mesma função de `lib/ferramentas/` | Que não há duas verdades. É o que permite ao E2 e ao E3 cobrirem os dois caminhos sem rodar duas vezes | — |
| `tests/mcp/trava.test.ts` — a saída das três passa por `conferirTextoFinal` contra os números do motor e vai acompanhada da lista de números permitidos | Que a trava vale dentro do MCP igual vale na tela | — |
| `tests/mcp/sem-credito.test.ts` — exercitar as três deixa o contador do cliente falso em zero | Que o MCP não gasta crédito e por isso não ameaça o congelamento | — |
| `tests/mcp/flag.test.ts` — com `MCP_LIGADO` desligada a rota some e nenhuma tela quebra | O caminho de desligar depois da tag: variável de ambiente, não deploy de código | — |

---

## As sete barreiras de privacidade, e onde cada uma é testada

Nenhuma barreira tem teste próprio: cada uma vive no bloco onde o caminho dela existe. Esta tabela é o índice, para que nenhuma fique sem dono.

| Barreira | Teste que a cobre | Bloco |
|---|---|---|
| 1 Nenhuma imagem entra no produto | `tests/privacidade/sem-imagem.test.ts` — varre rotas e `app/` atrás de `multipart/form-data`, `image/`, `FormData` com arquivo e `<input type="file">`, e `package.json` atrás de `tesseract`, `sharp`, `jimp`, `canvas`, `vision`; falha se alguma chamada ao SDK montar bloco de conteúdo `image` | 4 |
| 2 Schema de entrada só numérico | `tests/grade/schema-estrito.test.ts` — seis objetos com campo a mais, inclusive `nome` e `cpf`, todos recusados pelo `.strict()` | 4 |
| 3 Filtro de padrões no texto livre | `tests/privacidade/filtro.test.ts` — recusa CPF gerado no próprio teste com dígito verificador correto, CNPJ, telefone com e sem DDD, e-mail e cartão; deixa passar `R$ 1.234,56` e `142 clientes` | 4 |
| 4 Nada grava sem confirmação | `tests/grade/colagem.test.ts` | 4 |
| 5 Banco só com agregado | `tests/db/invariantes.test.ts` | 4 |
| 6 Supressão de grupo pequeno | `tests/privacidade/supressao.test.ts` — grupo com 2 check-ins não aparece como 2 em nenhum campo `formatado`; o teste usa a constante `K_MINIMO`, nunca o literal | 4 |
| 7 Prompt montado só do motor | `tests/agente/payload.test.ts` | 6 |

---

## O que a suíte inteira deixa de fora

Escrito aqui para que a resposta exista antes da pergunta.

- **Que o fator pessoas por comanda esteja certo.** Nenhuma conta percebe fator errado. A margem erra na mesma proporção, e por isso o fator aparece na tela ao lado do número que ele gerou.
- **Que o dono cumpra o sorteio.** A taxa de cumprimento é medida e mostrada; o vazamento entre turnos faz o efeito parecer menor, nunca maior.
- **Que os pressupostos do gerador sintético valham no mundo.** Dados sintéticos provam o método, não o efeito. Os três cenários adversos existem justamente para mostrar onde o método dobra.
- **Que a dor exista como descrita.** Não foi validada com donos. É limite declarado na tela, em `tests/tela/sem-promessa-de-pesquisa.test.ts`, e não comparação com ninguém.
- **Que nome próprio em texto livre não passe.** Regex não resolve isso. A defesa é estrutural: não há campo de texto livre no caminho do dado, e o prompt é montado só do motor.
- **Que alguém revise a frase antes de o dono lê-la.** O humano no circuito da §1.5 é do produto, não do modelo: as quatro portas impedem número inventado, alavanca fora do catálogo e ação sobre o restaurante, e nenhuma delas impede uma frase apenas estranha de chegar à tela.
- **A aparência e a prosa.** Captura de tela e qualidade de texto não têm teste. Têm olho humano, uma vez, antes da tag.
