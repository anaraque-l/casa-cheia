# Bateria de ponta a ponta em produção — 07/12/2026

Alvo: `https://casa-cheia-ebon.vercel.app`, no estado promovido para `main` (**`8970eea`**).
Tudo leitura: nenhuma rota desta bateria escreve no banco.

A bateria rodou duas vezes no mesmo dia, porque o alvo mudou no meio: a primeira passada
mediu `69b11e6`; depois o #75 entrou na develop (`19cf0d6`) e a develop foi promovida
pelo #76 (`8970eea`), trazendo a frase na tela quando a ação vai para a plataforma.
**Nada do #75 toca as três rotas** — ele muda a tela do dono e a server action —, então o
conteúdo das medições abaixo vale para os dois commits. Refeito e confirmado contra o
`8970eea`: `/api/saude` em 200 e `POST /api/comer-fora/acoes` em 503.

Depois destas medições a `main` andou mais uma vez, para **`8179dfe`** (#79, que levou a §9
do #78). Só documentação: nenhum código, nenhuma rota, nada que invalide o que está medido
aqui.

## 1. O que a visitante vê

| Caso | Esperado | Medido |
| --- | --- | --- |
| `GET /` | 200, tela de entrada | 200 |
| `GET /casa/cantina-do-bairro` | 200, três ações na tela | 200, três cartões com números e botões |
| `GET /casa/cafe-da-praca` | 200 | 200 |
| `GET /casa/bistro-da-vila` | 200 | 200 |
| `GET /casa/pizzaria-do-largo` | 200 | 200 |
| `GET /casa/nova-bbb585fa` (casa cadastrada) | 200 | 200 |

A casa de exemplo abre com "Três ações pra esta semana", o painel de números
(3 horários, 12 clientes a um selo, 61 de uma visita só, 148 com cartela começada) e
os três cartões escritos pelo agente, cada um com "Aprovar" e "Agora não".

## 2. Fora do caminho feliz

| Caso | Esperado | Medido |
| --- | --- | --- |
| `GET /casa/nao-existe-mesmo` | tela "Não achamos esta casa" | tela correta, HTTP 200 |
| `GET /casa/CANTINA-DO-BAIRRO` (caixa alta) | idem | idem |
| `GET /casa/<300 caracteres>` | idem | idem |
| `GET /casa/..%2f..%2fetc%2fpasswd` | recusa | 400 |
| `GET /api/rota-que-nao-existe` | 404 | 404 |
| `POST /api/saude` | 405 | 405 |

O HTTP 200 na casa inexistente **é o desenho, não defeito**. A rota embrulha quem lê
`params` num `<Suspense>` por exigência do `cacheComponents`; com isso o cabeçalho da
resposta sai antes de `notFound()` resolver, e o status já foi escrito. A pessoa vê a
tela certa — "Não achamos esta casa", com o prazo de 7 dias e o botão de voltar —
conferida no navegador, não só no HTML cru.

Registro de medição: a primeira passada marcou este caso como defeito. O erro foi do
teste: ele procurava no corpo a frase "não encontrada", que a tela não usa. A tela diz
"Não achamos esta casa". Conferir HTML cru de página com PPR não decide nada, porque o
conteúdo chega em payload escapado; quem decide é ler a página renderizada.

O alcance dessa lição é a **tela**, e só ela. As três rotas de `app/api/comer-fora/` são
Route Handlers que devolvem JSON, com `connection()` e `cache-control: no-store`: sem
prerender, sem `<Suspense>`, sem payload escapado. Medição por corpo JSON e código de
status decide ali, e não precisa de navegador.

## 3. As três rotas do Comer Fora

### 3.1 Antes do segredo (medido às 16h)

`SEGREDO_COMER_FORA` ainda não estava posto na Vercel, então as três respondiam 503 — que é
o comportamento desenhado para a ausência do segredo.

| Caso | Medido |
| --- | --- |
| `GET /api/comer-fora/acoes` | 405 |
| `POST /api/comer-fora/acoes` | 503 |
| `GET /api/comer-fora/acoes/<id>` | 503 |
| `PATCH /api/comer-fora/acoes/<id>` | 405 |
| `GET /api/comer-fora/eventos` | 405 |
| `POST /api/comer-fora/eventos` | 503 |
| `POST /api/comer-fora/acoes` com corpo que não é JSON | 503 |

A última linha responde, por medição, a pergunta de precedência que estava aberta com a
sessão da API: **o 503 vem antes do 400**. A ausência do segredo é verificada antes de o
corpo ser lido. Verbo errado (405) é decidido pelo roteador do Next, antes das duas.

Enquanto o segredo não estiver posto, o laço com o Comer Fora não fecha em produção.
Isso não afeta nenhuma tela: a publicação roda depois da gravação e volta sem fazer nada
quando o segredo falta.

### 3.2 Depois do segredo e do redeploy

A Ana pôs `SEGREDO_COMER_FORA` na Vercel e redeployou. **A partir daí o §3.1 deixa de
valer**, e o caminho de dentro ficou alcançável em produção pela primeira vez. Remedido:

| Caso | Esperado pelo desenho | Medido |
| --- | --- | --- |
| `POST /acoes` com corpo que não é JSON | 400 `corpo_invalido` | **400**, "o corpo precisa ser JSON" |
| `POST /acoes` com `{}` | 422 `pedido_invalido` | **422**, com o campo e o problema por campo |
| `POST /eventos` sem assinatura | 401 `assinatura_invalida` | **401** |
| `POST /eventos` sem assinatura e com corpo que não é JSON | 401, não 400 | **401** |
| `GET /acoes/<id>` inexistente | 404 `acao_desconhecida` | **404** |
| `GET /acoes`, `GET /eventos` | 405 | **405** |
| `GET /api/saude` | 200 | **200** |

A quarta linha é a que vale olhar: em `/eventos` a assinatura é conferida **antes** de o
corpo ser lido, de propósito, então corpo malformado com assinatura ausente dá 401 e não
400. Cada ramo que a sessão da API tinha descrito lendo o código está agora confirmado por
HTTP contra produção. A precedência completa, do lado de fora para dentro, é:

```
413 (corpo grande demais, cortado pela Vercel) → 405 (roteador do Next)
  → 503 (segredo ausente) → 401 (assinatura, só em /eventos)
  → 400 (corpo não é JSON) → 409 (chave já usada) → 422 (pedido inválido)
```

O primeiro degrau veio depois, da sessão da API: um corpo de 6 MB volta **413
`FUNCTION_PAYLOAD_TOO_LARGE`**, cortado pela plataforma antes de a rota existir. Vale
registrar porque é o único código desta lista que o repositório não escreve.

**O caminho feliz assinado foi medido pela sessão da API**, não nesta bateria: assinar exige
o segredo, e o valor não passa por este agente. Medições dela, logo depois do redeploy:

| Caso | Medido |
| --- | --- |
| `POST /acoes` válido | **201**, `acao_88b0294f76f9`, janela de 7 dias |
| o **mesmo corpo** de novo | **200**, `repetida: true`, **mesmo id** |
| benefício de 80 | **201** com `status: "recusada"` e o motivo em português |
| `GET /acoes/acao_88b0294f76f9` | **200**, ação inteira |
| `DELETE /acoes` | **405** |

A segunda linha é a idempotência confirmada fora do teste. A quarta foi **reconferida nesta
sessão**, de forma independente: `GET` devolveu 200 com `status: "no_ar"` — ou seja, o
estado em memória sobreviveu **entre invocações**. Isso é evidência, não garantia: foram
chamadas seguidas e a Vercel reaproveitou a instância. **Não inverte o §6**, e o `GET` segue
fora do roteiro ao vivo.

O laço completo continua provado por teste determinístico em
`tests/comer-fora/laco-completo.test.ts`.

#### O 404 do §6 aconteceu, e a leitura otimista acima cai

Medição posterior da sessão da API, em produção: seis `POST /acoes` disparados **ao mesmo
tempo**, e o `GET` da ação logo em seguida devolveu **404 `acao_desconhecida`**. As chamadas
se espalharam por instâncias, e a que serviu o `GET` nunca viu a escrita.

Ou seja: o 200 reconferido acima e este 404 são a mesma rota, medida duas vezes. Em sequência
morna, a instância é reaproveitada e o estado sobrevive; com concorrência no meio, não. A
primeira medição não provava nada — esta prova o contrário. **O `GET` fica fora do roteiro ao
vivo**, agora com as duas medições em vez de uma suposição.

#### A idempotência da identidade está provada; a do relato, não

Na mesma rajada de seis `POST` simultâneos com a **mesma** `chaveDeIdempotencia`, a sessão da
API mediu **seis 201, todos com `repetida: false` e todos com o mesmo id**
(`acao_465fdc473094`).

A identidade aguenta, e é o que importa: o id sai de HMAC do pedido, então as seis execuções
concordam e **nenhuma ação duplicada nasce**. O que não aguenta é o relato — `porChave` e
`guardar` não são atômicos, os `await` intercalam, e cada execução se acha a primeira. Pelo
fio, quem clicasse duas vezes no mesmo instante leria "já está valendo" duas vezes, em vez de
"já estava valendo" na segunda.

Não publica duas vezes, não escreve no banco, não duplica nada: o efeito é a frase. **Não
corrigido hoje, de propósito** — é 07/12, e a correção mexe no repositório que o §6 já marca
para depois do congelamento.

### 3.3 Uma assimetria não declarada no contrato do simulador

`POST /api/comer-fora/acoes` **não autentica quem chama**: o segredo ali serve para derivar
o id e assinar o pacote de eventos de saída, não para barrar a entrada
(`app/api/comer-fora/acoes/route.ts`, onde o único portão é o `segredoDoAmbiente` do §3.1).
Quem souber a URL consegue publicar uma ação no simulador. `/eventos` é diferente — esse
exige a assinatura HMAC, e a confere antes de ler o corpo.

**Não chamar isso de "propriedade conhecida".** Seria dar a entender decisão pesada e
tomada, e não foi: a spec explica por que o **id** sai de HMAC (§6), para não ser adivinhável
a partir do slug, e isso protege leitura. Sobre proteger **escrita** não há linha nenhuma, em
lugar nenhum. É assimetria não declarada, e quem a encontra primeiro devia ser a autora, não
a banca.

**Por que ela existe de verdade, e aí deixa de parecer descuido.** O segredo é compartilhado
entre os dois lados do mesmo simulador. `/acoes` conferindo assinatura provaria apenas que
quem chamou leu o mesmo `.env` — autenticação de integração é justamente o que um simulador
não consegue encenar com credencial que ele próprio distribui. Numa integração real quem
autentica é a plataforma, com credencial que ela emite e que o Casa Cheia nunca escolhe.
Isso é limite de escopo do simulador, e vale dito em voz alta.

**A contenção, provada e não afirmada.** O alcance é um `Map` em memória que morre com o
processo: sem dado pessoal, sem escrita no banco e sem chamada de saída (spec §10, nenhuma
rota faz chamada externa). O pior caso real é ação de enfeite num armazém que some sozinho.
A escrita do produto é outra porta — a server action, com `comLimiteDoLink`.

Os dois lados estão presos em `tests/comer-fora/assimetria-do-contrato.test.ts`: o que
`/eventos` garante, e o limite de `/acoes` como **caracterização**, com instrução escrita de
apagar aquele bloco se alguém fechar a porta, em vez de fazer o código caber no teste.

**Se for para fechar**, é simétrico e barato: o mesmo `conferirAssinatura` e o mesmo
cabeçalho `x-comer-fora-assinatura` de `/eventos`, aplicados em `/acoes` antes do parse, com
o `fio.ts` passando a assinar o que manda. Dez linhas, zero migration. **Não feito**, por ser
o dia do congelamento: como achado declarado vale mais do que como correção às pressas.

## 4. Saúde

```
{"ok":true,"versaoPrompt":"semana-n6-v13","versaoMotor":"motor-2026-12-06",
 "modelo":"gemini-2.5-flash","banco":{"respondeu":true,"casas":5}}
```

Bate com o que foi promovido: prompt v13 em todos os cartões da semana corrente.

## 5. Nenhum vazamento

Nenhuma das respostas de erro traz rastro de pilha, caminho de arquivo do servidor, nome
de tabela ou texto de exceção do banco. As de 503 trazem só a frase de indisponibilidade.

## 6. O que fica aberto

1. ~~**`SEGREDO_COMER_FORA` na Vercel.**~~ **Fechado**: a Ana pôs a variável e redeployou,
   e o §3.2 mede o resultado. Fica o registro de uma confusão que vale evitar: **esse segredo não é do iFood, e não existe
   API real do iFood aqui.** As três rotas são um simulador escrito neste repositório — a
   nossa própria metade fingindo ser a plataforma, que é o que o briefing pede ("use dados
   públicos ou de exemplo criados por você"). O segredo é só a chave que as duas metades
   usam para assinar o HMAC entre si: qualquer string aleatória de 16 caracteres ou mais
   serve, não há valor certo e não se pede a ninguém. Quem gera e põe é a Ana; o valor não
   passa pelo agente nem por este documento.
2. ~~**Falha de publicação é invisível.**~~ **Fechado** no PR #77: o `catch` de
   `publicarNoComerFora`, em `app/acoes-do-dono.ts`, passou a registrar `console.error`
   com casa, ordem e decisão — que a Vercel coleta. O isolamento continua igual (o fluxo e
   o `return null` não mudaram), e o conteúdo do ajuste, escrito pelo dono, fica fora do
   log.
3. **Estado em memória** — **deixou de ser risco e virou medição**. O 404
   `acao_desconhecida` aconteceu em produção, sob concorrência (§3.2). `lib/comer-fora/repositorio.ts` guarda uma instância por
   processo. Em serverless, um POST numa instância e um GET noutra dão 404. O risco é
   mitigado pelo reúso de instâncias do Fluid Compute, mas não eliminado, e o caso que
   interessa é o pior: o dono aprova pela tela (uma invocação) e o GET é aberto depois
   (outra). O único conserto de verdade é uma implementação persistente atrás da mesma
   interface `Repositorio` — quatro métodos, sem tocar em rota nenhuma —, que pede tabela,
   logo migration, logo o "pode" da Ana. **Não feito, por ser o dia do congelamento.** A
   contenção de graça é não demonstrar o GET ao vivo: o laço completo já está provado por
   teste determinístico em `tests/comer-fora/laco-completo.test.ts`.

4. **A idempotência do relato, sob concorrência.** Seis `POST` simultâneos com a mesma
   chave devolvem seis `repetida: false` (§3.2). A identidade aguenta e nada duplica; o que
   mente é a frase. Mesma causa do item 3 — `porChave` e `guardar` não são atômicos — e
   mesmo conserto: a implementação persistente, que resolve os dois numa transação só.
   Cosmético, e só sob clique simultâneo. **Não corrigido hoje.**

Nenhum dos quatro é defeito de tela. Os quatro são do laço com o Comer Fora, que é a parte
que ainda não foi exercitada em produção pela tela.
