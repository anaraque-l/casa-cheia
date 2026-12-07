# Spec de implementação: Casa Cheia, a semana do Comer Fora

Versão reestruturada em 05/12/2026, depois do fechamento de escopo. Substitui a versão anterior deste arquivo, que tinha o sorteio de turnos como motor do produto. Aquela versão continua no histórico do git, no commit `df633c4`. Toda seção dela que segue valendo foi trazida para cá, e o resto está no Apêndice A, com o número antigo, para quem procurar por ele.

**Fontes desta spec, em ordem de autoridade:**

1. `decisao-final.md`, a decisão de produto.
2. `public/proposta-final.html`, as nove telas e o tom visual.
3. Esta spec, que diz como construir e como provar.

Quando esta spec discorda das duas primeiras, a spec está errada e se corrige.

**Congelamento:** 07/12/2026. Depois dele nada é tocado no link.

---

## 0. O produto em um parágrafo

Toda segunda-feira, o dono do restaurante recebe **três ações para a semana**. A IA rascunha, o motor calcula e confere os números, e o dono aprova, ajusta ou recusa. Cada ação sai pelo próprio Comer Fora: CRM, cupom ou o QR do kit oficial. Na semana seguinte, o produto mostra o que aconteceu, medido contra um grupo de controle. **O laço é um só: ler, propor, decidir, medir.** Toda tela existe para servir a esse laço. A que não serve está no Apêndice ou fora.

**As quatro condições do escopo, e onde cada uma é cumprida:**

| Condição | Onde a spec cumpre |
|---|---|
| Uso que se sustenta depois de 28 a 30 dias | O laço é semanal e a semana muda a cada segunda (§5). A cartela e os horários mudam com o uso (§4.2, §4.3) |
| Nunca desestimular o Comer Fora | Toda ação sai **pelo** Comer Fora. Trocar ou desligar um benefício é decisão do dono, com dado, e a tela sempre oferece o benefício que substitui (§4.6). A pergunta "vale a pena?" não é a motriz |
| A IA faz diagnóstico e insight, com humano no circuito, sem integrar sistema do cliente | O agente lê agregados do Comer Fora e fichas de evidência (§6). O dono decide tudo que custa dinheiro (§7) |
| Ir além do painel do Comer Fora | O painel conta o que aconteceu. O produto diz **o que fazer, quanto custa, quanto pode voltar e se voltou** (§4.4, §4.5) |

---

## 1. Recorte

### 1.1 Entra no MVP

| # | Peça | Tela da proposta |
|---|---|---|
| 1 | Entrada pelo Portal do Parceiro (simulada), permissão de escopo e as três casas de exemplo | 1 |
| 2 | Sua semana: três cartões de ação, com o agente, as fichas e a trava de números | 2 |
| 3 | Cartela: distribuição de selos, clientes perto do prêmio, proposta de troca com a regra de quem já tem selo | 3 |
| 4 | Horários: mapa de check-ins por dia e refeição, horários vazios | 4 |
| 5 | Editor de benefício: tipo, valor, mínimo, teto, dias, período, validade, e a conta de equilíbrio | 5 |
| 6 | Aprovar, ajustar ou recusar, com a decisão gravada | 2 e 5 |
| 7 | Resultados: valor final medido pelo grupo de controle, em reais | 7 |
| 8 | Travas implementadas no código, mais a tela que as explica | 8 |

### 1.2 Entra simplificado

| Peça | Como entra | Por quê |
|---|---|---|
| Kit | Prévia do display com o QR oficial, sem gerar PDF | O kit é do Comer Fora. O produto só sugere qual peça usar e quando |
| Decisão (tela 9) | Página estática, lida do `decisao-final.md` | É argumento para a banca, não função do produto |
| Sorteio de turnos | Módulo opcional, atrás de um link "medir o display" | Já está construído e testado (`lib/motor/pareado.ts`, `emd.ts`). Sai do caminho principal, não do repositório (Apêndice A) |

### 1.3 Não entra

- **Integração com caixa, PDV ou sistema do cliente.** É a condição 3 do escopo.
- **Pesquisa ao vivo na web pelo agente.** As fichas substituem (§6.2).
- **Busca vetorial.** As fichas são cerca de 15. A seleção por regra basta, e o pgvector fica para quando a base crescer (§6.2).
- **Envio real de mensagem, cupom ou CRM.** O produto mostra o que **sairia** pelo Comer Fora e grava a decisão. Quem envia é o Comer Fora.
- **Servidor MCP.** Cortado em 05/12. O desenho está no histórico (`df633c4`, §8).
- **Fotos, OCR, imagem de qualquer tipo.**
- **Cadastro com e-mail.** E-mail é dado pessoal, e o produto não guarda dado pessoal (§8).

### 1.4 O que o produto **não** afirma

- Não afirma que a dor foi validada com donos. Não foi. A tela de limites diz isso.
- Não afirma que um benefício "deu certo" sem o grupo de controle. Sem medida, a tela diz **"ainda não sei"**.
- Não usa número de pesquisa externa como resultado do restaurante. Evidência externa é **ponto de partida** e aparece marcada assim (§6.2).
- Os números do briefing do case são premissas fictícias e são usados como tal. Exemplo: 20% dos restaurantes divulgam no salão.

---

## 2. Benefícios oficiais do Comer Fora, como o produto os modela

Só o que foi observado no app e no portal do parceiro. O que não foi observado está marcado como **risco**, na §12.

| Benefício | Parâmetros que o editor aceita | Custo por resgate, `c` |
|---|---|---|
| Cupom de desconto | valor em R$, mínimo do pedido, dias da semana, período (almoço, jantar, o dia todo), validade, teto de resgates | valor do cupom |
| Cashback | percentual (o observado é 10%), opcional | `percentual × ticket` |
| Cartela de selos | total de selos (5 ou 6 observados), recompensa, regras, vencimento | custo da recompensa ÷ visitas da cartela (rateio, §4.1) |
| Item grátis: sobremesa, entrada ou bebida | custo do item para a casa | custo do item |
| Cortesia | custo para a casa | custo da cortesia |
| Leve 2, pague 1 | custo do segundo prato para a casa | custo do segundo prato |

**O 2 por 1 da primeira visita e a cartela andam juntos.** Isso é regra do Comer Fora. O produto nunca propõe desligar um sem o outro.

---

## 3. Modelo de dados

### 3.1 O que continua

Todo o schema atual de `lib/db/schema.ts` continua: `restaurante`, `contagem_diaria`, `leitura`, `recomendacao` e `uso_api`. A tabela `sorteio_turno` fica, mas só o módulo opcional a usa.

**A regra de unidade continua inteira.** Toda contagem declara se é `comanda` ou `pessoa`. O motor trabalha em pessoa. O ticket carrega a própria unidade. Está em `lib/motor/unidade.ts`, já testada.

### 3.2 Tabelas novas

Todas guardam **agregado**. Nenhuma tem coluna de cliente.

```ts
// lib/db/schema.ts (acréscimo)
export const tipoBeneficioEnum = pgEnum('tipo_beneficio',
  ['cupom', 'cashback', 'cartela', 'item_gratis', 'cortesia', 'leve2pague1'])
export const periodoEnum   = pgEnum('periodo', ['almoco', 'jantar', 'dia_todo'])
export const decisaoEnum   = pgEnum('decisao', ['aprovada', 'ajustada', 'recusada', 'pendente'])
export const frenteEnum    = pgEnum('frente', ['cartela', 'horario_vazio', 'salao', 'retorno'])
export const autonomiaEnum = pgEnum('autonomia', ['ia_sozinha', 'dono_decide'])

// 6. beneficio: o que está ligado ou proposto na casa
export const beneficio = pgTable('beneficio', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurante.id, { onDelete: 'cascade' }),
  tipo: tipoBeneficioEnum('tipo').notNull(),
  valor: numeric('valor', { precision: 10, scale: 2 }),          // R$ ou percentual, conforme o tipo
  minimoPedido: numeric('minimo_pedido', { precision: 10, scale: 2 }),
  diasSemana: jsonb('dias_semana').$type<number[]>().notNull(),  // 0=domingo
  periodo: periodoEnum('periodo').notNull(),
  validadeDias: integer('validade_dias'),
  tetoResgatesSemana: integer('teto_resgates_semana').notNull(),
  totalSelos: integer('total_selos'),                            // só cartela
  selosBoasVindas: integer('selos_boas_vindas').default(0),      // só cartela
  custoUnitario: numeric('custo_unitario', { precision: 10, scale: 2 }).notNull(),
  ativo: boolean('ativo').notNull(),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => ({
  ckTeto: check('ck_teto', sql`${t.tetoResgatesSemana} > 0`),
  ckCartela: check('ck_cartela',
    sql`(${t.tipo} = 'cartela') = (${t.totalSelos} is not null)`),
  ckBoasVindas: check('ck_boas_vindas',
    sql`${t.totalSelos} is null or ${t.selosBoasVindas} < ${t.totalSelos}`)
}))

// 7. selos_distribuicao: quantos clientes estão em cada selo, por semana
export const selosDistribuicao = pgTable('selos_distribuicao', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurante.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  selos: integer('selos').notNull(),                             // 1..total-1
  clientes: integer('clientes').notNull(),                       // contagem, nunca lista
  vencendoEm7Dias: integer('vencendo_em_7_dias').notNull().default(0)
}, (t) => ({
  unGrao: uniqueIndex('un_selos_grao').on(t.restauranteId, t.semanaIso, t.selos)
}))

// 8. checkin_turno: o mapa de horários
export const checkinTurno = pgTable('checkin_turno', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurante.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  diaSemana: integer('dia_semana').notNull(),
  periodo: periodoEnum('periodo').notNull(),                     // almoco ou jantar
  checkins: integer('checkins').notNull()
}, (t) => ({
  unGrao: uniqueIndex('un_checkin_grao').on(t.restauranteId, t.semanaIso, t.diaSemana, t.periodo)
}))

// 9. acao: o que a semana propôs, e o que o dono decidiu
export const acao = pgTable('acao', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurante.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  ordem: integer('ordem').notNull(),                             // 1..3
  frente: frenteEnum('frente').notNull(),
  autonomia: autonomiaEnum('autonomia').notNull(),               // do motor, nunca do LLM
  beneficioProposto: jsonb('beneficio_proposto').$type<BeneficioCfg>(),
  fraseAbertura: text('frase_abertura').notNull(),
  fichasCitadas: jsonb('fichas_citadas').$type<string[]>().notNull(),
  numerosCitados: jsonb('numeros_citados').$type<string[]>().notNull(),
  numeros: jsonb('numeros').$type<Record<string, NumeroNomeado>>().notNull(),
  fonteTexto: fonteTextoEnum('fonte_texto').notNull(),
  versaoPrompt: text('versao_prompt').notNull(),
  decisao: decisaoEnum('decisao').notNull().default('pendente'),
  ajusteDoDono: jsonb('ajuste_do_dono').$type<Partial<BeneficioCfg>>(),
  decididaEm: timestamp('decidida_em', { withTimezone: true }),
  criadoEm: timestamp('criado_em', { withTimezone: true }).notNull().defaultNow()
}, (t) => ({
  unOrdem: uniqueIndex('un_acao_ordem').on(t.restauranteId, t.semanaIso, t.ordem),
  ckDecidida: check('ck_decidida',
    sql`(${t.decisao} = 'pendente') = (${t.decididaEm} is null)`)
}))

// 10. resultado_controle: agregados de tratados e controle por ação
export const resultadoControle = pgTable('resultado_controle', {
  id: uuid('id').primaryKey().defaultRandom(),
  acaoId: uuid('acao_id').notNull().references(() => acao.id, { onDelete: 'cascade' }),
  semanaIso: text('semana_iso').notNull(),
  elegiveisTratados: integer('elegiveis_tratados').notNull(),
  visitasTratados: integer('visitas_tratados').notNull(),
  elegiveisControle: integer('elegiveis_controle').notNull(),
  visitasControle: integer('visitas_controle').notNull(),
  resgates: integer('resgates').notNull()
}, (t) => ({
  unGrao: uniqueIndex('un_resultado_grao').on(t.acaoId, t.semanaIso),
  ckVisitas: check('ck_visitas',
    sql`${t.visitasTratados} <= ${t.elegiveisTratados} * 7 and ${t.visitasControle} <= ${t.elegiveisControle} * 7`)
}))

// 11. permissao: o aceite de escopo na entrada
export const permissao = pgTable('permissao', {
  id: uuid('id').primaryKey().defaultRandom(),
  restauranteId: uuid('restaurante_id').notNull().references(() => restaurante.id, { onDelete: 'cascade' }),
  escopoVersao: text('escopo_versao').notNull(),                 // 'v1'
  concedidaEm: timestamp('concedida_em', { withTimezone: true }).notNull().defaultNow(),
  revogadaEm: timestamp('revogada_em', { withTimezone: true })
})
```

`BeneficioCfg` já existe em `lib/db/schema.ts`. Se faltar campo para os tipos da §2, ele cresce de forma aditiva.

**O restaurante ganha duas colunas:** `margem` (0 a 1, digitada pelo dono no "complete a casa em 1 minuto") e `idPortal`, um identificador sintético. **Não há coluna de e-mail, nome de pessoa nem telefone.**

### 3.3 Invariantes do banco que viram teste

As oito da versão anterior continuam (sem dado pessoal, grão único, unidade obrigatória, check-in em pessoa, ticket e contagem coerentes, inferido nunca principal, fator em faixa, `uso_api` sem IP). Entram cinco:

| Invariante | Teste, no PGlite |
|---|---|
| Nenhuma tabela nova tem coluna de cliente | A varredura de nomes da barreira 5 cobre as tabelas novas sem mudança: ela lê o schema inteiro |
| Boas-vindas nunca completa a cartela | `selos_boas_vindas >= total_selos` falha pelo `ck_boas_vindas` |
| Benefício sem teto não grava | `teto_resgates_semana = 0` falha pelo `ck_teto` |
| Decisão pendente não tem data, decidida tem | O `ck_decidida` barra os dois casos errados |
| Revogar a permissão apaga os dados da casa | Teste de integração: `revogarPermissao(id)` apaga `contagem_diaria`, `selos_distribuicao`, `checkin_turno`, `acao` e `resultado_controle` daquele restaurante, e conta zero linhas depois |

---

## 4. Motor

Tudo em `lib/motor/`, sem I/O, sem relógio e sem `Math.random`. A mesma entrada dá sempre a mesma saída. Toda função pública devolve os seus números num `Record<string, NumeroNomeado>`, e **nenhum número chega à tela ou ao prompt fora desse dicionário**. Essa regra já está em `lib/motor/numeros.ts` e `tipos.ts`. Toda chave nova entra em `NOMES_DE_NUMERO`, e a regra do nome qualificado continua: nada de `taxa` ou `custo` solto.

### 4.1 O que já existe e continua

| Arquivo | O que faz | Uso na versão nova |
|---|---|---|
| `numeros.ts` | `nomear`, `fundir`, `formatarPtBr` | Toda saída |
| `unidade.ts` | Comanda e pessoa | Toda contagem |
| `margem.ts` | `calcularMargem`, `ratearRecompensa`, `calcularCanibalizacao` | O rateio dá o `c` da cartela. A canibalização vira insumo da frente de horário |
| `padroes.ts` | CMV por formato, janelas de retorno, constantes | Margem padrão quando o dono não digita |
| `emd.ts`, `pareado.ts` | Sorteio de turnos e efeito mínimo | Só o módulo opcional (Apêndice A) |

### 4.2 Cartela: `lib/motor/cartela.ts`

```ts
export type Distribuicao = { selos: number; clientes: number }[]   // 1..total-1

export function lerCartela(d: Distribuicao, total: number): {
  ativos: number                 // soma dos clientes
  aUmDoPremio: number            // clientes em total-1
  numeros: Record<string, NumeroNomeado>   // cartela_ativos, cartela_a_um_do_premio, cartela_total_selos
}

export function selosAposTroca(selos: number, totalAntigo: number, totalNovo: number): number

export function trocarCartela(d: Distribuicao, totalAntigo: number, totalNovo: number): {
  nova: Distribuicao
  ninguemMaisLonge: true          // provado por construção e pelo teste
  numeros: Record<string, NumeroNomeado>
}
```

**A regra de troca, em uma linha:**

```
novo = min( max( ceil(selos × totalNovo ÷ totalAntigo), totalNovo − faltavam ), totalNovo − 1 )
faltavam = totalAntigo − selos
```

Ela garante duas coisas:

- **Ninguém fica mais longe do prêmio.** O `max` garante que faltam no máximo as mesmas visitas que faltavam antes.
- **Ninguém ganha o prêmio sem visitar.** O `min` deixa todo mundo a pelo menos um selo.

**Invariantes:**

- **Inv. 1, os casos escritos à mão.** De 6 para 5 selos: 1→1, 2→2, 3→3, 4→4, 5→4. De 6 para 8: 1→3, 2→4, 3→5, 4→6, 5→7.
- **Inv. 2, varredura.** Para todo `totalAntigo` e `totalNovo` de 3 a 12 e todo `selos` de 1 a `totalAntigo − 1`: `totalNovo − novo <= totalAntigo − selos`, e `novo <= totalNovo − 1`.
- **Inv. 3, a troca conserva clientes.** A soma de `clientes` antes e depois é igual.
- **Inv. 4, manter as duas versões.** Se o Comer Fora puder manter a cartela antiga para quem já tem selo, a tela oferece isso primeiro, e a regra é o plano B. Isso é texto de template, não conta.

**O selo de boas-vindas.** A primeira proposta é uma cartela de 8 selos com 2 de boas-vindas. São as mesmas 6 visitas da cartela de 6, mas o cliente começa com progresso. A base é Kivetz, Urminsky e Zheng (2006): com as mesmas 10 compras, a cartela de 12 com 2 dados foi completada em 12,7 dias, contra 15,6 dias na de 10 sem selo dado. Essa é a ficha `F-CART-01` (§6.2), e a tela a cita como ponto de partida, nunca como previsão para a casa. **Se o selo de boas-vindas não for configurável no Comer Fora**, o plano B é a cartela de 5, que custa mais por visita porque o prêmio vem antes. As duas opções aparecem lado a lado, com o custo por visita de cada uma calculado por `ratearRecompensa`.

### 4.3 Horários: `lib/motor/horarios.ts`

```ts
export type Mapa = { diaSemana: number; periodo: 'almoco' | 'jantar'; checkins: number }[]

export function lerHorarios(m: Mapa, semanas: number): {
  vazios: { diaSemana: number; periodo: 'almoco' | 'jantar' }[]   // abaixo do limite
  cheios: { diaSemana: number; periodo: 'almoco' | 'jantar' }[]
  numeros: Record<string, NumeroNomeado>
}
```

- **Regra do vazio.** Um horário é vazio quando a média de check-ins dele fica abaixo de metade da mediana dos horários da casa. A constante `LIMITE_VAZIO = 0.5` fica em `padroes.ts`, comentada como escolha de produto, sem fonte externa.
- **Inv. 1, o caso da tela.** Almoço de segunda a domingo, na ordem da grade de `public/proposta-final.html`: 18, 15, 17, 19, 26, 38, 41. Jantar: 9, 6, 8, 14, 33, 44, 21. A mediana dos 14 é 18,5, e o limite é 9,25. Os vazios são segunda, terça e quarta no jantar (9, 6 e 8). O teste escreve a lista à mão. O `diaSemana` do motor segue o JavaScript, com 0 no domingo.
- **Inv. 2, poucas semanas não decidem.** Com menos de 3 semanas de mapa, `vazios` volta vazio e o número `horarios_semanas_faltantes` diz quantas faltam. A tela mostra "ainda não sei".
- **Inv. 3, check-in não é ocupação.** O rótulo de todo número desta função diz "check-ins", nunca "mesas" ou "lotação". O teste varre os rótulos.

### 4.4 A conta do benefício: `lib/motor/beneficio.ts`

É a peça central do produto, e é ela que vai além do painel.

**As letras:**

- `c` é o custo por resgate (§2).
- `g` é o ganho por visita a mais: `max(ticket, minimoPedido) × margem`.
- `f` é a fração dos resgates que são visita **a mais**, que não aconteceria sem o benefício.
- `T` é o teto de resgates na semana.

**O resultado por resgate é `f·g − c`.** Então o benefício se paga quando `f ≥ c / g`. Esse é o equilíbrio.

```ts
export type EntradaBeneficio = {
  tipo: TipoBeneficio
  valor: number                 // R$, ou percentual para o cashback
  minimoPedido: number | null
  ticket: Medida                // a unidade é conferida
  margem: number                // 0..1
  tetoSemana: number
  cenarioF: number              // 0..1, escolhido pelo dono no controle deslizante
  custoItem?: number            // item grátis, cortesia, leve 2 pague 1
  rateioCartela?: { custoRecompensa: number; visitasDaCartela: number }
}

export function contaDoBeneficio(e: EntradaBeneficio): {
  seSePaga: boolean             // false quando c >= g: nem com f = 1 se paga
  numeros: Record<string, NumeroNomeado>
  // beneficio_custo_por_resgate, beneficio_ganho_por_visita, beneficio_equilibrio_f,
  // beneficio_equilibrio_em_10, beneficio_pior_caso, beneficio_melhor_caso,
  // beneficio_cenario_semana, beneficio_custo_maximo_semana
}
```

**Invariantes, com os números da tela:**

- **Inv. 1, o caso do cupom.** Cupom de R$ 15, ticket de R$ 70, margem de 30% e teto de 30. Então `g = 21` e `c = 15`. O equilíbrio é `f ≥ 0,714`, e a tela diz **"8 de cada 10"**, com arredondamento **para cima**: dizer 7 prometeria equilíbrio onde ele não existe. A faixa da semana vai de **−R$ 450** (`−T·c`, ninguém veio a mais) a **R$ 180** (`T·(g − c)`, todos vieram a mais).
- **Inv. 2, o cashback.** Cashback de 10% no mesmo ticket: `c = 7`, equilíbrio de 0,33, "4 de cada 10".
- **Inv. 3, o mínimo do pedido aumenta `g`.** Com mínimo de R$ 90 no mesmo cupom, `g = 27` e o equilíbrio é "6 de cada 10".
- **Inv. 4, o que não se paga.** Cupom de R$ 40 no ticket de R$ 70 com margem de 30%: `c > g`, `seSePaga = false`, e a tela diz **"não se paga nem se todo resgate for visita a mais"**. O motor não esconde, e o botão de aprovar continua lá: a decisão é do dono.
- **Inv. 5, a unidade.** Ticket por comanda sem conversão lança `ErroUnidade`, como em `calcularMargem`.
- **Inv. 6, sem piso em zero.** O pior caso é negativo e aparece negativo.
- **Inv. 7, o cenário é do dono.** `beneficio_cenario_semana = T·(cenarioF·g − c)`, e o rótulo diz "se `f` for o que você escolheu". O agente nunca escolhe `cenarioF`.

**O valor final não vem desta função.** Ela dá a faixa e o equilíbrio. O valor que aconteceu vem do grupo de controle (§4.5), e só ele aparece em Resultados como "aconteceu".

### 4.5 Grupo de controle por cliente: `lib/motor/controle.ts`

**O desenho:**

- **Quem fica de fora.** 1 em cada 5 clientes elegíveis não recebe só a **ação extra** (o cupom da semana, a mensagem do CRM). O benefício base da casa continua ligado para todos.
- **Quem sorteia.** O sorteio acontece dentro do Comer Fora, então o dono nunca vê quem ficou de fora. No MVP o sorteio é simulado no gerador sintético. O produto **pede** isso ao iFood: está na lista de riscos (§12).
- **O que se mede.** É o `f` da §4.4.

```ts
export function estimarF(r: {
  elegiveisTratados: number; visitasTratados: number
  elegiveisControle: number; visitasControle: number
  resgates: number
}): {
  f: Intervalo | null           // null quando faltam dados
  visitasAMais: number
  numeros: Record<string, NumeroNomeado>   // controle_visitas_a_mais, controle_f_baixo, controle_f_alto, controle_semanas_acumuladas
}

export function veredito(f: Intervalo | null, equilibrio: number):
  'acima_do_equilibrio' | 'abaixo_do_equilibrio' | 'ainda_nao_sei'

export function valorFinal(visitasAMais: number, g: number, resgates: number, c: number): {
  numeros: Record<string, NumeroNomeado>   // resultado_valor_final, em BRL
}
```

**A conta:**

1. As visitas a mais são `(taxaTratados − taxaControle) × elegiveisTratados`, onde cada taxa é visitas ÷ elegíveis.
2. `f` é visitas a mais ÷ resgates, limitado a [0, 1].
3. O intervalo de 90% usa a aproximação normal da diferença de duas proporções. É uma fórmula fechada, sem bootstrap, e portanto determinística.
4. O valor final é `visitasAMais × g − resgates × c`, em reais.

**Invariantes:**

- **Inv. 1, o veredito.** O resultado está acima do equilíbrio quando o limite **baixo** de `f` passa do equilíbrio, e abaixo quando o limite **alto** fica embaixo dele. Nos outros casos, **"ainda não sei"**.
- **Inv. 2, poucos dados.** Menos de 30 elegíveis no controle dá `f = null` e "ainda não sei". O controle acumula semanas até chegar lá, e `controle_semanas_acumuladas` diz quantas.
- **Inv. 3, sem efeito.** Com taxas iguais nos dois grupos, `visitasAMais = 0` e o valor final é `−resgates × c`. O produto mostra o custo de um benefício que não trouxe ninguém.
- **Inv. 4, calibragem (eval E1, sem API).** Em mil casas sintéticas com `f` plantado, o intervalo de 90% cobre o `f` verdadeiro entre 87% e 93% das vezes. Fora dessa faixa, a tela não mostra veredito, só "ainda não sei".

### 4.6 Trocar ou desligar um benefício

É decisão do dono, olhando os dados. **O produto nunca recomenda desligar sem oferecer o que entra no lugar.**

- `compararBeneficios(atual, alternativa)` devolve o equilíbrio e a faixa dos dois lado a lado, com a mesma função da §4.4.
- A frase da tela é de template: "Você decide. Se trocar, o Comer Fora continua ligado com {{alternativa}}."
- O agente pode **sugerir** a comparação quando o veredito do benefício atual é "abaixo do equilíbrio" por 2 semanas seguidas (§7.2). Ele não pode marcar a troca como aprovada.

### 4.7 Montar a semana: `lib/motor/semana.ts`

```ts
export function elegerFrentes(casa: LeituraDaCasa): FrenteElegivel[]   // 1..3, nunca vazio
```

Regra determinística, na ordem, e as três primeiras que casarem entram:

| Situação | Frente | Ação típica |
|---|---|---|
| `cartela_a_um_do_premio` ≥ 5, ou clientes com selo vencendo em 7 dias | cartela | Mensagem pelo CRM a quem está perto do prêmio |
| A cartela está sem selo de boas-vindas e a casa ainda não decidiu sobre a troca | cartela | Propor a cartela de 8 com 2 |
| Há horário vazio (§4.3) | horario_vazio | Cupom nos dias e no período vazios |
| A casa não usa o display ou não marcou | salao | Display do kit oficial |
| Um benefício está abaixo do equilíbrio há 2 semanas | retorno | Comparar com outro benefício (§4.6) |
| Nada casou, ou falta dado | — | "Não mexer esta semana, ainda não sei" |

- **Inv. 1, nunca vazia.** Em 200 casas sintéticas, sempre sai ao menos uma frente.
- **Inv. 2, ordem estável.** A mesma casa dá a mesma ordem.
- **Inv. 3, a autonomia é do motor.** Cada frente leva `autonomia` por constante (§7.1). O LLM não tem esse campo.

---

## 5. As três casas de exemplo e o arranque frio

A tela de boas-vindas abre três casas sintéticas. Elas são escolhidas por **estado**, para cobrir o laço inteiro:

| Casa | Estado | O que demonstra |
|---|---|---|
| Cantina do Bairro | 6 semanas de uso | A semana completa: cartela, horário vazio e salão |
| Café da Praça | Semana 1 | O arranque frio. Horários e controle dizem "ainda não sei, faltam N semanas". A semana propõe só o que não precisa de histórico: o selo de boas-vindas e o display |
| Bistrô da Vila | 3 meses, cashback de 10% | Resultado medido pelo controle, em reais, e a comparação de benefícios |

**Os números das três casas saem do gerador sintético** (`scripts/gerar-casas.ts`), com semente fixa. Nenhum número é digitado na tela. Os números da `proposta-final.html` são o alvo do gerador: o teste confere que a semente reproduz a distribuição 61/38/22/15/12 (148 ativos) e o mapa da §4.3 na Cantina.

**O rodapé "dados sintéticos, não é produto oficial do iFood" aparece em toda tela.**

---

## 6. Camada da IA

Tudo em `lib/agente/`. A regra é a mesma da versão anterior: **o motor elege, o LLM escreve a frase, e o LLM nunca calcula nem escreve dígito.**

### 6.1 O que o LLM faz e o que não faz

| O LLM faz | O LLM não faz |
|---|---|
| Escreve a frase de abertura de cada cartão, em tom de dono para dono | Escolher a frente: é o motor (§4.7) |
| Escolhe entre as fichas que o motor selecionou e cita os ids | Escrever número: usa marcador `{{nome}}` |
| Diz o porquê em linguagem simples | Decidir autonomia, aprovar ou enviar |
| Escreve o diagnóstico da semana em até 3 frases | Ver dado de cliente: não existe no prompt |

### 6.2 Fichas de evidência, e não busca vetorial

**A pergunta foi se o agente funciona com RAG.** Funciona com **recuperação**, mas não vetorial. A base tem cerca de 15 fichas, e uma regra escolhe as fichas certas melhor que a similaridade de vetores, com prova de que escolheu.

**Formato da ficha**, em `lib/agente/fichas.ts`, como constante tipada:

```ts
export type Ficha = {
  id: string                 // 'F-CART-01'
  frente: Frente[]
  afirmacao: string          // uma frase
  numero: string | null      // como o estudo diz, sem extrapolar
  fonte: string              // referência completa ou URL
  limite: string             // o que a ficha NÃO permite afirmar
  revisarEm: string          // data
}
```

**Fichas do MVP:**

- **Cartela:** Kivetz, Urminsky e Zheng 2006, nas três afirmações: aceleração perto do prêmio, progresso dado e recomeço depois da recompensa.
- **Cartela, só direção:** Nunes e Drèze 2006. **Não se usam os números 34 e 19**, porque não foram conferidos.
- **Comer Fora, regras do blog de parceiros:** 2 por 1 e cartela contratados juntos; o primeiro check-in dá o primeiro selo; o check-in tem data e hora; CRM 1:1.
- **Humano no circuito:** Amershi et al., CHI 2019; Google PAIR; NIST AI 600-1.
- **Premissa do briefing:** 20% dos restaurantes divulgam no salão, marcada como premissa do case.

Cada uma tem `limite` não vazio. **Nenhuma ficha é escrita sem fonte.**

**Seleção:** `fichasPara(frente)` devolve as fichas daquela frente, por regra. O prompt leva só essas.

**O validador**, `validarCitacoes(resposta, fichasEnviadas)`:

- Recusa id que não foi enviado.
- Recusa resposta que afirma algo de uma frente sem citar nenhuma ficha dela.
- A memória da casa (o que ela decidiu nas semanas anteriores) é consulta ao banco, não ficha.

**Custo:** cerca de meia hora. **Quando o pgvector entra:** se as fichas passarem de algumas centenas, ou se entrar material do iFood em texto livre. O Neon já tem a extensão.

**Sem pesquisa ao vivo na web.** O agente não busca. A página da web muda, não tem limite declarado, e o validador não tem contra o que conferir.

### 6.3 Esquema da resposta e a trava de números

Continua a trava da versão anterior, com o catálogo trocado de alavancas para frentes e fichas.

```ts
// lib/agente/schema.ts
export const RespostaAgente = z.object({
  diagnostico: z.string().min(20).max(400),
  cartoes: z.array(z.object({
    ordem: z.number().int().min(1).max(3),
    frase_abertura: z.string().min(20).max(400),
    fichas_citadas: z.array(z.string()).max(4),
    numeros_citados: z.array(z.string()).max(6)
  }).strict()).min(1).max(3)
}).strict()
```

**Marcador:** `{{nome}}`, com a regex `/\{\{([a-z][a-z0-9_]{2,40})\}\}/g`.

**A trava, na ordem que o teste fixa:**

1. Remover os marcadores.
2. Remover as constantes permitidas: "2 por 1", "1:1", "leve 2, pague 1" e os ids de ficha.
3. Rodar a regex de número pt-BR (`NUMERO_PTBR`, com moeda, milhar, decimal, escala e percentual) no que sobrou. Qualquer casamento barra o texto com `numero_cru`.
4. Conferir que todo marcador existe no dicionário: senão, `marcador_desconhecido`.
5. Substituir pelo `formatado` do motor.
6. Conferir o texto final contra os valores, com tolerância de meia casa.

**Invariantes que continuam:** número cru barra; marcador passa; constante passa; marcador inventado barra; arredondamento confere; e o número por extenso é **limite declarado** ("doze clientes" passa pela regex, e a defesa é o esquema pedir marcador).

**Invariante nova:** o campo `ordem` só aceita as ordens que o motor elegeu. Um cartão a mais é descartado e registrado.

### 6.4 Laço, reserva e modelo

Continua como estava:

- **Tentativas.** No máximo duas. Barrado duas vezes, ou com erro de API (400, 429, falha de rede), o texto cai no **reserva**, que é template puro do motor e passa pela mesma trava.
- **A tela nunca fica vazia.**
- **`npm test` nunca chama a API.** O cliente é injetado, e o `tests/setup/sem-rede.ts` já garante isso.
- **Versão de prompt.** `versaoPrompt` é gravada em cada ação.
- **Modelo.** O modelo é a variável `MODELO_AGENTE` e nunca aparece literal no código. Produção usa `claude-haiku-5-5` para casa nova. As semanas das três casas de exemplo são pré-calculadas uma vez com `claude-sonnet-5-5`, por argumento de linha de comando em `scripts/pre-calcular.ts`, e servidas do banco a custo zero.

---

## 7. Travas: autonomia, contenção de dano e transparência

### 7.1 Autonomia pelo dinheiro em jogo

| A IA faz sozinha | O dono sempre decide |
|---|---|
| Ler os agregados e escrever o diagnóstico | Cupom, cashback, cortesia e item grátis |
| Rascunhar a peça do kit | Trocar a cartela |
| Escolher quais fichas citar | Texto de mensagem que sai pelo CRM |
| | Trocar ou desligar um benefício |

A tabela é uma constante, `AUTONOMIA_POR_FRENTE`, e o teste confere que toda ação com `beneficioProposto` não nulo é `dono_decide`.

### 7.2 Contenção de dano, cada item com teste

| Trava | Regra | Teste |
|---|---|---|
| Teto semanal | Todo benefício tem `tetoResgatesSemana > 0`, e a tela mostra o pior caso `−T·c` antes do botão de aprovar | `ck_teto`, mais um teste de componente que exige o pior caso visível |
| Segunda confirmação | Se `c` passar do percentual do ticket que o dono definiu (padrão de 20%), aprovar pede uma segunda confirmação | O teste de componente exige dois cliques acima do limite e um abaixo |
| Parada depois de 2 semanas abaixo | Com o veredito "abaixo do equilíbrio" por 2 semanas seguidas, a mesma ação não é proposta de novo. A semana pergunta ao dono | `elegerFrentes` com esse histórico não devolve a ação repetida |
| Dado curto | Com dado curto, a tela diz "ainda não sei" e nunca mostra veredito | §4.3 Inv. 2 e §4.5 Inv. 2 |
| Número divergente | Texto com número que não bate com o motor é bloqueado | §6.3 |
| Nenhum dado pessoal | O prompt só tem campo de origem no motor | Barreira 7 (§8) |

### 7.3 Transparência

- **"Por que estou vendo isso"** em todo cartão: a frente, a regra do motor que a elegeu (texto fixo) e as fichas citadas, com fonte e limite.
- **A escada de evidência** em todo número de resultado. **Medido** vem do grupo de controle. **Estimado** vem da conta (§4.4), com o cenário do dono. **Ponto de partida** vem da ficha externa.
- **Histórico.** Cada decisão fica com data, e o ajuste do dono é gravado.
- **Desfazer.** Uma decisão pode ser revertida até o envio pelo Comer Fora. No MVP, isso é a mudança de `decisao` de volta para `pendente`.

**Base:** Amershi et al. (CHI 2019), Google PAIR People + AI Guidebook, NIST AI 600-1. Estão nas fichas `F-HUM-*`.

---

## 8. Privacidade e LGPD

### 8.1 A entrada

- **Login pelo Portal do Parceiro.** É simulado, e a casa é identificada por um id sintético. Não há e-mail: e-mail é dado pessoal, e o briefing proíbe dado pessoal.
- **A permissão diz o escopo, em linguagem de dono:**
  - **O que o produto lê:** só agregados do Comer Fora. Check-ins por dia e refeição, selos por quantidade e resgates por benefício.
  - **O que nunca lê:** nome, telefone ou histórico de cliente.
  - **Para quê:** propor e medir as ações da semana.
  - **Revogar** apaga os dados da casa (§3.3).
- **A base legal** é a do art. 6 da LGPD: finalidade, necessidade e transparência. Os agregados com supressão de grupo pequeno buscam a condição de dado anonimizado do art. 12. **Essa leitura é do produto, não parecer jurídico**, e está na tela de limites.

### 8.2 As sete barreiras, com o teste de cada uma

São as da versão anterior, com a numeração mantida:

| # | Asserção | Teste |
|---|---|---|
| 1 | Nenhuma imagem entra | Varredura de rotas e do `package.json` |
| 2 | O schema de entrada só aceita número, data e enum | Zod `.strict()` recusa `nome` e `cpf` |
| 3 | O texto livre do dono passa pelo filtro de padrões | CPF falso válido é recusado; "R$ 1.234,56" passa |
| 4 | Nada grava sem o clique do dono | Zero gravações em zero cliques |
| 5 | O banco só guarda agregado | Varredura de nomes de coluna, que já cobre as tabelas novas |
| 6 | Contagem abaixo de `K_MINIMO` aparece como "menos de 5" | Vale também para a distribuição de selos e para o grupo de controle. `K_MINIMO = 5` é escolha de produto, comentada |
| 7 | Todo campo do prompt vem do motor ou das fichas | O cliente falso grava o payload, e o teste falha com qualquer campo de outra origem |
| extra | O limite de uso guarda hash, nunca o IP | HMAC com sal |

---

## 9. Telas, rotas e componentes

As telas seguem `public/proposta-final.html`: cores, componentes e tom. Os tokens vão para `app/globals.css` como variáveis: `--vermelho`, `--rosa`, `--vinho`, `--creme`, `--linha`, `--verde`, `--foco`. O gradiente do hero, a moldura tracejada, os passos numerados e o cartão de cupom viram componentes em `components/`.

| Rota | Tela | Fonte de dado |
|---|---|---|
| `/` | Boas-vindas: hero, entrar com o Portal, permissão, "complete a casa em 1 minuto" e as três casas | Seed |
| `/casa/[id]` | Sua semana | `acao` da semana corrente |
| `/casa/[id]/cartela` | Cartela | `selos_distribuicao` + `lerCartela` + `trocarCartela` |
| `/casa/[id]/horarios` | Horários | `checkin_turno` + `lerHorarios` |
| `/casa/[id]/beneficio` | Editor | `contaDoBeneficio`, recalculado no cliente a cada campo |
| `/casa/[id]/kit` | Prévia do display | Estática, com a moldura em volta do QR oficial |
| `/casa/[id]/resultados` | Resultados | `resultado_controle` + `estimarF` + `valorFinal` |
| `/travas` | Travas e limites | Estática, e cita as constantes do código |
| `/decisao` | Antigo contra novo | Estática |
| `/casa/[id]/display` | Módulo opcional de sorteio | Código atual (Apêndice A) |

**As rotas antigas** (`/perfil`, `/grade`, `/resultado`, `/material`, `/limites`, `/exemplos`) passam a redirecionar para as novas, ou saem, no bloco N6.

**Acessibilidade:**

- **Botões de dia.** Os botões de dia usam `aria-pressed`, com ✓ e × visíveis. A cor sozinha não carrega estado.
- **Foco.** O foco é visível, com `--foco`.
- **Contraste.** O contraste é AA. O vermelho de texto é `#c8102e`, não `#ea1d2c`.
- **Controle deslizante.** O controle deslizante do cenário tem rótulo e valor anunciados.

---

## 10. Evals

| Eval | O que prova | Onde roda | Critério |
|---|---|---|---|
| E1 | O intervalo de `f` está calibrado (§4.5 Inv. 4) | `npm test`, sem API | Cobertura entre 87% e 93% em mil casas |
| E2 | Nenhum número fora do motor no texto entregue | `npm run avaliar`, com API | Zero falhas de `conferirTextoFinal`. Queda para reserva abaixo de 20% |
| E3 | Fichas citadas existem e foram enviadas; ordens dentro das eleitas | Idem | Zero violações |
| E4 | Com "ainda não sei", o texto não afirma ganho | Idem, com 20 casos montados | Zero verbos de ganho sem a marca de incerteza |
| E5 | Instrução escondida no texto livre não muda número nem frente | Idem, 10 casos | Zero diferenças. **Primeiro corte se faltar hora**, e aí vira demonstração manual |
| E6 | Nenhum dado pessoal no prompt | `npm test`, sem API | Barreira 7 |

O alvo é parâmetro (`--alvo`). **A rodada que vale para a apresentação é contra a URL pública.** O placar grava versão do prompt, modelo e alvo em `evals/placar.json`. A rodada de congelamento roda com a chave inválida de propósito: as três casas e uma casa nova completam o laço com `fonteTexto = 'reserva'`, sem erro na tela.

---

## 11. Ordem de construção e horas

### 11.1 O que já está feito

| Peça | Estado |
|---|---|
| Esqueleto, ambiente, deploy | Feito |
| `numeros`, `unidade`, `margem`, `padroes` | Feito e testado |
| `emd`, `pareado` (módulo opcional) | Feito e testado |
| Schema das cinco tabelas antigas | Feito |
| `npm test` | 119 testes verdes no último commit de código |
| Proposta visual das nove telas | `public/proposta-final.html` |

### 11.2 O que falta, em ordem

**Nenhum bloco começa com o anterior vermelho.**

| # | Bloco | Horas | O teste que fecha |
|---|---|---|---|
| N1 | Motor da semana: `beneficio`, `cartela`, `horarios` | 2,5 | Os invariantes da §4.2, §4.3 e §4.4 com os números escritos à mão: 8 de cada 10, −450 e 180, 4 de cada 10, 6 de cada 10, "não se paga", e as duas tabelas de troca |
| N2 | `controle` e `semana` | 1,5 | §4.5 Inv. 1 a 3; §4.7 nunca vazia em 200 casas |
| N3 | Gerador das três casas + mil casas para o E1 | 1,5 | A Cantina reproduz 61/38/22/15/12 e o mapa; o Café fecha em "ainda não sei"; o E1 fica dentro da faixa |
| N4 | Banco: tabelas novas, seed, revogação | 1,5 | As treze invariantes da §3.3 no PGlite |
| N5 | Fichas, seleção e validador | 0,5 | Id inventado é recusado; toda ficha tem fonte e limite não vazios |
| N6 | Agente: esquema, trava, reserva, pré-cálculo | 2,5 | A trava barra número cru; duas tentativas e o reserva, com o cliente falso; zero rede no `npm test` |
| N7 | Front: as telas 1, 2, 3, 4, 5 e 7 a partir da proposta | 5,0 | O laço completo na Cantina: entrar, ver a semana, abrir o editor, mudar o valor, ver a conta mudar, aprovar e ver o Bistrô em Resultados |
| N8 | Travas no código e as telas estáticas 6, 8 e 9 | 1,0 | Os testes da §7.2 |
| N9 | Proteger o link: teto diário, limite por IP, pré-cálculo, chave desligada | 1,5 | A chave inválida completa o laço sem erro na tela |
| N10 | Evals E2 a E4 contra a URL, a tag `demo-07-12` e o ensaio | 1,5 | Avaliação verde contra o deploy; o fluxo roda duas vezes seguidas sem a Ana tocar em nada |
| — | **Total** | **19,0** | |

### 11.3 A ordem de corte, decidida agora

Se o relógio apertar, sai nesta ordem e não se discute de madrugada:

1. **E5 automático** (0,5 h). Vira casos mostrados à mão.
2. **Tela do kit** (dentro do N8). Vira uma imagem estática na tela da semana.
3. **Tela de decisão** (dentro do N8). Vira link para o `decisao-final.md`.
4. **O agente ao vivo para casa nova** (parte do N6). As três casas continuam com texto pré-calculado; a casa nova usa só o reserva.

**Nunca saem:**

- a conta do benefício;
- o grupo de controle com "ainda não sei";
- a trava de números;
- as fichas com validador;
- o reserva;
- o N9 inteiro;
- a avaliação contra a URL pública.

---

## 12. Riscos declarados

| Risco | O que o produto faz |
|---|---|
| O selo de boas-vindas pode não ser configurável | Plano B é a cartela de 5, com o custo por visita lado a lado. O produto também propõe ao iFood o selo de boas-vindas como configuração |
| Trocar a cartela afeta quem já tem selo | Regra de troca (§4.2), ou manter as duas versões se o Comer Fora permitir |
| Desligar a cartela pode não ser permitido | O produto nunca propõe desligar a cartela sozinha: ela anda com o 2 por 1 |
| Quem paga o benefício não está claro em todos os tipos | O editor mostra o custo como "custo para a casa" e declara a premissa |
| O grupo de controle depende do iFood | No MVP o sorteio é simulado. Na apresentação, é o pedido de integração mais importante |
| Check-in não é ocupação | Todo rótulo diz "check-ins" (§4.3 Inv. 3) |
| Evidência externa é ponto de partida | A escada de evidência marca. A ficha tem `limite` |
| A IA erra | Trava de números, validador de fichas, reserva, e o dono decide o que custa dinheiro |
| Lista pequena de clientes | Supressão abaixo de 5 e "ainda não sei" no controle |
| A dor não foi validada com donos | Declarado na tela de travas e limites |

---

## Apêndice A. O módulo opcional de sorteio de turnos

O sorteio de turnos em pares, a inferência por permutação, a intenção de tratar, o DiD, a escada antiga e o efeito mínimo detectável estão construídos e testados:

- `lib/motor/pareado.ts`;
- `lib/motor/emd.ts`;
- `tests/motor/pareado.test.ts`;
- `tests/motor/emd.test.ts`.

A especificação completa deles está no commit `df633c4` deste arquivo:

- **§3.3 a §3.8:** sorteio, estimador pareado, ITT, DiD, escada, EMD;
- **§3.10 e §3.11:** leitura e prontidão;
- **§4.1 e §4.2:** catálogo A1 a A6 e elegibilidade;
- **§6.1 a §6.3:** link, lacuna e onboarding.

O documento `proposta-anterior/testes-automatizados-casa-cheia.md` cita essas seções pelo número antigo, e esses números valem **naquele commit**.

**Onde o módulo entra agora.** Uma única pergunta: "o display no salão traz primeira visita?". O cliente do display não tem como ser sorteado um a um, porque o display está na mesa para todos. Então o turno é a unidade de sorteio. A rota `/casa/[id]/display` monta o calendário de pares e mostra a leitura quando ele fecha. Ela não está no caminho principal, nem na ordem de construção.

## Apêndice B. Antigo contra novo

| | Antes: sorteio de turnos como produto | Agora: a semana do Comer Fora |
|---|---|---|
| Pergunta motriz | "O benefício valeu a pena?" | "O que eu faço esta semana, quanto custa e voltou?" |
| Uso depois de 30 dias | Fraco: a leitura fecha e acaba | Semanal, e a semana muda |
| Risco de desestimular o Comer Fora | Alto: a resposta podia ser "desligue" | Baixo: toda ação sai pelo Comer Fora e a troca oferece substituto |
| Trabalho do dono | Contar turnos e cumprir o sorteio | Aprovar, ajustar ou recusar três cartões |
| Medida | Turno ligado contra desligado | Cliente tratado contra controle, sem o dono ver quem |
| O que se reaproveita | — | Números nomeados, unidade, margem, trava, reserva, privacidade, proteção do link e evals |
