# Auditoria do backend do Casa Cheia, antes da primeira linha

Escrito em 05/12/2026, em modo de análise. **Nenhum arquivo de código foi criado ou alterado, nenhuma migration rodou, nenhum deploy foi feito.** Este documento não altera nenhum outro documento do projeto.

> ## ⚠️ Aviso de validade, escrito em 05/12/2026, à noite
>
> **A spec foi reestruturada depois desta auditoria** (commit `06e51b4`), e o produto deixou de
> ter o sorteio de turnos como motor: agora é **a semana do Comer Fora**, com três ações por
> segunda-feira e medida por grupo de controle de cliente. Com isso, **a numeração de seções
> citada nas §1 a §10 deste documento é a da spec antiga** e não resolve mais no arquivo atual.
>
> O que fazer com cada parte:
>
> | Seção daqui | Vale ainda? |
> |---|---|
> | §1 (modelo de dados), §2 (regras), §5 (arquitetura), §6 (migrations), §7 (testes), §8 (riscos) | **Vale o diagnóstico**, com a numeração traduzida pela tabela da §12.1 |
> | §3 (indicadores) | Vale para os indicadores do módulo opcional; **faltam os cinco indicadores novos**, que estão na §12.3 |
> | §4 (contratos da API) | **Superada.** As rotas da §9 da spec nova são páginas do App Router, não as sete rotas propostas aqui. Ver §12.4 |
> | §9 (contratos com o Lovable) | **Superada em parte.** O front não vem mais do Lovable: ele é construído neste repositório, por outra sessão. Ver §12.5 |
> | §10 (o que corre em paralelo) | **Executada.** O que ela previu está construído; o placar está na §12.2 |
>
> **A §12, no fim do arquivo, é a parte atual.** Ela traz o mapa de seções, o que foi construído
> com número e commit, as lacunas que fecharam com dado medido e as que continuam abertas,
> declaradas uma a uma. Quando este documento e a §12 discordarem, **a §12 vence**.

## Como ler

**A fonte de verdade é a `docs/engenharia/spec-implementacao-casa-cheia.md`.** O escopo (`docs/historico/proposta-anterior/escopo-mvp-casa-cheia.md`) fecha o produto; a spec manda na construção e já resolveu os quatro choques entre os dois (§9 da spec antiga, §1.1 e §1.3 da atual). A `docs/historico/proposta-anterior/stack-recomendada.md` vale para custo, proteção da chave e setup — **a §4.1 dela, com a árvore de pastas, está superada** e é citada aqui só para avisar disso.

**As etiquetas são as do projeto**, e este documento acrescenta nenhuma:

- Afirmação sobre o que um documento decide vem com a seção: "§2.2 da spec".
- **[INFERÊNCIA]** é conclusão desta auditoria, não decisão de ninguém.
- **[LACUNA]** é pergunta que nenhum documento responde. Toda lacuna aqui vem com o custo de fechá-la e com o bloco que ela trava.

**O que esta auditoria não faz.** Não decide nada no lugar da Ana, não inventa requisito que nenhum documento pede e não reescreve decisão tomada. Onde dois documentos discordam, os dois lados aparecem e a escolha fica aberta.

**Resumo em cinco linhas.** O modelo de dados da §2.2 da spec está pronto para virar `lib/db/schema.ts` **quase como está** — faltam uma coluna e três campos de perfil, todos baratos agora e caros depois do bloco 4. Os indicadores estão definidos com fórmula e caso escrito à mão, menos dois que a validação 3B.3 recomenda e o motor não tem. **Os contratos da API não existem em nenhum documento** e são a maior lacuna: a §4 abaixo propõe sete rotas, e todas são proposta. Catorze conflitos e lacunas estão listados na §8, em ordem de custo. E há trabalho de backend para dois dias inteiros que **não depende em nada** do que o Lovable estiver fazendo (§10).

---

## 1. Modelo de dados

### 1.1 O que já está decidido, e não se discute aqui

> **Superado em parte pela spec nova:** são **doze tabelas**, não seis. As seis novas da §3.2 da
> spec atual (`beneficio`, `selos_distribuicao`, `checkin_turno`, `acao`, `resultado_controle`,
> `permissao`) entraram no commit `a1c8a6b`, e `sorteio_turno` passou a servir só o módulo
> opcional do Apêndice A. O resto desta seção continua valendo. Ver §12.2.

Cinco tabelas de domínio mais uma operacional, pela §2 da spec antiga, com a decisão da §9.2 de 05/12: `restaurante`, `contagem_diaria`, `sorteio_turno`, `leitura`, `recomendacao`, mais `uso_api`. O §9 do escopo, com dez tabelas, **é texto superado e ninguém o confere contra o schema** (§9.2 da spec, parágrafo "O que isso obriga"). A perda do campo `baixado` de `material` foi aceita de propósito.

O schema em Drizzle está escrito na íntegra na §2.2 da spec, com colunas, enums, índices e `check`. **Esta auditoria não o repete** — repetir schema em dois documentos é criar duas fontes de verdade, e a §9.2 acabou de resolver exatamente esse problema. O que vem abaixo é o que falta, o que é frágil e o que precisa de atenção na hora de escrever o arquivo.

### 1.2 Relacionamentos, chaves e cardinalidade

| De | Para | Cardinalidade | Chave | Ao apagar |
|---|---|---|---|---|
| `contagem_diaria` | `restaurante` | N:1 | `restaurante_id` | `cascade` |
| `sorteio_turno` | `restaurante` | N:1 | `restaurante_id` | `cascade` |
| `leitura` | `restaurante` | N:1 | `restaurante_id` | `cascade` |
| `recomendacao` | `leitura` | N:1 (1 ou 2 por leitura) | `leitura_id` | `cascade` |
| `uso_api` | — | isolada | `(ip_hash, dia)` único | — |

**Duas chaves naturais fazem o trabalho pesado, e são elas que impedem dado sujo:**

- `un_contagem_grao` em `(restaurante_id, data, escopo, turno_id)`. É o que impede a mesma contagem entrar duas vezes por colagem repetida. **Atenção:** `turno_id` é nulo quando `escopo = 'dia'`, e no Postgres **dois nulos não são iguais**, então o índice único não barra duas linhas de dia para a mesma data. Em Postgres 15+ existe `nulls not distinct`; sem ele, a saída é um índice único parcial para `escopo = 'dia'` ou um valor sentinela em vez de nulo. [INFERÊNCIA] **Custo de corrigir: 10 minutos agora, uma migration depois.** O teste "grão único de contagem" da §2.3 da spec passa mesmo com o furo, porque ele testa com turno preenchido — vale acrescentar o caso do dia.
- `un_sorteio_slot` em `(restaurante_id, campanha, turno_id, par, semana_iso)`. É o que impede sortear o mesmo slot duas vezes.

### 1.3 O que falta no schema, em ordem de custo

| # | Falta | Quem exige | Custo agora | Custo depois do bloco 4 |
|---|---|---|---|---|
| F1 | Coluna `modelo` em `recomendacao` | §5 da spec: "o teste confere que rodar o script com `--modelo ...` grava `modelo = ...` na recomendação". A coluna não existe na §2.2 | Uma linha | Migration |
| F2 | Origem dos quatro custos da margem | §3.9 da spec pede `custoDoisPorUm`, `recompensasNaSemana`, `custoPorRecompensa`, `visitasDaCartelaNaSemana`. Nenhum documento diz de onde vêm | 3 colunas ou um `jsonb`, mais a fórmula escrita | Migration **e** retrabalho no motor |
| F3 | Prato da recompensa, meta da cartela, selo inicial | A regra de elegibilidade da §4.2 da spec lê as três para decidir A2 e A3 | 3 campos dentro do `jsonb` de `restaurante`, custo zero de migration | Migration, se virarem coluna |
| F4 | Onde mora o teto **global** diário | §6.1 da spec exige o teto com teste. `uso_api` só conta por IP | Uma linha de seed com `ip_hash` reservado, sem tabela nova | — |
| F5 | Texto livre do dono | §7 da spec, barreiras 2, 3 e o E6, falam nos "dois únicos lugares em que texto livre do dono entra no sistema". Nenhuma coluna guarda texto do dono | Depende da decisão (§8, C7) | — |

**Sobre F2 e F3, o aviso que importa:** a saída barata é **campo dentro do `jsonb` que já existe** (`pratos`, ou um `beneficio` novo em `restaurante`), não tabela nova. O pacote de simplificação cortou de dez tabelas para cinco (§9.2); recriar `campanha` ou `cartela` agora desfaz essa decisão para resolver três campos. [INFERÊNCIA]

### 1.4 Restrições, e quais delas o banco não garante

As oito invariantes de banco da §2.3 da spec cobrem o essencial. Três restrições **ficam de fora do banco** e precisam viver em Zod, com teste próprio:

| Restrição | Por que o banco não pega | Onde ela precisa morar |
|---|---|---|
| `dias_beneficio` só com valores 0 a 6, sem repetição | É `jsonb`; o Postgres não valida conteúdo | `validarPerfil`, com teste |
| `turnos[].diaSemana` coerente com `dias_beneficio` | idem | `validarPerfil`; é o que a §3.3 exige para `ErroSorteio` |
| `recomendacao.ordem` ∈ {1, 2} | Não há `check` na §2.2 | Um `check` de uma linha, ou Zod |

**Uma armadilha de implementação, não de desenho.** As colunas `numeric` do Drizzle devolvem **string**, não número, salvo configuração explícita. `pessoas_por_comanda`, `ticket_medio`, `cmv_padrao`, `taxa_cumprimento` e `fator_aplicado` são todas `numeric`, e o motor recusa número sem unidade — mas não recusa string que parece número, ele quebra depois. **Converter na borda do repositório, uma vez, e ter um teste que prove que o que chega ao motor é `number`.** [INFERÊNCIA] O mesmo vale, em menor grau, para `date`, que chega como string `YYYY-MM-DD`: isso está certo e é o que o motor espera.

**A forma do segundo parâmetro de `pgTable`** (retorno em objeto, como na §2.2) mudou entre versões do `drizzle-orm`, e a instalada é `^0.45.4`. Conferir contra `node_modules/drizzle-orm` antes de escrever as seis tabelas, não depois. [LACUNA] Custo de conferir: dois minutos. Custo de não conferir: o bloco 4 começa vermelho por motivo de sintaxe.

---

## 2. Regras de negócio

### 2.1 Restaurante, turnos e benefício

| Peça | Como é representada | Onde a regra está |
|---|---|---|
| Restaurante | Linha em `restaurante`; tudo sintético, com `sintetico = true` e `seed_gerador` | §2.2 da spec |
| Turnos | `jsonb turnos: TurnoCfg[]`, com `diaSemana`, `inicio`, `fim` e `ocupacao` ∈ {cheio, metade, vazio} | §2.2 |
| Dias em que o benefício vale | `jsonb dias_beneficio: number[]` | §2 do escopo; §3.7 da spec |
| Unidade de contagem | `unidade_contagem` no restaurante é **só o padrão da grade**; a unidade que vale é a **da linha** | §2.1 da spec, regra 1 |
| Fator pessoas por comanda | `pessoas_por_comanda` + `origem_fator`; padrão 2,0 marcado como estimativa editável | §2.1, decisão da spec |

**A regra que mais erra se for implementada de cabeça:** a unidade canônica do motor é `pessoa`, a conversão acontece **uma vez, na borda**, e nenhuma função do motor aceita número sem unidade (§2.1, regra 3). Check-in nasce sempre em pessoa, e há `check` no banco para isso.

**O benefício não liga e desliga.** As duas mecânicas ficam sempre ligadas e a contratação é conjunta (§2 do escopo, [FATO-IFOOD]). O que o produto varia é **a divulgação** (A4), nunca o benefício. Nenhuma regra, em nenhum lugar, pode propor pausar.

### 2.2 Fechamento de caixa

**Não existe mais como conceito.** A foto foi cortada em 05/12 (§13 do escopo) e com ela o único caminho de imagem. O que sobrou é `contagem_diaria` com `total_clientes` e `ticket_medio_dia`, digitados ou colados pelo dono, com `origem ∈ {grade, arquivo, sintetico}` — **sem `foto`, e o enum não tem esse valor de propósito** (comentário na §2.2).

Três regras saem disso, e as três são testáveis:

1. **Nada grava sem o clique do dono** (§7, barreira 4; §1.5, porta 1).
2. **Dia em branco é estado normal.** O motor trabalha com o que tem; `dias_usados` conta só dias com dado (§3.10, invariante 7).
3. **Linha ruim na colagem é ignorada com aviso na prévia**, nunca em silêncio e nunca travando as outras (§9.1 da spec; §7 do prompt do front).

### 2.3 Custos

| Custo | De onde vem | Situação |
|---|---|---|
| CMV por prato | `pratos[].cmv`, com `origemCmv ∈ {digitado, padrao_categoria}` | Definido |
| CMV padrão | `cmv_padrao`, com `check` de 0 < x < 1 | Definido |
| Ticket médio | `ticket_medio` **com a sua própria unidade**, `ticket_unidade` | Definido; `check` amarra os dois |
| Custo do 2 por 1 na semana | — | **Sem origem** (F2) |
| Recompensas na semana e custo por recompensa | — | **Sem origem** (F2) |
| Visitas da cartela na semana | Candidata natural: `retornos_cartela` somado na janela. **Nenhum documento escreve essa igualdade** | [LACUNA] |
| Custo de impressão | Número nomeado `custo_impressao`, `R$ 12,00` no mock | Aparece no cartão A4; origem não documentada |

### 2.4 Clientes novos e recorrentes

Três grupos, sempre **contagem agregada, nunca pessoa** (§5 do escopo; §7 barreira 5 da spec):

| Grupo | Coluna | Quando existe |
|---|---|---|
| Primeira visita | `primeiras_visitas` | Só com `escopo = 'turno'`, por `check` |
| Retorno pela cartela | `retornos_cartela` | idem |
| Já pedia delivery | `ja_pediam_delivery` | idem |
| Parcela por QR | `checkins_qr` | idem; é o antecedente da §12 do escopo |

**Primeiras visitas é a variável de resultado do sorteio** (§3.4), e é por isso que ela vive no grão de turno. Duas consequências que precisam estar claras antes de escrever o seed:

- **Contagem de dia e contagem de turno são linhas diferentes da mesma tabela**, separadas por `escopo`. Somar as duas é contar o mesmo cliente duas vezes.
- **O denominador da "parcela de check-ins por QR"** — regra de elegibilidade da A4, §4.2 — não está escrito. Se é `checkins_qr ÷ (primeiras_visitas + retornos_cartela + ja_pediam_delivery)` ou outra coisa, nenhum documento diz. [LACUNA]

---

## 3. Indicadores

> **Incompleta diante da spec nova.** Os indicadores desta seção continuam certos, mas são os do
> módulo que virou opcional. Os **cinco indicadores do produto atual** — conta do benefício,
> cartela, mapa de horários, grupo de controle e valor final — estão implementados e medidos na
> §12.3.

Cada linha traz fórmula, entrada, limite e **o que é observado, estimado ou não disponível**. Observado = sai de linha gravada. Estimado = depende de parâmetro que o dono informa ou que vem de padrão. Não disponível = não existe no MVP.

| Indicador | Fórmula | Entradas | Natureza do dado | Limite |
|---|---|---|---|---|
| **Primeiras visitas a mais pela divulgação** | média dos `d`, com `d = ligado − desligado` por par (§3.4) | `sorteio_turno` + `contagem_diaria` escopo turno | **Observado** | Só A4; precisa de ≥ 3 pares, senão intervalo infinito e `p = 1` (§3.4, inv. 6) |
| **Intervalo e `p`** | permutação pareada, 2.000 repetições, bisseção nos dois lados (§3.4) | vetor `d`, seed, confiança | Observado | Não supõe normalidade; **é o cálculo mais caro do motor** |
| **Clientes a mais** | `(alvoDepois − alvoAntes) − (compDepois − compAntes)` (§3.6) | painel diário normalizado em pessoa | **Observado**, com **estimativa** embutida: o fator de conversão | Não corrige tendência; a tendência comum é hipótese, não cálculo (inv. 4) |
| **Variação no pico vizinho** | mesma conta, com o painel restrito ao turno de pico | idem | Observado | Negativo = o pico caiu. **Não entra na canibalização**, sob pena de descontar o mesmo cliente duas vezes (inv. 6) |
| **Canibalização** | `max(0, checkinsComBeneficio − clientesAMais)`; taxa = canibalizados ÷ check-ins | check-ins com benefício, clientes a mais | Observado | Nunca negativa; piso em zero |
| **Margem incremental** | `clientesAMais × ticketPorPessoa × (1 − cmv) − custoDoisPorUm − custoTotalRecompensas` | ticket, CMV e **os quatro custos de F2** | **Estimada**, e a estimativa domina: o fator errado erra a margem na mesma proporção | Não tem piso em zero: margem negativa aparece (§3.9, inv. 5) |
| **Rateio da recompensa** | custo total ÷ visitas da cartela | recompensas, custo unitário, visitas | Estimada | A visita da cartela é a preço normal; só a da recompensa custa |
| **Efeito mínimo detectável (DiD)** | `k × σ × √(1/n₁+1/n₂+1/n₃+1/n₄)`, `k = 2,8` | desvio diário e o desenho | Observado + **parâmetro declarado** (`k`) | 2,8 ≈ 80% de poder a 5% bilateral; é constante exportada, nunca número solto |
| **Efeito mínimo detectável (pareado)** | `k × desvioAmostral(d) ÷ √paresPlanejados` | vetor `d`, pares planejados | Observado | Conta diferente da anterior; caso próprio escrito à mão (2,95) |
| **Nível de evidência** | escada de quatro linhas, a primeira que casar vence (§3.7) | quatro bandeiras de contexto | Derivado de observado | Benefício nos sete dias **nunca** chega a média |
| **Prontidão** | a mesma escada, prospectiva, sobre o perfil (§3.11) | perfil parcial | **Estimada**, e se declara estimada: o campo é `nivelAlcancavel` | **Não existe nota, pontuação, percentual nem barra de progresso** — o tipo falha no teste se aparecer |
| **Taxa de cumprimento** | slots ligados cumpridos ÷ slots ligados com resposta | `sorteio_turno.cumprido` | Observado | `sem_resposta` fica **fora** do denominador e aparece como número próprio |
| **Check-ins por QR por turno** | `checkins_qr` por turno | `contagem_diaria` | Observado | É o antecedente da métrica do produto (§12 do escopo) |
| **Retenção no 5º mês** | — | — | **Não disponível** | Precisa de cinco meses de história. Vai à tela como lacuna declarada, sem número, sem exemplo (§9.3 da spec) |

### 3.1 Dois indicadores que a validação 3B.3 recomenda e o motor não tem

Isto é divergência entre documentos, não erro de ninguém, e vale decidir com os olhos abertos:

| Recomendado | Onde | O que o motor tem no lugar | Por que não é a mesma coisa |
|---|---|---|---|
| **Receita por assento no turno**, comparada ao mesmo turno sem benefício e ao pico vizinho (item 4 da §3 da validação) | `docs/pesquisa/validacao-3B3-indicadores.md` | `variacao_pico_vizinho`, em clientes | Receita por assento precisa de `lugares`, que é **opcional** por decisão (§10 do escopo). Com ele vazio, o indicador não existe para aquele restaurante |
| **Retorno a preço cheio dos clientes novos**, numa janela (item 2) | idem | `retornos_cartela`, contagem diária sem janela | A janela de 30, 60 ou 90 dias é [LACUNA] declarada na própria validação (L3). Sem janela fixada, "retorno" não é indicador, é contagem |

**O que a validação confirma e o produto já respeita:** visita nova e retorno são os dois fatores ligados a promoção lucrativa e **ticket não é** (E1, E2) — e o ticket, no Casa Cheia, entra dentro da margem, não como cartão próprio. Essa parte está certa e vale defender assim.

---

## 4. Contratos da API

> **Superada.** A spec nova resolve a lacuna que esta seção apontava, e resolve de outro jeito: a
> §9 dela define **páginas do App Router** com Server Actions, não as sete rotas REST propostas
> abaixo. Leia esta seção como o diagnóstico da lacuna, não como o contrato. Ver §12.4.

**Aviso que vale para a seção inteira: nenhum documento do projeto define endpoint, método ou payload.** Os dois únicos caminhos citados em algum lugar são `app/api/recomendar/route.ts` (§4.1 da stack, numa árvore superada) e `app/api/mcp/route.ts` (§8.1 da spec). **Tudo abaixo é proposta desta auditoria** [INFERÊNCIA], derivada do fluxo da §7 do escopo e das barreiras da §7 da spec. Nada aqui foi decidido.

### 4.1 Princípios, que valem antes das rotas

1. **O navegador só fala com `/api/*`.** A chave vive em variável de ambiente do servidor, nunca com prefixo `NEXT_PUBLIC_` (§5.2 da stack).
2. **Erro de limite nunca é erro de tela.** Teto diário, limite por IP, 400 da Anthropic, 429 e falha de rede dão todos a mesma saída: **200 com `fonteTexto: 'reserva'`** e o aviso de modo demonstração (§6.1 da spec; §4.5, inv. 2). Quem abre o link vê o fluxo inteiro, sempre.
3. **Erro de validação é 422**, com o campo e a mensagem; é o único caso em que a tela mostra erro, e é erro do formulário, não do produto. [INFERÊNCIA]
4. **Todo schema de entrada é `.strict()`**, e os de dado numérico **não têm campo de texto livre** (§7, barreira 2). Essa é a barreira, não o filtro.
5. **Nenhuma rota devolve número fora de `NumeroNomeado`.** O front não formata e não calcula (§5 do prompt do front).

### 4.2 As sete rotas propostas

| # | Rota | Método | Entrada | Saída | Validação |
|---|---|---|---|---|---|
| R1 | `/api/restaurantes` | GET | — | `RestauranteDemo[]`: os três da frente mais os sete | — |
| R2 | `/api/perfil` | POST / PUT | perfil completo | `{ id, prontidao }` | `validarPerfil`: as quatro combinações de unidade, fator > 0 e ≤ 20, dias 0–6 |
| R3 | `/api/prontidao` | POST | perfil **parcial** | `Prontidao` | Nenhuma: perfil incompleto é entrada válida |
| R4 | `/api/contagens` | POST | `{ restauranteId, linhas: LinhaContagem[] }` | `{ gravadas, ignoradas: MotivoLinha[] }` | Schema numérico estrito; linha ruim **não derruba o lote** |
| R5 | `/api/leitura/[restauranteId]` | GET | recorte opcional | `SaidaLeitura` | — |
| R6 | `/api/recomendar` | POST | `{ restauranteId, leituraId }` | `{ cartoes: CartaoAcao[], fonteTexto, tentativasTrava, versaoPrompt }` | Teto por IP e teto global **antes** de chamar o modelo |
| R7 | `/api/sorteio` | POST / PATCH | POST: `{ restauranteId, campanha, pares }`. PATCH: `{ slotId, cumprido }` | `CalendarioSorteio` / `{ ok }` | POST é idempotente por `un_sorteio_slot` |

**R3 existe por causa da tira de prontidão** (§3.11 e §6.3 da spec), que muda a cada campo preenchido. Duas formas possíveis, e a escolha não está feita: rota de rede a cada tecla, ou **o motor rodando no cliente**, já que `calcularProntidao` é função pura sem I/O. A segunda é mais barata e mais rápida, e não fere nenhuma barreira — perfil parcial não é dado pessoal. [INFERÊNCIA] **Custo da escolha errada: uma rota a mais e latência numa tela que precisa ser instantânea.**

**R6 é a única rota que gasta crédito.** Tudo que a protege está no bloco 9 e não entra na ordem de corte.

### 4.3 Forma da linha de contagem

O schema da barreira 2 da §7 da spec, escrito como ele precisa ficar:

```ts
z.object({
  data: z.string().date(),
  escopo: z.enum(['dia', 'turno']),
  turnoId: z.string().optional(),
  unidade: z.enum(['comanda', 'pessoa']),
  totalClientes: z.number().int().nonnegative().optional(),
  primeirasVisitas: z.number().int().nonnegative().optional(),
  // ... sem nenhum campo de texto
}).strict()
```

O `.strict()` é o que faz o teste da barreira 2 passar: seis objetos com campo a mais, entre eles `nome` e `cpf`, e erro em todos.

### 4.4 Tratamento de erro, por classe

| Classe | HTTP | Corpo | Tela |
|---|---|---|---|
| Validação de formulário | 422 | `{ campo, mensagem }` | Mostra o erro no campo |
| Linha ruim na colagem | 200 | `{ gravadas, ignoradas }` | Prévia marca a linha; o resto grava |
| Teto por IP ou teto global | **200** | `{ fonteTexto: 'reserva', aviso: 'modo demonstração' }` | Fluxo normal, com o aviso |
| Erro da API do modelo (400, 429, rede) | **200** | idem | Fluxo normal, sem erro visível |
| Restaurante inexistente | 404 | `{ mensagem }` | Volta ao seletor |
| Falha de banco | 500 | `{ mensagem }` | É o único 500 aceitável, e ele precisa aparecer no eval de congelamento |

---

## 5. Arquitetura

### 5.1 O desenho, em cinco caixas

```
navegador (telas do Next, componentes vindos do Lovable)
    │  só fala com /api/*
    ▼
rotas em app/api/*          ── sem lógica: validam, chamam, devolvem
    │                │
    ▼                ▼
lib/motor/        lib/agente/          lib/ferramentas/  ← uma definição,
puro, sem I/O,    catálogo, elegibi-      três ferramentas   duas publicações
sem relógio,      lidade, prompt,         de leitura        (SDK e rota MCP)
sem Math.random   trava, reserva
    │                │
    └────────┬───────┘
             ▼
        lib/db/ (Drizzle)  ──►  Neon (produção)  /  PGlite (teste)
```

**O que mantém esse desenho honesto, e já está escrito:**

- **O motor não tem I/O, não lê o relógio e não usa `Math.random`.** Toda aleatoriedade entra por seed, por parâmetro (§3). É isso que torna o eval reprodutível.
- **O identificador do modelo só existe em `MODELO_AGENTE`.** Já há teste varrendo `app`, `lib`, `scripts`, `evals` e `tests` atrás de literal (`tests/ambiente/sem-modelo-literal.test.ts`, no repositório hoje). Trocar de modelo é trocar variável, sem recompilar.
- **Nenhum teste do `npm test` toca rede ou chave.** Duas camadas já instaladas: `vitest.config.mts` esvazia `ANTHROPIC_API_KEY`, e `tests/setup/sem-rede.ts` substitui o `fetch`.
- **O cliente do LLM entra por parâmetro.** É o que permite injetar o falso (§4.5).

### 5.2 Integração com o que o Lovable entrega

**Hoje não há integração nenhuma, e o plano não supõe que haja.** O front está sendo gerado como projeto React separado, com a regra de **zero chamada de rede** e todo dado por `props`, tipos em `src/contratos/` e mocks em `src/mocks/` (§1 e §16 do prompt). O acoplamento previsto é "importar tipo e trocar o mock pela chamada".

Três coisas precisam acontecer, nesta ordem, e nenhuma delas é trabalho de hoje:

1. **Conferir contrato contra contrato** (§9 abaixo), antes de copiar qualquer componente.
2. **Transplantar componentes para `app/`**, adaptando o que for de roteamento. Componentes que não fazem rede e não conhecem origem de dado transplantam bem; o risco está nas páginas.
3. **Trocar mock por `fetch` de rota, uma linha por tela** — ou por dado carregado no servidor, que no App Router é mais barato e dispensa metade das rotas da §4.2. [INFERÊNCIA]

### 5.3 Banco: Neon e PGlite

`@neondatabase/serverless` por HTTP em produção; PGlite no teste, pelo `drizzle-orm/pglite`. **A combinação PGlite + Drizzle está marcada como não confirmada na versão instalada** (§4.3 da stack) e é a primeira coisa a provar no bloco do banco. Se falhar em 20 minutos, a saída documentada é uma branch de teste da Neon — e aí **o `npm test` passa a tocar a rede**, o que contraria a regra da §4.3 da stack e o `tests/setup/sem-rede.ts` que já está no repositório. [INFERÊNCIA] **Essa contradição precisa de resposta antes de acontecer**, e a mais barata é separar: `npm test` sem rede, `npm run test:banco` com rede, fora do laço do TDD.

---

## 6. Migrations e seed

### 6.1 Sequência

| Passo | Comando | O que precisa estar pronto antes |
|---|---|---|
| 1 | Escrever `lib/db/schema.ts` | Decidir F1 a F5 (§1.3). `drizzle.config.ts` já aponta para o arquivo |
| 2 | `npm run db:generate` | Passo 1 |
| 3 | Conferir o SQL gerado **à mão** | Os `check` e o índice único são a parte que mais erra |
| 4 | `npm run db:migrate` contra a Neon | `DATABASE_URL` no ambiente |
| 5 | Teste de banco com PGlite, aplicando **as mesmas migrations** | Passos 2 e 3. Nunca criar o schema de dois jeitos |
| 6 | `scripts/gerar-sinteticos.ts --seed 42` | Blocos de motor e sorteio verdes |
| 7 | `scripts/semear-banco.ts` | Passos 4 e 6 |
| 8 | `scripts/pre-calcular.ts --modelo <...>` | Camada do LLM pronta; **gasta crédito** |

**O passo 5 é o que separa um schema de um schema confiável.** Se o teste criar as tabelas por `push` e a produção por migration, os dois divergem em silêncio e ninguém descobre até o deploy.

### 6.2 O seed dos dez

> **Superado:** o seed são **três casas** (§5 da spec nova), não dez, e está em
> `scripts/gerar-casas.ts` + `scripts/seed.ts`, commit `fe0fd7c` e `a1c8a6b`. A exigência de
> determinismo que esta seção defende foi mantida inteira. Ver §12.2.

Dez restaurantes, doze semanas, seed fixa, efeito plantado — positivo, nulo ou só canibalização (§11 do escopo). Quatro regras, e três delas são critério de aceitação de bloco:

1. **Ao menos um dos dez fecha `inconclusivo`, preso pela semente**, não deixado ao acaso (bloco 3).
2. **O inconclusivo precisa ser um dos três da frente** do seletor (§6.3 da spec), senão a demonstração não o alcança.
3. **Os três da frente cobrem a escada inteira:** forte e positivo; média, positivo com canibalização alta; inconclusivo.
4. **Os nomes vêm do seed, nunca de componente.** Trocar um nome custa uma linha.

**O seed precisa ser idempotente** ou apagar antes de inserir: rodar duas vezes e dobrar as contagens é o erro mais fácil de cometer e o mais difícil de notar, porque o número continua parecendo plausível. [INFERÊNCIA] As chaves naturais da §1.2 ajudam, mas só depois do furo dos nulos estar fechado.

**Os mil restaurantes da avaliação não vão para o banco.** Eles vivem em memória, dentro do eval (§5 da spec). Semear mil restaurantes num Postgres de plano gratuito para rodar E1 seria pagar banco por uma conta que é pura.

---

## 7. Testes

O catálogo nomeado está em `docs/historico/proposta-anterior/testes-automatizados-casa-cheia.md` e o laço em `docs/historico/proposta-anterior/proposta-tdd-casa-cheia.md`. O que esta auditoria acrescenta são **as famílias de cenário por área**, para quem for escrever a lista de nomes antes do código do bloco.

| Área | Cenários que precisam existir | O que cada um prova |
|---|---|---|
| **Cálculo** | Os números escritos à mão: 8 no DiD, −10 no pico vizinho, 77 na margem, 13 e 24 nos dois desenhos do DiD, 2,95 no pareado, 38 e 76% na canibalização, R$ 2,50 e R$ 100 no rateio | Que o teste não recalcula do jeito que o código calcula |
| | Permutação com `d = [2,−1,3,0,1]`: enumerar as 32 trocas de sinal e comparar com as 2.000 repetições, diferença < 0,02 | Que a inferência está certa, não só determinística |
| | Simetria, escala, e o ponto dentro do intervalo | Propriedades, onde o caso escrito à mão não alcança |
| **Integridade** | As oito da §2.3, mais o grão de dia com `turno_id` nulo (§1.2) | Que o banco barra, não o código |
| | Seed rodado duas vezes | Idempotência (§6.2) |
| | Migration aplicada em PGlite = schema da produção | Que não há dois schemas |
| **Regra de negócio** | Cumprimento parcial não muda o vetor `d`; `sem_resposta` entra na taxa, não sai da amostra | Intenção de tratar |
| | Benefício nos sete dias nunca dá evidência média | A escada |
| | Perfil de nível fraca **grava** | Prontidão informa e não impede |
| | A1 como principal lança `ErroCatalogo` | A separação `confirmado` × `inferido` |
| | `elegerAlavancas` nunca vazia em 200 leituras | Que a tela nunca fica sem cartão |
| **Falha** | Chave inválida: fluxo inteiro com `fonteTexto: 'reserva'`, zero erro na tela | O eval de congelamento |
| | Teto por IP, teto global, 400, 429, rede caída | Todos caem no mesmo lugar |
| | Dois IPs diferentes, contadores independentes; o valor gravado não contém o IP | O limite e o hash |
| | Série com cinco dias em branco de trinta | `dias_usados = 25`, sem exceção |
| | Menos de 3 pares | Intervalo infinito e `p = 1`, sem lançar |

**Uma lacuna de teste que vale apontar.** Nenhum cenário documentado cobre **contagem em unidade trocada que passa pelo banco e chega ao motor** — o `check` cobre check-in em comanda, e `calcularMargem` cobre ticket em comanda, mas o caminho completo (linha gravada em comanda → normalização → margem) só é coberto por partes. [INFERÊNCIA] É o erro de três vezes da B11, e ele merece um teste de ponta a ponta próprio. Custo: 20 minutos.

---

## 8. Riscos, conflitos e decisões em aberto

Catorze itens, do mais caro de ignorar ao menos caro. **C** = conflito entre documentos; **L** = lacuna; **R** = risco de implementação.

> **Sete destes itens foram fechados em 05/12, depois desta auditoria.** C1, C2, C3, L1, R1, R2 e R3 estão resolvidos no `lib/db/schema.ts`; C7 foi decidido sem mexer no schema. A tabela abaixo fica como estava, porque ela é o diagnóstico; **o que valeu está na §11**. C4, C5 e C6 dependem do front e foram perguntados à sessão que o conduz.

| # | O quê | Lados, ou o que falta | Trava qual bloco | Custo de fechar agora |
|---|---|---|---|---|
| **C1** | Coluna `modelo` em `recomendacao` | §5 da spec exige gravar; §2.2 não tem a coluna | Banco | Uma linha |
| **C2** | Os quatro custos da margem sem origem | §3.9 pede quatro entradas; nenhum documento diz de onde vêm | Banco **e** motor | 1 h, com a fórmula escrita |
| **C3** | A elegibilidade lê o que o schema não guarda | §4.2 lê prato da recompensa (A2), meta da cartela e selo inicial (A3), limite de canibalização (A5) e o denominador do QR (A4) | Catálogo e elegibilidade | 1 h, se virar campo em `jsonb` |
| **C4** | `Prontidao` tem duas formas | §3.11 da spec: `bloqueios: Bloqueio[]`, `paresNecessarios: number \| null`, `emdPrevisto`. §17.2 do prompt do front: `bloqueio` singular e anulável, `paresNecessarios: NumeroNomeado`, `efeitoMinimoPrevisto` | Tela 1 e acoplamento | 15 min, **antes** de o Lovable entregar |
| **C5** | `canibalizados` muda de natureza | §3.9: contagem em pessoa, com `taxa` separada. Mock da §5 do prompt: `18%` com rótulo de parcela | Acoplamento | 15 min |
| **C6** | `pares_necessarios` com dois valores | `6` na §5 do prompt, `4` na §17.3 e na §3.11. São perfis diferentes, e o prompt já diz isso — mas o mesmo nome com dois valores em dois mocks é armadilha | Mock do front | Declarar o perfil ao lado de cada mock |
| **C7** | Texto livre do dono: existe ou não? | §7 barreiras 2, 3 e o E6 falam em "dois únicos lugares em que texto livre entra"; nenhuma coluna guarda texto do dono. Ou falta campo, ou as barreiras 3 e E5 perdem objeto | Privacidade e E5/E6 | 30 min para decidir; a decisão muda o que o E5 testa |
| **L1** | Onde mora o teto global diário | `uso_api` é por `(ip_hash, dia)` | Bloco 9 | Uma linha de seed, sem tabela |
| **R1** | `numeric` do Drizzle devolve string | Cinco colunas afetadas; o motor quebra depois, não na borda | Banco | 20 min, com teste |
| **R2** | Índice único não barra dois dias iguais | Nulos não são iguais no Postgres | Banco | 10 min agora, migration depois |
| **R3** | Forma do `pgTable` na versão instalada | `drizzle-orm ^0.45.4` | Banco | 2 min de conferência |
| **R4** | PGlite + Drizzle não confirmado | §4.3 da stack. A saída documentada (branch da Neon) **contraria** a regra de teste sem rede | Banco | Separar `npm test` de `npm run test:banco` |
| **C8** | A §4.1 da stack está superada | Cita `api/extrair-foto`, `lib/visao/`, pasta `test/` e "tabelas do §9 do escopo" | — | Nenhum: só não confira nada contra ela |
| **L2** | Dois indicadores da validação 3B.3 fora do motor | Receita por assento no turno; retorno a preço cheio com janela | — | Decidir deixar fora **declarando**, ou trazer |

### 8.1 Onde pode haver overengineering

Três candidatos, e **os três são decisões já tomadas que valem a pena**; ficam listados porque a pergunta vai ser feita:

| Peça | Por que parece demais | Por que fica |
|---|---|---|
| Permutação com bisseção, 2.000 repetições | Um teste t resolveria em três linhas | Não supõe normalidade, e com 5 pares a enumeração exata prova que está certo. É a peça que sustenta a palavra "forte" |
| `leitura` com números em coluna **e** em `jsonb` | Redundância | As colunas são para consultar e para `check`; o `jsonb` é o dicionário fechado que a trava exige. Sem ele, o prompt não tem contra o que validar |
| Servidor MCP | Demonstração de trinta segundos | É o segundo item da ordem de corte e desligável por variável. **Não construir é a opção barata, e ela já está escolhida** |

**O que seria overengineering de verdade, e precisa não acontecer:**

- **Criar tabela para resolver C2 e C3.** A §9.2 acabou de cortar de dez tabelas para cinco. Três campos faltando se resolvem com `jsonb`.
- **Camada de repositório, DTO separado do domínio, serviço entre rota e motor.** O motor já é puro; rota que valida e chama é a camada inteira de que este produto precisa.
- **Microserviço, fila, cache externo.** Nada no projeto pede, e o `mcp-handler` foi escolhido justamente por não precisar de Redis (§8.3 da spec).

---

## 9. Contratos que precisarão ser comparados com os que o Lovable gerar

> **Superada em parte.** O front não vem mais de fora: ele é escrito **neste repositório**, por
> uma sessão paralela, com as páginas da §9 da spec nova. A comparação de contratos que esta
> seção desenha deixa de ser conciliação de dois mundos e vira o que a §12.5 descreve: o back
> publica tipos e funções, o front importa.

Esta é a lista de conferência, campo a campo, para o dia do acoplamento. **A regra: o nome do back vence**, porque é ele que já está na spec e no banco — mas quando o front tiver razão, mudar o back é mais barato antes do bloco 4 do que depois.

| Contrato | Onde está no back | Onde está no front | Situação |
|---|---|---|---|
| `Unidade`, `NivelEvidencia`, `StatusLeitura`, `Alavanca`, `BaseAlavanca` | §3.1 e §4.1 da spec; enums do schema | §5 do prompt | **Batem, literalmente** |
| `NumeroNomeado` | §2.2 e §3.1 da spec | §5 do prompt | **Batem**, inclusive a lista de unidades |
| `Intervalo` | §3.1 | §5 | **Batem** |
| `SaidaLeitura` | §3.10 | §5 | **Batem**, os doze campos |
| `CartaoAcao` | §4.3 | §5 | **Batem**, os dez campos |
| `Prontidao` | §3.11 | §17.2 | **Divergem** (C4): array × singular, `number` × `NumeroNomeado`, `emdPrevisto` × `efeitoMinimoPrevisto` |
| `RestauranteDemo` | **Não existe no back** | §17.1 | A forma do seletor nasceu no front; o back precisa devolvê-la em R1 |
| `canibalizados` | Contagem em pessoa + `taxa` | Mock como `18%` | **Divergem** (C5) |
| `pares_necessarios` | 4, no caso da §3.11 | 6 na §5, 4 na §17.3 | Dois perfis (C6) |
| Nomes dos números | `NOMES_DE_NUMERO`, constante exportada (§3.10, inv. 4) | Tabela de 14 nomes na §5 do prompt | **Conferir um a um**: a constante do back é a régua, e o teste falha se o motor produzir nome fora dela |
| Ausência de chaves no básico | `clientes_a_mais`, `margem_incremental`, `canibalizados` **não existem** | Regra 4 da §5 do prompt | **Batem**, e é a regra mais fácil de quebrar no acoplamento |
| `LEIA-ME.md` do front | — | §16, item 6: "a lista do que você decidiu e eu não pedi" | **É o primeiro arquivo a ler** quando a entrega chegar |

---

## 10. O que dá para construir em paralelo ao Lovable

> **Executada.** As três frentes que esta seção disse que corriam sozinhas correram: motor,
> gerador de dados e banco estão construídos e verdes. O placar, com commit e número medido,
> está na §12.2.

A pergunta foi: existe outra frente que ande ao mesmo tempo? **Existe, e é quase todo o backend.** O front que está sendo gerado não faz chamada de rede, recebe tudo por `props` e vive de mocks (§1 do prompt) — ou seja, **ele não depende do back para ficar pronto, e o back não depende dele para ficar pronto.** O acoplamento é o único ponto de encontro, e ele é o último.

### 10.1 Três frentes que correm juntas, hoje

| Frente | O que entra | Depende de | Por que pode começar agora |
|---|---|---|---|
| **A. Motor** (blocos 1, 2 e 3) | Tipos, número nomeado, conversão de unidade, DiD, margem, canibalização, rateio, efeito mínimo, sorteio em pares, intenção de tratar, permutação, gerador sintético, E1/E1b/E1c | **Nada.** Função pura, sem I/O, sem banco, sem rede, sem tela | É a frente mais valiosa e a mais independente. Dezoito testes de número escrito à mão, e nenhum deles precisa de uma única tela |
| **B. Banco** (parte do bloco 4) | `lib/db/schema.ts`, migrations, teste com PGlite, seed dos dez | Decidir C1, C2, C3 e L1 (§8) | A §9.2 destravou o schema em 05/12. **É o item mais caro de adiar**: mexer em schema depois do bloco 4 vira migração |
| **C. Bordas** | `lib/privacidade/filtro.ts`, `lib/privacidade/supressao.ts`, `lib/uso/limite.ts` com hash | Nada | Três arquivos pequenos, puros, com teste. São parte do bloco 9, que **nunca entra na ordem de corte** |

**A ordem entre elas, se houver só uma pessoa:** A antes de B, porque o gerador sintético (A3) é quem produz o dado que o seed (B) grava, e porque o motor verde é o que sustenta a profundidade da construção. C cabe em qualquer buraco de espera.

### 10.2 O que vem depois, e ainda não encosta no front

- **Catálogo e elegibilidade** (bloco 5): destravado assim que C3 for decidido.
- **Camada do LLM e trava** (bloco 6): independente do front e independente do banco — o cliente falso entra por parâmetro, e nenhum teste toca a rede.
- **`avaliar.ts` e placar** (bloco 8): depende de A3 e do bloco 6.

### 10.3 O que **não** anda em paralelo

- Qualquer tela. É onde o Lovable está, e duas pessoas na mesma tela é retrabalho.
- O acoplamento, por definição.
- `scripts/pre-calcular.ts`, que precisa do LLM pronto **e** do banco semeado — é o encontro das frentes A, B e do bloco 6.

### 10.4 Uma frente de risco que não é código

Conferir os contratos da §9 **antes** de o Lovable terminar, não depois. C4, C5 e C6 custam quinze minutos cada hoje e viram retrabalho de componente depois. [INFERÊNCIA] É a coisa mais barata desta lista e a que mais estraga se for deixada para o fim.

---

## 11. Decisões fechadas em 05/12, e onde elas vivem

Esta seção foi escrita **depois** do resto do documento, quando a Ana pediu para
fechar as pendências em vez de apenas listá-las. O resultado é o
`lib/db/schema.ts`, que agora existe, e o SQL em `drizzle/0000_*.sql`, gerado
com `npm run db:generate`.

**Nenhuma migration foi aplicada e nada tocou o Neon.** `db:generate` só escreve
arquivo SQL em disco; quem aplica é `db:migrate`, e ele não foi rodado.

### 11.1 As sete que fecharam

| # | Como fechou | Onde ver |
|---|---|---|
| **C1** / F1 | Coluna `modelo text not null` em `recomendacao`. O valor chega em tempo de escrita, do argumento `--modelo` ou de `MODELO_AGENTE` — **nunca** como literal num `.ts`, para a invariante 7 e o `sem-modelo-literal.test.ts` continuarem valendo | `recomendacao.modelo` |
| **C2** / F2 | Coluna `recompensas_liberadas` em `contagem_diaria`, mais `ck_recompensa`, que a prende a `escopo='turno'`. As outras três entradas da §3.9 saem de dados que já existem, pelas igualdades da §11.2 | `contagem_diaria.recompensasLiberadas` |
| **C3** / F3 | Um `jsonb` `beneficio` em `restaurante`, com `pratoRecompensaId`, `metaCartela`, `seloInicial`, `limiteCanibalizacao` e `custoDoisPorUmPorVisita`. **Nenhuma tabela nova** — a §9.2 acabou de cortar dez para cinco | `BeneficioCfg`, `restaurante.beneficio` |
| **C7** / F5 | **Decidido que não existe coluna de texto livre do dono no MVP.** Os dois lugares em que texto do dono entra são o bloco colado, que passa por `interpretarColagem` e vira número (nunca é persistido como texto), e o `nome` do restaurante. Isso dá objeto ao E5 e ao E6 sem abrir uma coluna que as barreiras 2 e 7 teriam de defender | Nada no schema; é a ausência que é a decisão |
| **L1** / F4 | O teto global diário mora numa linha reservada de `uso_api`, com `ip_hash = IP_HASH_GLOBAL`. A sentinela tem `:` e maiúscula, que um HMAC hexadecimal nunca tem, então não pode colidir com hash de IP real | `IP_HASH_GLOBAL` |
| **R1** | `numeric(..., { mode: 'number' })` nas seis colunas afetadas. **Conferido no `node_modules`**: `drizzle-orm` 0.45.4 aceita `mode` em `numeric`. O SQL gerado não muda; o que muda é o tipo que chega ao motor | Todas as `numeric` do schema |
| **R2** | `unique('un_contagem_grao').on(...).nullsNotDistinct()` no lugar de `uniqueIndex`. Sem isso, dois nulos de `turno_id` não colidem e duas linhas de `escopo='dia'` entram para a mesma data. **Conferido**: `nullsNotDistinct()` existe em `pg-core/unique-constraint`, e só em constraint — `uniqueIndex` não o tem, por isso a troca. O SQL sai com `UNIQUE NULLS NOT DISTINCT` | `contagem_diaria` |
| **R3** | A forma com objeto (`(t) => ({...})`) da §2.2 da spec está **depreciada** na 0.45.4. O schema usa a forma com array (`(t) => [...]`), que é a sobrecarga principal. `npx tsc --noEmit` passa | Todas as seis tabelas |

### 11.2 As três igualdades que faltavam à §3.9

Escritas aqui porque nenhum documento as tinha, e sem elas a margem não fecha.
[INFERÊNCIA] Saíram da leitura cruzada da §3.9 da spec com a §7 do escopo.

- `recompensasNaSemana` = soma de `recompensas_liberadas` nas linhas de turno da janela.
- `visitasDaCartelaNaSemana` = soma de `retornos_cartela` na mesma janela.
- `custoPorRecompensa` = `preco` × `cmv` do prato apontado por `beneficio.pratoRecompensaId`. Com `pratoRecompensaId` nulo, o custo é `[LACUNA]`, não zero.
- `custoDoisPorUm` = primeiras visitas com benefício × `beneficio.custoDoisPorUmPorVisita`.

E o denominador da parcela por QR (§4.2, A4) é `primeiras_visitas + retornos_cartela + ja_pediam_delivery` — os três grupos da §7 do escopo, e não só as primeiras visitas.

### 11.3 O que continua aberto, e por quê

- **C4, C5 e C6 fecharam** na mesma noite, com a resposta da sessão do front. Estão na §11.4.
- **R4** (PGlite com Drizzle) só se confirma rodando, e isso é o bloco 1, não este documento.
- **L2** (os dois indicadores da validação 3B.3) continua uma escolha de produto, não de schema.
- **C8** permanece como está: a §4.1 da stack é texto superado, e nada deve ser conferido contra ela.

### 11.4 C4, C5 e C6, fechados com a sessão do front

Um achado que muda a leitura dos três: **não existe contrato de front
implementado neste repositório.** Não há `src/contratos/leitura.ts`; o front
vive no repositório do Lovable. Então não havia dois códigos divergindo —
havia a spec de um lado e o `prompt-lovable-front.md` do outro. Com isso, em
todos os três casos **a spec é que vale, e o que precisa de correção é o
prompt**.

**C4 — `Prontidao` fica com a lista da spec.** `bloqueios: Bloqueio[]`
(§3.11), não o `bloqueio` singular e anulável da §17.2 do prompt. A razão é
assimétrica e decide sozinha: um perfil pode estar bloqueado por mais de um
campo ao mesmo tempo — benefício nos sete dias **e** unidade incoerente com o
ticket — e a forma anulável obriga a tela a escolher um e esconder o resto. A
tira renderiza o primeiro item da lista e nada quebra; o contrário não é
verdade. Os dois mocks da §17.2 só exibem um bloqueio, então a lista não custa
nada ao desenho. **Nada muda no schema**: `Prontidao` é calculada, nunca
persistida.

Junto vem uma proibição que vale para o backend também: `Prontidao` **não
ganha** `score`, `pontuacao` nem `percentual`.

**C5 — são dois campos, e o backend já estava certo.** A §3.9 devolve
`{ canibalizados: number; taxa: number }`, e a Invariante 4 não deixa dúvida:
com 50 check-ins e 12 clientes a mais, `canibalizados = 38` (contagem, em
pessoa) e `taxa = 76%` (razão). Quem fundiu os dois foi a tabela da §5 do
`prompt-lovable-front.md`, que deu à chave `canibalizados` o `formatado` `18%`
e rótulo de parcela. **O motor emite os dois campos como a spec manda**, sem
renomear nada e sem terceiro formato.

Uma consequência disso que a §3.10, Invariante 3, impõe e o backend tem de
respeitar: no nível `basico`, as chaves `clientes_a_mais`, `margem_incremental`
e `canibalizados` **não existem** em `numeros`. Ausentes, não zero — é o que
impede a tela de afirmar incrementalidade sem dado.

**C6 — confirmado: são restaurantes diferentes, e isso já estava escrito.** A
§17.3 do prompt diz com todas as letras que o `6` da §5 e o `4` da §17.3 são
perfis diferentes e que não devem ser unificados. `paresNecessarios` fica
**calculado por restaurante**, sem valor fixo em lugar nenhum — é exatamente o
que a tira de prontidão existe para demonstrar.

**O que sobra, e não é desta sessão resolver sozinha.** Duas correções no
`prompt-lovable-front.md`: a §5, onde `canibalizados` está como `18%`, e a
§17.2, onde `Prontidao` tem `bloqueio` singular. A §17 fui eu quem escreveu,
então o erro do C4 é meu — mas o arquivo é da raiz e outra sessão já foi
acionada sobre ele. Duas sessões editando o mesmo arquivo é justamente o
estrago que se quer evitar, então fica combinado antes de ser feito.

---

## 12. Reconciliação com a spec reestruturada, escrita em 05/12/2026, à noite

Esta seção é posterior às §1–§11 e **vence sobre elas**. Ela existe porque a spec foi
reestruturada no commit `06e51b4` e o produto mudou de eixo: saiu o sorteio de turnos como motor,
entrou **a semana do Comer Fora** — três ações por segunda-feira, benefício que precisa se pagar e
medida por grupo de controle de cliente. Tudo que as seções acima dizem sobre *desenho* continua
valendo; o que elas dizem sobre *numeração de seção da spec* e sobre *o que ainda falta construir*
não vale mais.

### 12.1 Mapa de seções: o que esta auditoria cita → onde está hoje

| Citado acima como | Na spec atual | Observação |
|---|---|---|
| §2.2 (schema em Drizzle) | §3.2 | Cresceu de seis para doze tabelas |
| §2.3 (invariantes de banco) | §3.3 | Nove invariantes, todas com teste em PGlite |
| §3.x (indicadores) | §4.2 a §4.7 | Outro conjunto de indicadores; ver §12.3 |
| §4.2 (alavancas A1–A6) | §4.7 (frentes da semana) | Cinco frentes, três escolhidas por semana |
| §5 (script com `--modelo`) | §6 | Camada de IA, ainda não construída |
| §6.1 (teto diário) | §7 | Travas |
| §7 (barreiras de privacidade) | §8 | Sete barreiras, mesmo espírito |
| §9 (choques escopo × spec) | §1.1 e §1.3 | — |
| §9 (contratos de front) | §9 | Agora são páginas do App Router |
| §3.9 (margem) | Apêndice A | Módulo opcional, preservado |

### 12.2 O que foi construído, com commit e número medido

| Marco | O que entrou | Commit |
|---|---|---|
| N1 | `lib/motor/beneficio.ts`, `cartela.ts`, `horarios.ts` | `dcae3da` |
| N2 | `lib/motor/controle.ts`, `semana.ts` | `716036c` |
| N3 | `scripts/gerar-casas.ts` e o eval E1 dentro do `npm test` | `fe0fd7c` |
| N4 | Seis tabelas novas, migration, `scripts/seed.ts`, `revogarPermissao` | `a1c8a6b` |

**Números medidos, não estimados:** `npm test` = **217 testes verdes em 17 arquivos**;
`npx tsc --noEmit` limpo; `npm run lint` com um aviso **anterior** a este trabalho (`Medida` não
usado em `tests/motor/margem.test.ts`). O eval E1 roda mil casas com semente fixa e mede
**cobertura de 90,6%** (906 de 1000), dentro da faixa de 87% a 93% que a §10 da spec exige. A
Cantina do Bairro reproduz a distribuição de selos da §5 (61/38/22/15/12 = 148 ativos) e o mapa de
horários da §4.3.

**Doze tabelas**, e não seis: as seis originais mais `beneficio`, `selos_distribuicao`,
`checkin_turno`, `acao`, `resultado_controle` e `permissao`. **Nenhuma delas tem coluna de
cliente, nome, e-mail ou telefone** — a barreira que a §8 da spec manda guardar é estrutural, não
uma regra de código que alguém possa esquecer.

### 12.3 Os cinco indicadores do produto atual, que a §3 acima não tinha

| Indicador | Onde | Fórmula, em uma linha |
|---|---|---|
| Se o benefício se paga | `beneficio.ts` | `f ≥ c / g`, com `g = max(ticket, mínimo) × margem`, arredondado **para cima** em "N de cada 10" |
| Pior e melhor caso da semana | `beneficio.ts` | pior `= −T·c`; melhor `= T·(g−c)`; sem piso em zero |
| Leitura da cartela | `cartela.ts` | ativos, a um do prêmio, e a troca `novo = min(max(⌈selos×novoTotal÷antigoTotal⌉, novoTotal−faltavam), novoTotal−1)` |
| Mapa de horários | `horarios.ts` | vazio quando a média de check-ins < 0,5 × mediana das catorze faixas; menos de três semanas devolve "ainda não sei" |
| Grupo de controle | `controle.ts` | intervalo de 90% da diferença de duas proporções (`z = 1,6449`), mínimo de 30 elegíveis; veredito só quando o intervalo inteiro cai de um lado do equilíbrio |

**Lacunas da §3 e da §1.3 que fecharam com dado:** F2 (origem dos quatro custos da margem) e F3
(prato da recompensa, meta da cartela, selo inicial) deixaram de ser lacuna — a tabela `beneficio`
da §3.2 carrega tipo, valor, teto, mínimo de pedido e o rateio da cartela em coluna própria, com
`check` de banco. A armadilha do `numeric` que devolve string está resolvida na origem: todas as
colunas numéricas foram declaradas com `mode: 'number'`, e os testes em PGlite provam que o que
chega ao motor é `number`. A dúvida da §1.4 sobre a forma do segundo parâmetro de `pgTable` foi
conferida contra o `drizzle-orm` instalado: a forma de objeto está **depreciada** na `0.45.4`, e o
schema usa a forma de array.

### 12.4 Sobre a §4: por que as sete rotas não foram escritas

A spec nova resolve a lacuna de contratos de outro jeito. As telas da §9 são páginas do App Router
com Server Actions; não há camada REST entre tela e banco, então as sete rotas propostas na §4
seriam uma terceira fonte de verdade. **O diagnóstico da §4 continua certo e a proposta dela não
deve ser implementada.** O que vale dela: os princípios da §4.1 e o tratamento de erro por classe
da §4.4, que seguem aplicáveis às Server Actions.

### 12.5 Sobre a §9: o front mudou de lugar

O front não vem do Lovable: ele é escrito **neste repositório**, por uma sessão paralela, em outra
árvore de trabalho. A conciliação que a §9 desenha vira uma regra simples: o back publica tipos
(`lib/motor/tipos.ts`, com `TipoBeneficio`, `Periodo` e o dicionário `NOMES_DE_NUMERO`) e funções
puras; o front importa. **Toda função pública do motor devolve `Record<string, NumeroNomeado>`**, e
nenhuma chave existe sem nome em `NOMES_DE_NUMERO` — é esse dicionário, e não um contrato escrito à
parte, que impede a tela inventar número.

### 12.6 As três inferências registradas no código

Nenhuma delas tem documento que a decida; as três estão marcadas com `[INFERÊNCIA]` no arquivo em
que vivem, e as três são baratas de reverter:

1. **`semanasAcumuladas` padrão 1** em `controle.ts`. Nenhum documento diz quantas semanas o
   intervalo acumula quando o chamador não informa.
2. **Lista vazia de frentes é resultado legítimo** em `semana.ts` — "não mexer esta semana" é uma
   resposta, não um erro. A spec não diz o que fazer quando nenhuma frente é elegível.
3. **O perfil das três casas é declarado, não sorteado** em `gerar-casas.ts`. Os números da §5 são
   parâmetros do gerador; sortear até bater seria caro e não determinístico de verdade.

### 12.7 O que estava aberto, e o que fechou

As quatro lacunas que esta seção declarava em 05/12, à noite, **fecharam no mesmo dia**, com
teste. O que continua aberto está no fim.

| Era lacuna | Como fechou | Onde |
|---|---|---|
| O adaptador `drizzle-orm/pglite` sem exercício | 7 testes escrevem e leem o PGlite **pelo Drizzle**, com a migration real: id gerado pelo banco, `numeric` voltando como `number`, `jsonb` tipado, `check` e enum barrando a escrita | `tests/db/ponte-drizzle.test.ts` |
| **F4**, o teto global diário | `registrarChamada` confere os dois tetos (10 por IP, 150 no dia, §5.2 da stack) e só conta quando os dois passam; a linha global mora na sentinela `IP_HASH_GLOBAL`, que não colide com hash nenhum | `lib/privacidade/limite-uso.ts` |
| **F5**, o texto livre do dono | **Decidido: não ganha coluna.** Nada o persiste; ele passa pelo filtro de padrões da barreira 3 a caminho do prompt, e o que é recusado não chega ao modelo nem ao banco | `lib/privacidade/texto-livre.ts` |
| `drizzle/meta` fora do versionamento | O diário entrou no repositório, e seis testes o seguram: entrada sem SQL, SQL sem entrada, índice com buraco ou `.gitignore` voltando a ignorá-lo fecham a suíte | `tests/db/migrations.test.ts` |

**Três coisas ditas com todas as letras sobre esses fechamentos:**

1. **A ponte do Drizzle estava certa, só não estava provada.** O teste passou na primeira rodada.
   Era lacuna de cobertura, não defeito — e a diferença importa para quem lê o histórico.
2. **O filtro de texto livre pega padrão com forma** — CPF (com dígito verificador conferido),
   CNPJ, e-mail, telefone. **Nome de pessoa passa**, e nenhuma regex o separa de um nome de prato.
   A defesa contra nome é outra, e é estrutural: o prompt não pede nome, o esquema de saída não tem
   campo para nome, e o banco não tem coluna para ele.
3. **Chamada barrada não conta no teto.** Somar a tentativa recusada deixaria um robô empurrar o
   teto global para baixo e derrubar o link para todo mundo.

**O que continua aberto:**

- **N6 a N10 não existem.** Prompt do agente e trava de números, travas da §7, páginas e os evals
  E2 a E6 são trabalho não começado. N5, as fichas, está feito (`lib/agente/fichas.ts`).
- **O caminho de atualização do banco que já existir não foi exercitado.** O diário agora permite
  migration incremental, mas a primeira ainda não foi gerada: quem tiver um Neon com o schema
  anterior a 05/12 continua tendo de recriá-lo.
- **L2** (os dois indicadores da validação 3B.3) e **C8** (a §4.1 da stack como texto superado)
  continuam exatamente como a §11.3 os deixou.
