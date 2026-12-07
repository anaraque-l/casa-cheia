# Spec: a API de conexão com o Comer Fora

**Este serviço é um simulador, escrito para o case. Ele não fala com nenhum sistema do iFood, não
tem credencial de plataforma nenhuma e nenhuma rota daqui sai da aplicação.** `[CÓDIGO]`

Escrita em 07/12/2026. Pergunta que ela responde: **o cartão que o dono aprovou morre no banco do
Casa Cheia — o que falta para o laço fechar, e qual é a menor peça que prova esse laço no pitch?**

Etiquetas, as mesmas do repositório: `[FATO]` fonte pública · `[FICTÍCIO]` número ou regra de
partida do case · `[CÓDIGO]` conferido neste repositório · `[INFERÊNCIA]` deduzido · `[HIPÓTESE]` a
validar · `[LACUNA]` não confirmado.

---

## 1. Por que ela existe

O produto já faz quatro quintos do caminho: o motor elege a frente e calcula os números
(`lib/motor/`) `[CÓDIGO]`, o agente escreve o cartão (`lib/agente/`) `[CÓDIGO]`, a tela mostra, e a
decisão do dono é gravada por `app/acoes-do-dono.ts` `[CÓDIGO]`. Aí para. Aprovar o cartão não liga
o cupom, não dispara a mensagem e não troca a cartela: hoje a aprovação é uma linha na tabela
`decisao` e nada mais. `[CÓDIGO]`

Numa integração de verdade, o quinto passo seria uma chamada à plataforma do Comer Fora, e o
sexto, o resultado voltando para o medidor. **O iFood não dá API nem dado real para o case** — é
regra do briefing, junto com "nada de dado pessoal" `[FICTÍCIO]`. Então o que se constrói aqui é o
**contrato** desse laço, com um serviço sintético do outro lado: o pitch mostra o fluxo inteiro
fechando, e quem for integrar de verdade já sabe o formato que precisa pedir.

---

## 2. O que é simulado e o que seria real

| Peça | Aqui | Numa integração de verdade |
|---|---|---|
| Quem recebe a ação | Rota `POST /api/comer-fora/acoes` dentro desta mesma aplicação `[CÓDIGO]` | Endpoint da plataforma do Comer Fora, noutro domínio e noutra organização `[HIPÓTESE]` |
| Autenticação do Casa Cheia na plataforma | Nenhuma: a rota é aberta, como o resto do link da demonstração `[CÓDIGO]` | Credencial de parceiro (OAuth client credentials ou chave de integração), com escopo por restaurante `[HIPÓTESE]` |
| Efeito da ação | Nenhum. Nenhum cupom é criado, nenhuma mensagem é enviada, nenhuma cartela muda `[CÓDIGO]` | Cupom no catálogo da casa, campanha no CRM, troca da cartela, pedido de peça para o salão `[HIPÓTESE]` |
| Ciclo de vida da ação | Derivado do relógio contra a janela, sem processo de fundo `[CÓDIGO]` | Fila da plataforma, revisão de regras comerciais, publicação, encerramento `[HIPÓTESE]` |
| Resultado da ação | Números sintéticos, de semente fixa derivada do identificador da ação (§7) `[CÓDIGO]` | Check-ins e resgates medidos pela plataforma `[HIPÓTESE]` |
| Caminho de volta | Rota `POST /api/comer-fora/eventos`, chamada por quem tiver o segredo `[CÓDIGO]` | Webhook assinado da plataforma, com reenvio e ordem não garantida `[HIPÓTESE]` |
| Estado | Memória do processo (§8) `[CÓDIGO]` | Banco da plataforma, com retenção e auditoria `[HIPÓTESE]` |

O que **não** é simulado, e vale igual nos dois mundos: o formato do corpo, a regra de
idempotência, a assinatura do caminho de volta e o grão do dado que circula. É para isso que esta
spec serve.

---

## 3. As quatro ações

São as mesmas quatro frentes que o motor já elege (`lib/dados/contrato.ts`, `lib/agente/fichas.ts`)
`[CÓDIGO]`. A API não inventa frente nova; ela dá um nome de ação para cada uma:

| `tipo` da ação | Frente do motor | O que a plataforma faria |
|---|---|---|
| `cupom_em_horario` | `horario_vazio` | Publicar um cupom válido só naquele dia e turno |
| `mensagem_perto_do_premio` | `retorno` | Disparar a mensagem aprovada para quem está a poucos selos do prêmio |
| `troca_de_cartela` | `cartela` | Trocar o tamanho da cartela da casa |
| `display_no_salao` | `salao` | Enviar a peça física para o salão |

---

## 4. `POST /api/comer-fora/acoes` — publicar a ação aprovada

**Corpo** (`PedidoDePublicacao`, validado por Zod em `lib/comer-fora/contrato.ts`) `[CÓDIGO]`:

```json
{
  "slug": "casa-cheia-exemplo",
  "ordem": 1,
  "tipo": "cupom_em_horario",
  "parametros": { "tipo": "cupom", "valor": 12, "minimoPedido": 40, "tetoResgatesSemana": 60,
                  "validadeDias": 14, "periodo": "jantar", "diasSemana": [2, 3] },
  "chaveDeIdempotencia": "casa-cheia-exemplo-2026-W49-1"
}
```

- `slug`: o mesmo slug público da casa que as telas usam, `^[a-z0-9-]{1,60}$`. **Nunca o id interno**,
  pela mesma razão que as Server Actions não o aceitam `[CÓDIGO]`.
- `ordem`: inteiro de 1 a 3, a posição do cartão na semana.
- `chaveDeIdempotencia`: texto de 8 a 120 caracteres, escolhido por quem chama (§6).

**Os parâmetros espelham os schemas do editor do dono.** `cupom_em_horario` tem os campos de
`AjusteDoBeneficio` e `troca_de_cartela` os de `AjusteDaCartela`, ambos de `lib/db/decisao.ts`
`[CÓDIGO]`. Não é estética: §11 mostra que esse é o **único** lugar do produto onde os parâmetros
operacionais de uma ação existem. Um schema com campo próprio obrigaria quem publica a inventar o
número na hora do clique.

**Parâmetros, por tipo.** Cada tipo tem o seu schema; parâmetro de outro tipo é recusado, e campo
desconhecido também — o schema é estrito, para que um campo digitado errado seja erro visível e não
silêncio.

| `tipo` | Campos |
|---|---|
| `cupom_em_horario` | `tipo` (`cupom`, `cashback`, `item_gratis`, `cortesia`, `leve2pague1`), `valor`, `minimoPedido` (anulável), `tetoResgatesSemana`, `validadeDias`, `periodo` `almoco`\|`jantar`\|`dia_todo`, `diasSemana` (1 a 7 dias, sem repetir) |
| `mensagem_perto_do_premio` | `selosFaltando` inteiro 1–3, `texto` 10–500 caracteres |
| `troca_de_cartela` | `metaCartela` inteiro 1–50, `seloInicial` inteiro 0–50 ou nulo, sempre menor que a meta |
| `display_no_salao` | `peca` `mesa`\|`balcao`\|`vitrine`, `quantidade` inteiro 1–50 |

O `texto` de `mensagem_perto_do_premio` passa pelo filtro de dado pessoal de
`lib/privacidade/texto-livre.ts` antes de qualquer outra coisa: CPF, CNPJ, e-mail ou telefone no
texto recusam o pedido com 422 `[CÓDIGO]`. O filtro **recusa, não limpa** — a decisão é daquele
arquivo e esta rota só a herda.

**Resposta 201** (ou 200, quando a chave se repete — §6):

```json
{
  "id": "acao_3f9c1a7b2e04",
  "status": "agendada",
  "janela": { "inicio": "2026-12-07T12:00:00.000Z", "fim": "2026-12-14T12:00:00.000Z" },
  "repetida": false,
  "motivo": null
}
```

`motivo` só vem preenchido quando `status` é `recusada`.

A janela vale **7 dias a partir do instante do pedido**. É escolha deste simulador, para casar com
a semana do produto, e não número do briefing `[FICTÍCIO]`.

**Erros:**

| Código | Quando | Corpo |
|---|---|---|
| 400 | Corpo que não é JSON | `{ "erro": "corpo_invalido", "motivo": "..." }` |
| 422 | Corpo que o schema recusa, ou dado pessoal no texto | `{ "erro": "pedido_invalido", "problemas": [{ "campo": "...", "problema": "..." }] }` |
| 409 | Mesma chave de idempotência com corpo diferente (§6) | `{ "erro": "chave_ja_usada", "motivo": "..." }` |
| 503 | `SEGREDO_COMER_FORA` ausente (§9) | `{ "erro": "simulador_sem_segredo", "motivo": "..." }` |

Uma ação pode nascer **recusada**, e isso é resposta 201 com `status: "recusada"`, não erro: o
pedido estava bem formado, a plataforma simulada é que não o aceita. As três regras de recusa são
fixas e só dependem dos parâmetros `[FICTÍCIO]`:

| Motivo | Regra |
|---|---|
| `beneficio_acima_do_teto` | `cupom_em_horario` com `valor` acima de 50 |
| `cartela_longa_demais` | `troca_de_cartela` com `metaCartela` acima de 12 |
| `tiragem_acima_do_teto` | `display_no_salao` com `quantidade` acima de 30 |

Elas existem para que o Casa Cheia tenha o caminho da recusa construído e testado antes de existir
uma plataforma de verdade com regras comerciais próprias `[INFERÊNCIA]`.

---

## 5. `GET /api/comer-fora/acoes/<id>` — o estado da ação

Resposta 200:

```json
{
  "id": "acao_3f9c1a7b2e04",
  "slug": "casa-cheia-exemplo",
  "ordem": 1,
  "tipo": "cupom_em_horario",
  "status": "no_ar",
  "janela": { "inicio": "...", "fim": "..." },
  "motivo": null
}
```

`status` é um dos quatro: `agendada`, `no_ar`, `encerrada`, `recusada`. Os três primeiros são
**derivados do relógio** contra a janela — antes do início, `agendada`; dentro, `no_ar`; depois,
`encerrada` — e por isso não há processo de fundo mudando linha nenhuma `[CÓDIGO]`. `recusada` é
decidida na publicação e não muda nunca; só ela traz `motivo` preenchido.

404 com `{ "erro": "acao_desconhecida" }` quando o id não existe. O id é opaco e não diz nada sobre
a casa (§6), então um 404 aqui não é vazamento de nada.

---

## 6. Idempotência

A mesma ação aprovada pode chegar duas vezes: o dono clica duas vezes, a rede repete, um reenvio
acontece. **Publicar duas vezes significaria dois cupons para a mesma semana**, e isso é dinheiro do
restaurante `[INFERÊNCIA]`.

A regra, inteira:

1. O identificador da ação **é derivado do pedido**, não sorteado:
   `acao_` + os 12 primeiros dígitos hexadecimais de `HMAC-SHA256(segredo, slug + '\n' + ordem + '\n' + tipo + '\n' + chaveDeIdempotencia)`.
   Deriva da chave, não do corpo todo, porque a chave é o que identifica a intenção.
2. Chave repetida **com os mesmos parâmetros** devolve a ação que já existe, com `repetida: true` e
   resposta 200. Nada é criado, e `janela` e `status` são os da primeira publicação.
3. Chave repetida **com parâmetros diferentes** é 409. São duas intenções diferentes com o mesmo
   nome: devolver a primeira esconderia a segunda, e criar a segunda quebraria a promessa da chave.
4. Como o id sai de HMAC com o segredo, ele não é adivinhável a partir do slug por quem não o tem, e
   não carrega o slug dentro de si.

O slug não entra no id em claro justamente para que o id possa circular em log sem dizer de que casa
se trata `[INFERÊNCIA]`.

---

## 7. `POST /api/comer-fora/eventos` — o caminho de volta

É por aqui que o Comer Fora devolve o que aconteceu com a ação. **Em agregado por dia e turno, e
nada além disso.**

**Cabeçalhos:** `x-comer-fora-assinatura: sha256=<hex>`, o HMAC-SHA256 do corpo cru, com o mesmo
segredo. Comparação em tempo constante (`timingSafeEqual`) `[CÓDIGO]`.

**Corpo:**

```json
{
  "acaoId": "acao_3f9c1a7b2e04",
  "semanaIso": "2026-W50",
  "dias": [
    { "data": "2026-12-08", "periodo": "jantar",
      "elegiveisTratados": 120, "visitasTratados": 31,
      "elegiveisControle": 40, "visitasControle": 8,
      "resgates": 12 }
  ]
}
```

Cada linha é um par dia+turno, sem repetição, no máximo 14 linhas (uma semana de dois turnos). Os
cinco números são os mesmos cinco de `SemanaDoControle` em `lib/dados/contrato.ts` `[CÓDIGO]`: é o
que o medidor do produto já sabe ler.

**Resposta 200:** o agregado da semana, somado pelos dias, **no formato que `conferirContrato` já
aceita** — uma entrada de `historico` com `frente`, `beneficio` e `semanas`:

```json
{
  "acaoId": "acao_3f9c1a7b2e04",
  "semanaIso": "2026-W50",
  "entradaDeHistorico": {
    "frente": "horario_vazio",
    "beneficio": { "tipo": "cupom" },
    "semanas": [{ "elegiveisTratados": 120, "visitasTratados": 31,
                  "elegiveisControle": 40, "visitasControle": 8, "resgates": 12 }]
  }
}
```

**Erros:**

| Código | Quando | Corpo |
|---|---|---|
| 401 | Assinatura ausente, malformada ou que não confere. O motivo nunca repete nem o segredo nem a assinatura esperada | `{ "erro": "assinatura_invalida", "motivo": "..." }` |
| 404 | `acaoId` que não existe | `{ "erro": "acao_desconhecida" }` |
| 422 | Corpo que não é JSON, que o schema recusa, par dia+turno repetido, ou soma que o contrato do produto não aceita (mais resgates do que visitas de quem recebeu, visita sem elegível) | `{ "erro": "pacote_invalido", "problemas": [...] }` |
| 503 | `SEGREDO_COMER_FORA` ausente (§9) | `{ "erro": "simulador_sem_segredo", "motivo": "..." }` |

A assinatura é conferida **antes** de olhar o corpo: corpo malformado com assinatura inválida é 401,
não 422. Quem não tem o segredo não descobre, pela resposta, se o `acaoId` existe `[INFERÊNCIA]`.

**O simulador de resultado.** Para o pitch funcionar sem ninguém digitar números, `lib/comer-fora/`
sabe gerar esses eventos: `simularEventos(acaoId, ...)` deriva uma semente dos dígitos do próprio
identificador e produz os cinco números de cada dia+turno. A mesma ação dá sempre o mesmo resultado,
hoje e na apresentação. Não há `Math.random` em lugar nenhum, e o relógio entra por parâmetro, como
no motor `[CÓDIGO]`.

---

## 8. Persistência

O estado mora atrás de uma interface pequena — `Repositorio`, em `lib/comer-fora/repositorio.ts`,
com quatro métodos (`porId`, `porChave`, `guardar`, `guardarEventos`) — e a única implementação
hoje é **em memória** `[CÓDIGO]`.

Isso é decisão, não atalho inacabado: **nenhuma migration nova entra neste repositório sem o "pode"
da Ana**, e o laço que o pitch precisa mostrar não exige tabela. O custo, declarado: o estado morre
com o processo, e em ambiente serverless cada instância tem o seu — uma ação publicada numa
instância pode dar 404 noutra `[INFERÊNCIA]`. Para o pitch, que é um fluxo contínuo, isso não
aparece; para uso de verdade, a troca é implementar a mesma interface contra a Neon, sem tocar nas
rotas.

---

## 9. Por que nenhum dado pessoal trafega

Três barreiras, nenhuma delas de confiança:

1. **O schema não tem campo para isso.** Não existe `clienteId`, `telefone`, `email`, `nome` nem
   `cpf` em pedido nenhum desta API, e os schemas Zod são estritos: campo desconhecido é recusado,
   não ignorado. Não há onde escrever dado pessoal.
2. **O grão é agregado, por construção.** O caminho de volta só aceita contagem por dia e turno — os
   cinco números de `SemanaDoControle`. Não existe rota que aceite ou devolva uma linha por pessoa.
   É a mesma regra do `lib/dados/contrato.ts`, que o produto já segue `[CÓDIGO]`.
3. **O único texto livre é filtrado.** O `texto` da mensagem passa por `filtrarTextoLivre` e é
   recusado se tiver forma de CPF, CNPJ, e-mail ou telefone. O limite desse filtro é o declarado
   naquele arquivo: **nome de pessoa passa**, e a defesa contra nome é não haver campo para ele
   `[CÓDIGO]`.

O `SEGREDO_COMER_FORA` é a chave do HMAC. **O valor é escolhido por quem opera a
demonstração: qualquer texto com 16 caracteres ou mais.** Não é credencial do iFood, e não existe
uma a pedir — o simulador é nosso dos dois lados, e o segredo só serve para as duas pontas deste
repositório assinarem a mesma coisa `[CÓDIGO]`. Ele **não** entra em `lib/ambiente.ts`: faltando, as rotas
respondem 503 com `simulador_sem_segredo` e nada mais acontece — o resto da aplicação sobe igual,
porque esta API é um anexo da demonstração e não uma dependência das telas `[CÓDIGO]`. Nenhuma
mensagem de erro repete o segredo, a assinatura esperada ou qualquer trecho deles.

---

## 10. O que esta API **não** faz

- Não fala com o iFood, com o Comer Fora nem com sistema externo nenhum. Nenhuma rota daqui faz
  chamada de saída.
- Não cria cupom, não envia mensagem, não troca cartela e não manda peça para salão nenhum.
- Não chama o modelo de linguagem. O texto já vem escrito e aprovado pelo dono.
- Não autentica ninguém. A rota de publicação é aberta, como o resto do link da demonstração; só o
  caminho de volta tem assinatura, porque é ele que escreve resultado.
- Não limita uso por visitante. `lib/privacidade/guarda-escrita.ts` protege as escritas no banco, e
  esta API não escreve no banco `[CÓDIGO]`.
- Não guarda nada entre reinícios (§8).
- Não mede nada. Ela entrega o agregado no formato que o motor aceita; quem calcula efeito é
  `lib/motor/` `[CÓDIGO]`.
- Não tem versionamento de contrato, reenvio, fila, nem ordem garantida de eventos — tudo isso
  existiria numa integração de verdade e está fora do escopo deste case `[LACUNA]`.

---

## 11. O fio com a decisão do dono, e o que ele mediu

A API só vale se o botão do dono chegar nela. Ao ligar o fio, apareceu um fato do produto que não
estava escrito em lugar nenhum, e que vale mais do que o fio:

**O cartão da semana não carrega parâmetro operacional nenhum.** `lib/agente/gravar.ts` grava a ação
com `beneficio_proposto` nulo e sem `beneficio_id` `[CÓDIGO]`. O que o cartão tem é frente,
variante, texto para o dono e números citados. Não tem o dia do cupom, o valor, o teto de resgates,
o texto que o cliente leria nem a tiragem da peça. O único lugar do produto onde esses campos
existem é o **ajuste**: `AjusteDoBeneficio` e `AjusteDaCartela` `[CÓDIGO]`.

A consequência, que é uma decisão de projeto e não um acidente:

| Caminho do dono | Publica? | Por quê |
|---|---|---|
| **Ajustar** (benefício de horário ou retorno) | Sim | `AjusteDoBeneficio` tem os sete campos, e o contrato os espelha |
| **Ajustar** (cartela) | Sim | `AjusteDaCartela` traz a meta e o selo inicial |
| **Aprovar** sem ajustar | Não — `cartao_sem_parametros` | Publicar exigiria inventar dia, valor e teto no clique |
| Frente `salao` | Não — `frente_sem_parametros_no_produto` | Peça e tiragem não existem no produto |
| **Recusar** ou desfazer | Não — `decisao_que_nao_publica` | Só ação viva vai para a plataforma |

Não publicar **não é falha**: é a lista do que falta para uma integração de verdade, escrita em
`lib/comer-fora/traducao.ts` e coberta por teste. Se um dia o cartão passar a carregar o benefício
proposto, é esse arquivo que muda primeiro.

**A decisão do dono nunca depende do fio** `[CÓDIGO]`. `publicarNoComerFora` roda **depois** da
escrita, não lança, e o que devolve não entra na resposta da tela: publicação que falha, que é
recusada ou que nem acontece deixa a aprovação exatamente como estava. Sem `SEGREDO_COMER_FORA` o
fio não lê nem o banco. Isso está medido em `tests/comer-fora/fio.test.ts`, inclusive com um
armazém que lança.

A publicação acontece contra o mesmo armazém que as rotas servem, então a ação publicada pelo botão
aparece em `GET /api/comer-fora/acoes/<id>`. Numa integração de verdade, é nesse ponto que entraria
o cliente HTTP para o endereço da plataforma: muda o transporte, não o contrato `[HIPÓTESE]`.
