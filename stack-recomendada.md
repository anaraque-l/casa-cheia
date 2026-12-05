# Stack recomendada: Casa Cheia, o copiloto de salão do Comer Fora

Pesquisa feita em 05/12/2026 para o escopo em `escopo-mvp-casa-cheia.md`. Toda fonte foi lida nessa data; a lista completa fica no fim, na seção 10. Onde não deu para confirmar um número, o texto diz **não confirmado**.

> **Corrigido em 05/12/2026, no fim do dia, e isto vale acima do resto do documento.** Duas decisões
> mudaram depois que o texto abaixo foi escrito. **(1) Não há leitura por foto no MVP**, nem do
> cardápio nem do fechamento do caixa: todo trecho sobre visão computacional, extração de totais,
> `extrair-foto`, redução de imagem no navegador e custo de imagem está superado, e vale só como
> registro do que se faria em Escalabilidade. **(2) O modelo em produção é o Haiku 5.5**, não o
> Sonnet; o Sonnet aparece só na avaliação final, que roda contra a URL pública (§5.1.4). As
> contas de custo das seções 5.1 e 5.1.3 foram feitas com foto e com Sonnet, então são teto
> antigo, não previsão. A ordem de construção da seção 6 já está atualizada.

**Resumo.** Um único projeto **Next.js + TypeScript** na **Vercel (Hobby)**, com **Postgres da Neon** pelo Drizzle e o **SDK oficial da Anthropic** chamando o **Claude Haiku 5.5** no agente. O visual usa os **tokens públicos do iFood**: cor, raio e escala de tipo, sem logo e sem a fonte da marca. Motor, trava, gerador e avaliação ficam em TypeScript puro, no mesmo repositório, sem segundo runtime.

---

## 1. Stack principal

| Camada | Escolha | Por quê | Plano grátis, com fonte |
|---|---|---|---|
| Linguagem | **TypeScript** em tudo: tela, API, motor, gerador e avaliação | Uma linguagem e um deploy. O motor é importado pela rota da API, pelo teste e pelo script de avaliação, então a conta da tela é a mesma conta do eval. Ver a seção 1.1 | — |
| Framework web | **Next.js (App Router)**, com rotas de API no próprio projeto | É o que o Claude Code mais gera e com menos erro. Tela e back-end no mesmo repositório | — |
| Deploy | **Vercel, plano Hobby** | Deploy por `git push`, URL pública na hora e um preview por branch, útil se a banca pedir mudança ao vivo. Função de até 300 s, o que cobre o laço do agente com folga | Grátis. Função: 300 s de padrão e de máximo, 2 GB, corpo de requisição de até **4,5 MB**. Por mês: 1 milhão de invocações, 4 h de CPU ativa (esperar o LLM não conta como CPU), 100 GB de transferência e 100 deploys por dia. Estourar o limite pausa o recurso por até 30 dias. O Hobby é **só para uso pessoal e não comercial**, e um case de processo seletivo se encaixa nisso. Se o Hobby pede cartão: **não confirmado**, a página não diz. [Limites][v-lim] · [Hobby][v-hobby] · [Termos][v-terms] |
| Cold start | Fluid compute, ligado por padrão em projeto novo | Pré-aquece funções em produção e guarda bytecode em cache. A Vercel não publica o tempo do cold start: **não confirmado** | [Fluid compute][v-fluid] |
| Banco | **Neon Postgres**, instalado pelo Marketplace da Vercel, com **Drizzle ORM** e o driver serverless da Neon | Postgres de verdade, sem Docker. O teste local usa PGlite, como explica a seção 4.3. O driver por HTTP funciona bem em função serverless. Drizzle dá schema tipado e migration por script | Grátis, **sem cartão**. 1 GB por projeto, 100 CU-horas por projeto por mês, até 100 projetos. Suspende após 5 min parado e acorda "em algumas centenas de milissegundos". [Preços Neon][neon] · [Marketplace][neon-mkt]. Se a integração injeta a variável `DATABASE_URL` sozinha: **não confirmado** na página; conferir no painel |
| LLM do agente | **Claude Sonnet 5.5** (`claude-sonnet-5-5`) pelo SDK `@anthropic-ai/sdk`, com o *tool runner* e as ferramentas definidas com Zod | Bom em uso de ferramentas e mais rápido que o Opus na demo ao vivo. Custa a metade do Opus 5.5. O modelo fica numa variável de ambiente, para trocar sem deploy de código | **Sem plano grátis.** Compra mínima de crédito: US$ 5. US$ 2 por milhão de tokens de entrada e US$ 10 por milhão de saída; leitura de cache a US$ 0,10. Na faixa Start: 4.000 requisições por minuto. [Preços][a-price] · [Limites][a-rate] |
| Visão | O mesmo Sonnet 5.5, numa chamada separada com saída estruturada (JSON validado por schema) | Uma chave, um SDK, uma política de dados. Saída em JSON com os campos `total_clientes`, `ticket_medio` e `confianca`, e o dono confirma na tela | Imagem custa ⌈largura/28⌉ × ⌈altura/28⌉ tokens. No Claude 4.7 em diante, o teto é 2.576 px no lado maior e 4.784 tokens, o que dá cerca de US$ 0,01 por foto no Sonnet 5.5. [Visão][a-vision] |
| Trava de números | Função TypeScript pura em `lib/trava/`, mais um JSON de saída com `numeros_citados` | Determinística e testável com Vitest. Ver a seção 1.2 | — |
| Catálogo fechado | `enum` com A1 a A6 no schema da resposta do agente | O agente não consegue devolver alavanca fora do catálogo: o schema rejeita | — |
| Interface | **Tailwind CSS + shadcn/ui**, com o tema montado a partir dos tokens do iFood (seção 2) | O shadcn copia os componentes para dentro do repositório (MIT). O Claude Code edita sem depender de biblioteca fechada | — |
| Material de salão | Página com CSS de impressão, `@media print`, e o pacote `qrcode` | O cartaz sai pelo "Imprimir / salvar PDF" do navegador, sem Puppeteer nem Chromium no servidor, que estouram o tamanho da função | — |
| Gerador e avaliação | `scripts/*.ts` rodados com `npx tsx`, e testes com **Vitest** | `npm run gerar -- --seed 42` e `npm run avaliar` rodam na máquina e no CI | — |

### 1.1 Motor: TypeScript ou Python?

**TypeScript**, pelo prazo. A diferença em diferenças do §4 do escopo é aritmética: variação no dia com benefício menos variação no dia de comparação, mais margem, canibalização e rateio. O intervalo sai de um bootstrap por semana com seed fixa, usando um gerador pseudoaleatório de poucas linhas, sem dependência. Nada disso pede numpy ou statsmodels.

O Python só ganharia se o método virasse regressão com erro-padrão robusto. Mesmo assim, o custo seria um segundo runtime na Vercel, uma segunda forma de testar e o motor do eval separado do motor da tela. Com uma pessoa e 2,5 dias, isso é risco sem ganho.

### 1.2 Como a trava funciona

1. O motor devolve um objeto `leitura` com todos os números que podem aparecer: clientes a mais, intervalo, canibalização, margem e semanas que faltam.
2. O agente responde em JSON, no schema: `alavancas` (enum A1 a A6, uma ou duas), `texto` e `numeros_citados`.
3. A trava extrai todo número do `texto` com regex no formato brasileiro: `R$ 1.234,56`, `12%`, `3 semanas`. Normaliza e compara com o conjunto de números da `leitura` e da simulação, com tolerância de arredondamento definida no código.
4. Número fora do conjunto barra o texto. O app tenta mais uma vez, dizendo ao modelo qual número foi barrado. Se falhar de novo, mostra o **texto de reserva**, montado por template a partir do motor. A tela nunca fica sem recomendação.

Esse texto de reserva também é o que salva a demo se a API cair ou se o limite de gasto estourar (seção 5).

---

## 2. Design system do iFood: o que existe e até onde ir

**O iFood não publica design system.** Conferido em 05/12/2026:

- **GitHub.** A organização [`github.com/ifood`][gh-ifood] tem um único repositório público, `buck`, sob Apache-2.0, e ele é uma ferramenta de build, não de interface. A organização `iFoodDS` é de outra empresa, de rastreabilidade de alimentos.
- **npm.** A busca pelo escopo `@ifood` no registro devolve 0 pacotes.
- **Figma Community.** Não achei arquivo do iFood. Vagas do iFood citam um design system interno com tokens, o que indica que ele existe, mas não é público.

**O que é público:** o site de parceiros, `parceiros.ifood.com.br`, carrega no CSS os tokens do design system interno, com o prefixo `--ifdl-`. Extraí:

| Token | Valor |
|---|---|
| `--ifdl-color-reference-brand-48`, a cor de marca primária | `#EB0033` |
| Escala da marca, de 8 a 96 | `#290009` … `#C01D31` (40) … `#EB0033` (48) … `#FFEBEF` (96) |
| Fundo neutro primário e secundário | `#FFFFFF` / `#F5F5F5` |
| Sucesso / atenção / crítico, no tema claro | `#1FAD68` / `#FFC347` / `#FF4747`; os pares exatos de cada tema não foram separados |
| Raio | sm 4 px, md 8 px, re 12 px, lg 16 px, xl 24 px, pill 9999 px |
| Escala de fonte | 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48 px |
| Fonte | `iFood RC Textos` e `iFood RC Títulos` |

O `#EA1D2C`, que circula como "vermelho do iFood", não aparece nesse CSS. O token de hoje é `#EB0033`.

**Licença.** Nenhuma. Os tokens estão visíveis no navegador, mas não foram publicados para reuso. A fonte iFood RC é proprietária: sites de fonte a listam como paga, e o arquivo só é servido pelo site do iFood.

**Proposta, por bom senso e não como parecer jurídico:**

| Usar | Não usar |
|---|---|
| Cor de marca, escala de raio, escala de tipo e cores de estado, como variáveis CSS com prefixo próprio, `--cc-*`, e um comentário dizendo de onde vieram | Logo, símbolo ou o lettering "iFood" |
| Um substituto livre para a fonte, como Inter ou Nunito Sans, sob licença SIL OFL. É escolha de estilo; não afirmo que se parece com a iFood RC | Os arquivos da fonte iFood RC, baixados do site deles ou de site de fonte |
| "Comer Fora" no texto, como contexto do case | Ilustrações, ícones ou fotos tirados do app ou do site |
| Rodapé fixo: *"Protótipo de case do processo seletivo GenAI 2027 do iFood. Não é produto do iFood. Dados sintéticos."* | Qualquer tela que imite o app a ponto de parecer oficial |

**Consequência no escopo.** O §13 diz hoje "Sem logo nem identidade visual do iFood". Com esta proposta, passaria a dizer: "Usa tokens públicos de cor e forma do site de parceiros do iFood; sem logo, sem a fonte da marca e com aviso de protótipo." A decisão é da Ana.

---

## 3. Uma alternativa para cada camada

| Camada | Alternativa | Quando trocar | Custo da troca |
|---|---|---|---|
| Deploy | **Railway, plano Free**: US$ 5 de crédito por mês, sem cartão, 1 projeto, 3 serviços, 1 vCPU e 0,5 GB. Postgres em um clique. [Fonte][railway] | Se a Vercel recusar algo ou o projeto virar servidor Node contínuo | O serviço dorme depois de 5 a 10 min sem tráfego de saída e acorda na próxima requisição; o tempo de acordar não é publicado |
| Deploy, descartado | **Netlify**: 300 créditos, função síncrona de no máximo **60 s**, sem ajuste, e corpo de 6 MB, que cai para cerca de 4,5 MB com imagem em base64. [Fonte][netlify-fn] · [Preços][netlify-price] | Não recomendo. O laço do agente com 3 ou 4 chamadas de ferramenta pode passar de 60 s | — |
| Deploy, descartado | **Render Free**: dorme após 15 min e leva "cerca de um minuto" para acordar; o Postgres grátis expira em 30 dias. [Fonte][render] | Não recomendo: 1 minuto de tela parada na frente da banca | — |
| Banco | **Supabase Free**: 500 MB, 2 projetos ativos, 1 GB de arquivos. [Fonte][supabase] | Se quiser painel de tabelas e autenticação prontos | **Pausa o projeto após 7 dias sem atividade.** Se a sessão com a banca for mais de uma semana depois da entrega, o link quebra. Exigência de cartão: **não confirmada** na página |
| Banco | **Turso** (SQLite): 5 GB, 100 bancos, 500 milhões de linhas lidas por mês, sem cartão. [Fonte][turso] | Se o Postgres der problema de conexão | O Drizzle suporta os dois; muda o driver e o dialeto. Se o banco ocioso tem cold start: **não confirmado** |
| LLM | **Claude Opus 5.5** (`claude-opus-5-5`): US$ 4 de entrada e US$ 20 de saída por milhão | Se o eval mostrar que o Sonnet erra a escolha de alavanca ou a redação | Só a variável de ambiente. Custa cerca de 2x por execução |
| LLM barato | **Claude Haiku 5.5** (`claude-haiku-5-5`): US$ 0,10 de entrada e US$ 0,50 de saída por milhão, até 100 mil tokens de prompt | Para rodar o eval muitas vezes durante o desenvolvimento | Qualidade de uso de ferramenta a medir no próprio eval |
| LLM com camada grátis | **Gemini 3.8 Flash** (`gemini-3.8-flash`): grátis na camada free. Pago: US$ 0,75 de entrada e US$ 3,75 de saída até 31/12/2026, dobrando em 01/01/2027. [Fonte][gemini] | Só se não der para pôr crédito na Anthropic | **Na camada grátis, o conteúdo é usado para melhorar produtos do Google**, o que piora a história de LGPD. Os limites por minuto e por dia da camada grátis não aparecem na página; ficam no painel do AI Studio: **não confirmados**. Outro SDK |
| LLM | **OpenAI `gpt-6.2-sol`**: US$ 2 de entrada e US$ 10 de saída por milhão, o mesmo preço do Sonnet 5.5. Sem camada grátis na API. [Fonte][openai] | Se a Ana preferir | Outro SDK e outra forma de definir ferramenta |
| Interface | CSS Modules com os tokens, sem Tailwind | Se o shadcn atrapalhar | Mais CSS escrito à mão |
| Material | `@react-pdf/renderer` para gerar PDF de verdade | Se a impressão pelo navegador sair feia | Uma dependência a mais e layout próprio de PDF |

---

## 4. Estrutura de pastas e setup

### 4.1 Pastas

```
casa-cheia/
├─ app/
│  ├─ page.tsx                    # entrada: escolher restaurante sintético ou criar perfil
│  ├─ perfil/page.tsx             # passo 1: turnos, ocupação, dias do benefício
│  ├─ resultado/[id]/page.tsx     # passo 2: leitura, evidência, três grupos de check-in
│  ├─ recomendacao/[id]/page.tsx  # passo 3: 1 ou 2 alavancas, com números do motor
│  ├─ material/[id]/page.tsx      # passo 4: cartaz com QR, frase do garçom, prévia da cartela
│  └─ api/
│     ├─ recomendar/route.ts      # laço do agente + trava + reserva
│     └─ extrair-foto/route.ts    # visão: só totais, imagem descartada
├─ lib/
│  ├─ motor/                      # puro, sem I/O: did.ts, intervalo.ts, evidencia.ts, margem.ts, simular.ts
│  ├─ agente/                     # catalogo.ts, ferramentas.ts, prompt.ts, executar.ts, reserva.ts
│  ├─ trava/numeros.ts
│  ├─ visao/extrair.ts, schema.ts
│  ├─ privacidade/                # filtro.ts (CPF, telefone, e-mail), supressao.ts (K mínimo)
│  ├─ uso/limite.ts               # limite por IP e teto diário
│  └─ db/schema.ts, client.ts     # tabelas do §9 do escopo + uso_api
├─ styles/tokens.css              # --cc-* a partir dos --ifdl-* públicos
├─ scripts/
│  ├─ gerar-sinteticos.ts         # 10 restaurantes, 12 semanas, seed fixa, efeito plantado
│  ├─ semear-banco.ts
│  └─ avaliar.ts                  # E1 a E6, sai com código ≠ 0 se falhar
├─ evals/casos/                   # injeção de prompt, foto com nome e CPF falsos
├─ test/                          # Vitest: motor, trava, catálogo
├─ drizzle/                       # migrations
└─ .env.local                     # nunca vai para o git
```

### 4.2 Setup, em ordem

Nada global: tudo por `npx` ou dentro do projeto. As contas, a Ana cria.

1. `npx create-next-app@latest casa-cheia --ts --tailwind --app --eslint`. Antes de escrever código de rota, o Claude Code lê o guia da versão instalada, em `node_modules/next/dist/docs/`.
2. `git init` e um repositório no GitHub.
3. `npm i @anthropic-ai/sdk zod drizzle-orm @neondatabase/serverless qrcode` e `npm i -D drizzle-kit tsx vitest @types/qrcode @electric-sql/pglite`.
4. `npx shadcn@latest init` e o `styles/tokens.css` ligado ao tema.
5. **Deploy vazio primeiro.** Importar o repositório na Vercel, no Hobby, e conferir que a URL abre. Assim o risco de deploy morre na primeira hora.
6. Na Vercel, em Storage, instalar a **Neon** pelo Marketplace e conferir que `DATABASE_URL` apareceu nas variáveis do projeto.
7. No Console da Anthropic, criar o **workspace `casa-cheia-demo`**, pôr o limite de gasto mensal dele (seção 5) e criar a chave **dentro desse workspace**.
8. Pôr `ANTHROPIC_API_KEY` e `MODELO_AGENTE=claude-sonnet-5-5` nas variáveis da Vercel, em Production e Preview. Depois, `npx vercel env pull .env.local`.
9. `npx drizzle-kit generate` e `npx drizzle-kit migrate`.
10. `npm run gerar -- --seed 42` e `npm run semear`.
11. Push e conferir o fluxo inteiro na URL pública, numa aba anônima.

### 4.3 Testes locais para o TDD

Dá para fazer o ciclo vermelho, verde e refatorar inteiro nesta máquina, sem Docker e **sem gastar crédito da API**. A regra que garante isso: nenhum teste do `npm test` chama o LLM de verdade.

| Camada | O que o teste prova | Como roda | Custo |
|---|---|---|---|
| Motor (`lib/motor`) | Diferença em diferenças, intervalo, nível de evidência, margem, canibalização e rateio da cartela, com números calculados à mão no próprio teste | Vitest, função pura | Zero, milissegundos |
| Gerador | Com a mesma seed, sai o mesmo dado. O efeito plantado aparece no dado | Vitest | Zero |
| Recuperação do efeito (E1) | O motor recupera o efeito plantado em 9 de 10 restaurantes | Vitest sobre o gerador. O E1 não precisa do LLM | Zero |
| Trava de números | Barra número inventado e aceita número do motor, inclusive em `R$ 1.234,56`, `12%` e com arredondamento | Vitest, função pura | Zero |
| Catálogo | O schema recusa alavanca fora de A1 a A6 | Vitest sobre o schema Zod | Zero |
| Laço do agente | Ordem das ferramentas, segunda tentativa quando a trava barra, texto de reserva quando a API devolve 400 ou 429 | Vitest com um **cliente falso** do LLM, que devolve respostas gravadas. O agente recebe o cliente por parâmetro, e assim o teste injeta o falso | Zero |
| Banco | Migration aplica, consulta de leitura e limite de uso por IP | Vitest com **PGlite**, um Postgres que roda dentro do processo, pelo pacote `@electric-sql/pglite` e o driver `drizzle-orm/pglite`. Se der problema, a saída é uma branch `teste` da Neon | Zero |
| Anonimização | Ver a seção 7.1 | Vitest | Zero |
| Comportamento real do modelo (E2 a E6) | O modelo de verdade respeita a trava, o catálogo, a injeção e a foto | `npm run avaliar`, **fora** do `npm test` e rodado de propósito | Gasta crédito: cerca de US$ 0,10 por rodada no Haiku |

**Para o TDD do Claude Code funcionar bem:**
- O `npm test` não pode ter rede nem chave. Se `ANTHROPIC_API_KEY` estiver definida durante o teste, o cliente falso continua sendo o usado.
- O teste nasce com o número esperado escrito à mão: "3 clientes a mais × R$ 60 × (1 − 0,35) − R$ 40 = R$ 77". Teste que recalcula do jeito que o código calcula passa sempre e não prova nada.
- O `vitest --watch` roda enquanto o Claude Code escreve, e cada função do motor só entra com o teste vermelho antes.

**PGlite com Drizzle:** o pacote e o driver existem, mas não testei essa combinação, e a compatibilidade com a versão que for instalada está **não confirmada**. É a primeira coisa a provar no bloco 3 do plano. Se falhar em 20 minutos, o teste de banco vai para a branch `teste` da Neon.

**E o Docker da outra máquina?** Daria um Postgres local mais fiel, mas não compensa. O PGlite roda aqui, dentro do teste. Trocar de máquina custa clonar, instalar, refazer as variáveis e abrir uma sessão do Claude Code sem o contexto desta, com 2,5 dias de prazo. O Docker só volta à mesa se o PGlite **e** a Neon falharem.

---

## 5. Custo da demo e proteção da chave

### 5.1 Quanto custa

Estimativa minha, a partir dos preços oficiais e de um tamanho suposto de prompt. Não é medição. Os números reais saem do campo `usage` das respostas, e o script de avaliação deve somá-los.

Suposições:
- Uma recomendação usa 3 ou 4 voltas de ferramenta, cerca de **30 mil tokens de entrada** somados e **3,5 mil de saída**, contando o raciocínio do modelo.
- Uma foto de celular é reduzida a 2.576 px no lado maior, o que dá até **4.784 tokens**, mais 300 de saída.

| Uso | Sonnet 5.5 | Opus 5.5 | Haiku 5.5 |
|---|---|---|---|
| 1 recomendação | ≈ US$ 0,10 | ≈ US$ 0,19 | ≈ US$ 0,005 |
| 1 foto lida | ≈ US$ 0,013 | ≈ US$ 0,025 | ≈ US$ 0,0006 |
| **Sessão com a banca:** 10 recomendações + 5 fotos | **≈ US$ 1,10** | ≈ US$ 2,05 | ≈ US$ 0,05 |
| 1 rodada de eval: 10 restaurantes + 5 injeções + 3 fotos ≈ 18 chamadas | ≈ US$ 1,90 | ≈ US$ 3,60 | ≈ US$ 0,10 |
| Desenvolvimento: ≈ 15 rodadas de eval + 150 testes manuais | ≈ US$ 45 | ≈ US$ 85 | ≈ US$ 2,50 |

O cache dos tokens de sistema e de ferramentas, com `cache_control`, derruba a parte repetida da entrada para US$ 0,10 por milhão no Sonnet 5.5. As contas acima não descontam o cache, então são o teto.

**Sugestão.** Comprar **US$ 15**: US$ 10 para desenvolver e avaliar, e US$ 5 de uso pela banca e por quem abrir o link depois. É dólar, não real: o cartão internacional cobra no câmbio do dia, mais o IOF. Desenvolver e rodar o eval no **Haiku 5.5**, e rodar o eval final nos três modelos, Haiku, Sonnet e Opus. O modelo da demo sai desse resultado, e isso vira uma linha do slide: "escolhi o modelo pelo eval, não pelo nome".

Conta, com o Haiku no desenvolvimento: desenvolvimento ≈ US$ 2,50, eval final nos três modelos ≈ US$ 5,60, sessão com a banca ≈ US$ 1,10. Total ≈ US$ 9. A sugestão anterior, de US$ 25, supunha desenvolver no Sonnet.

### 5.1.1 Cobra fixo ou cobra a mais?

**É pré-pago e não cobra a mais.** O uso é descontado do crédito comprado antes. Quando o crédito acaba, as chamadas param até entrar mais. Só é cobrado o pedido que deu certo. O crédito vence em 1 ano e não é reembolsável. Existe uma **recarga automática** opcional, ligada na página de Billing. Se ela vem ligada por padrão na Anthropic: **não confirmado**. Deixar desligada. [Fonte][a-billing]

**Não há mensalidade.** A assinatura do Claude que roda o Claude Code é outra conta, e não inclui crédito de API.

### 5.1.2 Gemini ou GPT sairiam mais baratos?

Não de um jeito que mude a decisão. Os três cobram igual: pré-pago, mínimo de US$ 5 a 10, crédito que vence em 12 meses.

| | Claude | OpenAI | Gemini |
|---|---|---|---|
| Modelo barato | Haiku 5.5: US$ 0,10 / 0,50 por milhão | `gpt-6-luna`: US$ 0,10 / 0,50 | Flash: US$ 0,75 / 3,75 até 31/12/2026, depois US$ 1,50 / 7,50; Flash-Lite: US$ 0,30 / 2,50 |
| Modelo do meio | Sonnet 5.5: US$ 2 / 10 | `gpt-6.2-sol`: US$ 2 / 10 | Pro preview: US$ 2 / 12 |
| Grátis | Não | Não | Sim, mas o conteúdo pode ser usado para melhorar produtos do Google, e os limites da camada grátis não estão publicados na página |
| Cobrança | Pré-paga; recarga automática opcional | Pré-paga; **recarga automática vem ligada** na configuração, e o saldo pode ficar um pouco negativo antes de parar. [Fonte][o-billing] | Pré-paga, mínimo de US$ 10, migrando do pós-pago desde 23/03/2026. O teto de gasto do projeto tem **cerca de 10 minutos de atraso**, e o excesso nesse intervalo é cobrado. [Fonte][g-billing] |

**Por que ficar no Claude:**
- **Preço.** O Haiku 5.5 é o mais barato da tabela e custa igual ao `gpt-6-luna`. O Sonnet custa igual ao `gpt-6.2-sol`. A diferença de custo entre provedores, no tamanho deste projeto, é de poucos dólares.
- **Camada grátis do Gemini.** É o único jeito de gastar zero, mas tem dois problemas. Mandar foto de caixa para um serviço que usa o conteúdo para treinar contradiz a história de LGPD do slide. E um limite de requisição desconhecido pode responder 429 na frente da banca.
- **Ferramentas.** O Claude Code escreve o código do SDK da Anthropic com menos erro, porque tem a documentação dele à mão nesta máquina.
- **Uma chave.** Um provedor para agente e visão é uma política de dados e um limite de gasto para explicar.

O Gemini só vence se não for possível pôr nenhum crédito. Nesse caso, ele é a alternativa do §3, com fotos sintéticas e o aviso no slide.

### 5.1.3 Com o Haiku fica funcional? Quanto uso cabe?

**Funcional, sim, pela arquitetura.** Quem calcula é o motor. O catálogo é um enum, e a trava barra número inventado. O que o modelo decide é só a escolha entre alavancas e a redação. Um modelo mais fraco erra mais a trava, e o resultado é mais texto de reserva, não número errado. A qualidade do Haiku em ferramentas e em leitura de foto **só o eval mede**. Se ele perder do Sonnet no E1 a E6, a demo usa o Sonnet e o desenvolvimento continua no Haiku.

**Cobrança a mais.** Com a recarga automática desligada, o crédito para quando acaba, segundo o artigo de suporte. Se o saldo pode ficar um pouco negativo antes de parar, como acontece na OpenAI: **não confirmado** para a Anthropic. Ou seja: o pior caso conhecido é perder o crédito não usado, que não tem reembolso, mais o IOF do cartão.

**Quanto uso cabe.** São estimativas, a partir da seção 5.1, sobre os US$ 5 que sobram depois do desenvolvimento e do eval:

| Modelo em produção | Custo por recomendação | Recomendações com US$ 5 |
|---|---|---|
| Haiku 5.5 | ≈ US$ 0,005 | ≈ 1.000 |
| Sonnet 5.5 | ≈ US$ 0,10 | ≈ 50 |

**Quando o crédito acaba, o app não para.** As recomendações dos 10 restaurantes sintéticos ficam pré-calculadas no banco e não gastam nada ao abrir. O caso novo cai no texto de reserva, e a foto vira campo digitado. O que se perde é só a redação pelo modelo. Um robô também não drena o crédito, porque há limite por IP e teto global diário (seção 5.2).

### 5.1.4 A decisão: Haiku em produção, Sonnet só na avaliação

Decidida em 05/12/2026, depois de saber que a sessão com a banca cai na semana seguinte à entrega, sem data marcada ainda.

**O que a data aberta muda.** O link fica no ar por tempo indeterminado e não é tocado depois de 07/12. O custo deixa de ser um evento e vira uma taxa por dia. Nessa conta a foto nunca foi o problema; o problema é o modelo que atende o link:

| Uso do link | Haiku 5.5 | Sonnet 5.5 |
|---|---|---|
| 10 casos novos por dia, por 14 dias | US$ 0,67 | US$ 13,30 |
| 10 casos novos por dia, por 30 dias | US$ 1,43 | US$ 28,50 |
| No teto de 150 chamadas por dia | US$ 0,71 por dia | US$ 14,25 por dia |

Trinta dias de link aberto em Sonnet custam mais do que todo o desenvolvimento. Em Haiku, custam menos do que uma rodada de eval. **O Haiku atende a produção. O Sonnet aparece só na avaliação final.** Se o eval mostrar que o Haiku não segura a trava ou o catálogo, a decisão é revista **antes** do deploy, não depois, porque depois do dia 7 não há depois.

**Crédito.** US$ 15 pré-pagos, recarga automática desligada, limite de gasto do workspace em US$ 7. Com a recarga desligada, o pior caso é o crédito acabar, e o app continua de pé (5.1.3). A compra é da Ana; o agente não põe cartão em lugar nenhum.

**A avaliação final roda contra o link no ar, não contra esta máquina.** O teste local prova o código; o link prova a entrega. Só no deploy aparecem a variável de ambiente que faltou, o tempo da função na Vercel, o Postgres acordando frio depois de dias sem tráfego, o corpo de 4,5 MB e o limite por IP visto de fora. O `npm run avaliar` aponta para a URL pública, e é o resultado dessa rodada que vai para o slide.

**O dia 7 é o congelamento.** Depois dele nada é tocado, então tudo que protege o link tem de estar ligado antes: limite do workspace, teto diário, limite por IP, as recomendações dos 10 restaurantes pré-calculadas e gravadas no banco, e o texto de reserva testado de verdade. O último teste antes de enviar é esse: desligar a chave de propósito e conferir que o fluxo inteiro ainda roda do começo ao fim.

### 5.2 Como proteger a chave e o crédito

| Camada | O que fazer |
|---|---|
| Chave | Só em variável de ambiente do servidor. Nunca com prefixo `NEXT_PUBLIC_`, nunca no repositório. O `.env*` vai no `.gitignore` desde o primeiro commit. O navegador só fala com `/api/*` |
| Workspace | Chave criada num workspace próprio, com **limite de gasto mensal**, por exemplo US$ 7, abaixo do crédito, para sempre sobrar saldo para a sessão com a banca. Ao bater o limite, a API devolve **400**, com a mensagem "You have reached your specified workspace API usage limits". O teto da faixa Start é US$ 500 por mês. [Fonte][a-rate] |
| App | Limite por IP, guardado como hash na tabela `uso_api` (por exemplo, 10 recomendações por dia), mais um **teto global diário**, por exemplo 150 chamadas. Ao passar do teto, o app mostra a recomendação de reserva com o aviso "modo demonstração" |
| Requisição | `max_tokens` baixo, por exemplo 4.000; no máximo 5 voltas de ferramenta; esforço `low` ou `medium`. A foto é reduzida no navegador para ≤ 2.000 px e ≤ 1,5 MB antes de subir, por causa do corpo de 4,5 MB da Vercel |
| Erro | Tratar 400 de limite, 429 e falha de rede com a mesma saída: o texto de reserva, montado pelo motor. A banca sempre vê o fluxo do começo ao fim |
| Foto sem crédito | Se a visão falhar, o mesmo formulário aceita os totais digitados. A leitura da foto é atalho, não passagem obrigatória |
| Recusa do modelo | Ligar `fallbacks: "default"`, com o beta `server-side-fallback-2026-07-01`, para o pedido recusado cair num modelo reserva. E checar `stop_reason` antes de ler a resposta |
| API do Sonnet 5.5 | `tool_choice` forçado (`any` ou `tool`) devolve 400. Usar `auto` com `strict: true` nas ferramentas e pedir a ferramenta no prompt |

---

## 6. Plano de construção até segunda, 07/12

Hoje é sábado, 05/12, à tarde. São cerca de 23 horas úteis, com uma pessoa e o Claude Code. A ordem põe primeiro o que é avaliado e o que não pode quebrar.

| Bloco | Quando | Horas | Entrega | Pronto quando |
|---|---|---|---|---|
| 1. Esqueleto no ar | Sáb, tarde | 1,5 | Passos 1 a 8 do setup, página vazia com tokens e rodapé | A URL pública abre |
| 2. Motor + gerador | Sáb, noite | 4 | `lib/motor`, `gerar-sinteticos.ts` com efeito plantado, Vitest | **E1 passa em 9 de 10** na linha de comando |
| 3. Banco + telas de leitura | Dom, manhã | 4 | Schema, seed, Perfil → Resultado, nível básico e completo, nível de evidência | Os 10 restaurantes sintéticos navegáveis na URL |
| 4. Agente + trava + catálogo | Dom, tarde | 4 | 4 ferramentas, schema com enum A1 a A6, trava, texto de reserva, limites de uso | A recomendação aparece na URL; a trava barra um número plantado à mão |
| 5. Entrada + material + eval | Dom, noite | 2 | Grade do dia e arquivo de números; cartaz com QR e frase do garçom; `avaliar.ts` com E2 a E6 | `npm run avaliar` verde e um mês de contagem entrando pelos dois caminhos |
| 6. Endurecer e congelar | Seg, manhã | 3 | Limite por IP, teto diário, limite do workspace, recomendações pré-calculadas, **avaliação final contra a URL pública**, congelar o deploy com uma tag, slide | Fluxo completo numa aba anônima, duas vezes seguidas, e de novo com a chave desligada de propósito |
| Folga | — | ≈ 6,5 | Imprevistos, e a margem que o corte das fotos devolveu | — |

**O que cortar se atrasar**, nesta ordem. O primeiro item é o mais barato de perder:

1. ~~Foto do **cardápio**.~~ **Cortada em 05/12**, para caber o sorteio de turnos e o cartão de ação. ~~Foto do **fechamento do caixa**.~~ **Cortada em 05/12, no fim do dia**, pela §5 do escopo: era o único caminho por onde dado pessoal podia chegar ao modelo. Não há imagem nenhuma no MVP; o ticket, o CMV e as contagens são digitados ou vêm de arquivo. Isso devolveu cerca de 5 horas, que viraram folga, e fechou o Gargalo 8 e a decisão de visão × OCR. A partir daqui, o próximo corte é o item 2.
2. Lembrete do fim da isenção, o passo 6. Vira um parágrafo fixo no resultado.
3. Prévia de como o cliente vê a cartela.
4. Ciclo semanal com histórico. Fica uma entrada de semana, sobre os dados sintéticos.
5. E5 e E6 automáticos. Viram casos rodados à mão e mostrados no slide.

**Não se corta:** motor com nível de evidência, trava de números, catálogo fechado, texto de reserva, limite de gasto e URL pública funcionando sem a Ana.

---

## 7. Riscos técnicos e mitigação

| Risco | O que pode acontecer | Mitigação |
|---|---|---|
| **Chave exposta** | Chave no bundle do navegador ou no git; alguém gasta o crédito | Chave só no servidor e num workspace com limite de gasto próprio. `.gitignore` antes do primeiro commit. Antes de entregar, `git grep sk-ant` no histórico. Se vazar, revogar no Console e trocar a variável na Vercel |
| **Cold start na demo** | A primeira tela demora | A Vercel pré-aquece as funções em produção, e o Neon acorda em centenas de ms. Abrir a URL 5 min antes. Por isso Render e Supabase pausado ficaram fora |
| **Limite de crédito** | O limite estoura no meio da demo, ou a URL pública é usada depois da entrega | Teto diário no app, limite no workspace e texto de reserva quando a API responde 400 ou 429. Antes da sessão, olhar o gasto no Console. Saldo de crédito sobrando para a sessão |
| **LGPD na foto de caixa** | A banca sobe uma foto real com nome, CPF ou telefone | A imagem vive só na memória da função, nunca vai para Blob nem banco. O prompt de visão pede só os totais numéricos. Antes de gravar, um filtro determinístico recusa campo com padrão de CPF, telefone ou nome. A tela pede "só a página de totais" e oferece **fotos de exemplo sintéticas**. O E6 prova o filtro. Não usar LLM em camada grátis que treina com o conteúdo. A política de retenção de dados da API da Anthropic não foi conferida aqui: **conferir antes do slide** |
| **Quebra no deploy** | Um push de segunda de manhã quebra a URL | Cada mudança passa por um preview antes de produção. `npm run build` e `npm run avaliar` antes de promover. Tag `demo-07-12` no último deploy bom, e a Vercel permite voltar a produção para um deploy anterior. Se isso está no Hobby: **não confirmado**. Nada vai para produção nas 2 horas antes da sessão |
| **Mudança ao vivo pedida pela banca** | Alterar algo na frente deles e quebrar | Fazer numa branch, mostrar a URL do preview e não tocar em produção |
| **Laço do agente lento** | 3 ou 4 voltas de ferramenta somam 20 a 40 s | Estado de carregamento com as etapas ("calculando margem", "simulando"). Pré-calcular e guardar a recomendação dos 10 restaurantes sintéticos; ao vivo, rodar só um caso novo |

### 7.1 Arquitetura para testar a anonimização

A privacidade é garantida pela forma do dado, não pela promessa do prompt. Cada barreira é uma função ou um schema, então cada uma tem teste no `npm test`, sem custo de API.

```
foto ──► [1] redução no navegador ──► [2] visão: schema só numérico ──► [3] filtro de padrões ──► [4] confirmação do dono ──► [5] banco: só agregados
                                                                                                              │
check-ins ──► [6] supressão de grupo pequeno ──────────────────────────────────────────────────────────────┘
                                                                                                              ▼
                                                                             [7] montagem do prompt do agente ──► LLM
```

| Barreira | Onde | Teste local (Vitest, sem API) |
|---|---|---|
| 1. A imagem não fica | `app/api/extrair-foto`: a imagem vive só na memória da função | O teste chama a rota com um cliente falso e confere que nada foi gravado em banco nem em arquivo |
| 2. O schema da visão só aceita números | `lib/visao/schema.ts`: `total_clientes`, `ticket_medio`, `confianca`, com `.strict()`, sem campo de texto livre | Um objeto com `nome` ou `cpf` a mais é recusado pelo schema |
| 3. O filtro de padrões | `lib/privacidade/filtro.ts`: regex de CPF, CNPJ, telefone, e-mail e cartão | Casos com **CPF falso válido** gerado no teste, telefone com e sem DDD, e-mail. Precisa recusar todos e deixar passar `R$ 1.234,56` e `142 clientes` |
| 4. O dono confirma | Tela de confirmação | Teste de componente: nada é gravado sem o clique |
| 5. O banco só tem agregado | `lib/db/schema.ts`: `checkin_agregado` com contagens, sem coluna de cliente | Um teste lê o schema do Drizzle e falha se aparecer coluna com nome de `cpf`, `telefone`, `email`, `nome_cliente` ou `id_usuario` |
| 6. Grupo pequeno é suprimido | `lib/privacidade/supressao.ts`: contagem abaixo de `K_MINIMO` vira "menos de K" | Grupo com 2 check-ins não aparece como número. O valor de K é decisão jurídica do iFood, então fica numa constante com comentário, e o teste usa a constante |
| 7. O prompt não leva dado pessoal | `lib/agente/prompt.ts` monta o prompt só a partir da `leitura` do motor | O cliente falso do LLM **grava tudo o que recebeu**. O teste passa texto livre do dono com nome e CPF e confere, com o filtro da barreira 3, que nenhum padrão pessoal chegou ao prompt. É o E6 sem gastar API |
| IP do limite de uso | `lib/uso/limite.ts` guarda o hash do IP com sal, nunca o IP | O teste confere que o valor gravado não contém o IP |

**O que só o eval com o modelo real prova** (`npm run avaliar`): que a visão, diante de uma foto sintética com nome e CPF falsos, devolve só os totais. As fotos de teste ficam em `evals/casos/`, feitas à mão com dados inventados. Nunca usar foto de comprovante real, nem do próprio caixa.

**Limite honesto para o slide:** nome próprio em texto livre não se pega por regex com segurança. Por isso a defesa principal é o schema só numérico (barreira 2) e o prompt montado só do motor (barreira 7), e não o filtro de padrões.

---

## 8. Uma frase por escolha, para o slide "APIs e ferramentas"

- **Next.js + TypeScript:** uma linguagem do formulário ao motor, então a conta que a tela mostra é a mesma que o eval testa.
- **Vercel Hobby:** deploy a cada push, um preview por mudança e 300 s por função, o que cabe no laço do agente.
- **Neon Postgres + Drizzle:** Postgres grátis sem cartão, que dorme sem custo e acorda em milissegundos.
- **Claude Haiku 5.5 em produção, Sonnet 5.5 só na avaliação, pela API da Anthropic:** escolhido por conta, não por nome — trinta dias de link aberto custam US$ 1,43 em Haiku e US$ 28,50 em Sonnet (§5.1.4). Com ferramentas para calcular e nunca para inventar.
- **Trava determinística:** número que não saiu do motor não chega à tela.
- **Catálogo como enum no schema:** o modelo não consegue recomendar fora das 6 alavancas.
- **Servidor MCP com três ferramentas de leitura:** o número sai do produto sem sair do controle. Qualquer agente pergunta; nenhum inventa o número nem mexe no restaurante.
- **Nenhum MCP de construção:** o oficial do Postgres está arquivado e sem garantia de segurança; os demais são redundantes com as ferramentas que o agente já tem. É escolha medida, não lista que faltou.
- **Tokens públicos do iFood, sem logo:** parece da casa, mas é protótipo de case.
- **Gerador com seed + `npm run avaliar`:** o efeito plantado é conhecido, então dá para provar que o motor o recupera.

**Revogado em 05/12/2026, não use no slide:** a linha "Visão do Claude: a foto vira 2 números" saiu com o corte das fotos (§13 do escopo), e a linha de Sonnet em produção saiu com a §5.1.4. A tabela de riscos da §7 também ainda traz a linha "LGPD na foto de caixa", que perdeu objeto pelo mesmo corte.

---

## 9. O que outros candidatos publicaram

Busca no GitHub por "comer fora" em 05/12/2026. Li só os arquivos de dependência e a raiz de cada repositório. Não li o código nem abri os sites.

| Repositório | Interface e back-end | LLM | Banco | Deploy | O que chama atenção |
|---|---|---|---|---|---|
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | Next.js + TS | Gemini (`@google/genai`) | Supabase | Vercel | Vitest, QR, gráficos |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | Next.js + TS | Claude (`@anthropic-ai/sdk`) | Supabase | Vercel | Pasta `evals/` |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | Next.js + TS | Vercel AI SDK + OpenRouter | Postgres + Drizzle | Docker; destino não identificado | **Mesmo tema do salão.** Langfuse para rastrear o LLM, OCR local com `tesseract.js`, Playwright com teste de acessibilidade |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | Vite + React | OpenRouter | Não identificado | Cloudflare Workers | Playwright e Husky |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | Python, Streamlit | Gemini (`google-genai`) | Postgres/Supabase | Não identificado | LangSmith para rastrear o LLM |
| [terceiro/repositorio](https://github.com/terceiro/repositorio) | FastAPI + React | Claude (`anthropic`) | Postgres | Render Free (API) + Vercel | Limite de requisição com `slowapi` |

**O que isso diz sobre a stack recomendada:**
- Next.js + TS + Vercel é o caminho da maioria. Não diferencia, mas também não arrisca.
- Ninguém dos seis usa Neon. Supabase aparece em três.
- Dois rastreiam as chamadas do LLM (Langfuse e LangSmith). A Casa Cheia mede pelo eval. Rastreamento seria um extra, não está no escopo.
- Sem foto no MVP, a comparação entre mandar a imagem ao LLM e usar OCR local perdeu objeto. Fica para Escalabilidade, junto com a anonimização no aparelho.
- O `repositorio-de-terceiro` está no Render Free, que dorme após 15 minutos e leva cerca de um minuto para acordar, como mostra a seção 3.

---

## 10. Fontes, todas acessadas em 05/12/2026

- [v-lim]: Vercel, *Functions Limits*, atualizada em 24/08/2026. https://vercel.com/docs/functions/limitations
- [v-hobby]: Vercel, *Hobby Plan*, atualizada em 12/11/2026. https://vercel.com/docs/plans/hobby
- [v-terms]: Vercel, *Terms of Service*, cláusula do Hobby para uso pessoal ou não comercial. https://vercel.com/terms. O guia de uso justo é https://vercel.com/docs/limits/fair-use-guidelines
- [v-fluid]: Vercel, *Fluid compute*, atualizada em 24/08/2026. https://vercel.com/docs/fluid-compute
- [neon]: Neon, *Pricing*. https://neon.com/pricing
- [neon-mkt]: Vercel Marketplace, Neon. https://vercel.com/marketplace/neon
- [supabase]: Supabase, *Pricing*. https://supabase.com/pricing
- [turso]: Turso, *Pricing*. https://turso.tech/pricing
- [railway]: Railway, *Pricing*. https://railway.com/pricing
- [render]: Render, *Free instances*. https://render.com/docs/free
- [netlify-fn]: Netlify, *Configuration for functions*. https://docs.netlify.com/build/functions/configuration/
- [netlify-price]: Netlify, *Pricing*. https://www.netlify.com/pricing/
- [a-price]: Anthropic, *Pricing*. https://platform.claude.com/docs/en/about-claude/pricing
- [a-rate]: Anthropic, *Rate limits*, que inclui os limites de gasto e de workspace. https://platform.claude.com/docs/en/api/rate-limits
- [a-vision]: Anthropic, *Vision*. https://platform.claude.com/docs/en/build-with-claude/vision
- [gemini]: Google AI Studio, *Pricing*. https://aistudio.google.com/docs/pricing. Os limites da camada grátis ficam em https://aistudio.google.com/docs/rate-limits
- [openai]: OpenAI, *API pricing*. https://developers.openai.com/api/docs/pricing
- [a-billing]: Anthropic Support, cobrança pré-paga da API, via busca em 05/12/2026. https://support.claude.com/en/articles/8977456
- [o-billing]: OpenAI Help, *Setting up and managing prepaid API billing*, via busca. https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing
- [g-billing]: Google, *Gemini API billing*, via busca. https://ai.google.dev/gemini-api/docs/billing
- [gh-ifood]: GitHub, organização iFood. https://github.com/ifood. Conferido pela API do GitHub; a busca no npm por `scope:ifood` devolveu 0 pacotes.
- Tokens `--ifdl-*`: CSS público de https://parceiros.ifood.com.br/, arquivo `/_next/static/css/4a7dbb02b4ddb268.css`, lido em 05/12/2026. O site pode mudar o arquivo a qualquer deploy.

[v-lim]: https://vercel.com/docs/functions/limitations
[v-hobby]: https://vercel.com/docs/plans/hobby
[v-terms]: https://vercel.com/terms
[v-fluid]: https://vercel.com/docs/fluid-compute
[neon]: https://neon.com/pricing
[neon-mkt]: https://vercel.com/marketplace/neon
[supabase]: https://supabase.com/pricing
[turso]: https://turso.tech/pricing
[railway]: https://railway.com/pricing
[render]: https://render.com/docs/free
[netlify-fn]: https://docs.netlify.com/build/functions/configuration/
[netlify-price]: https://www.netlify.com/pricing/
[a-price]: https://platform.claude.com/docs/en/about-claude/pricing
[a-rate]: https://platform.claude.com/docs/en/api/rate-limits
[a-vision]: https://platform.claude.com/docs/en/build-with-claude/vision
[gemini]: https://aistudio.google.com/docs/pricing
[openai]: https://developers.openai.com/api/docs/pricing
[gh-ifood]: https://github.com/ifood
[a-billing]: https://support.claude.com/en/articles/8977456
[o-billing]: https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing
[g-billing]: https://ai.google.dev/gemini-api/docs/billing
