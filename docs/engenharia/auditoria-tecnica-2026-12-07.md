# Auditoria técnica do Casa Cheia — 07/12/2026

ETAPA A do pedido de auditoria end-to-end. Este documento é diagnóstico, não mudança de código:
mapeia a arquitetura real, separa o que está provado do que está escrito, e lista as prioridades.

## Como isto foi medido

Toda afirmação daqui saiu de um comando ou de um arquivo, nomeados em cada linha.

| O que | Como |
|---|---|
| Código auditado | `origin/develop` em `e2cff54`, num worktree limpo (`cc-auditoria`), com `npm install` próprio |
| Suíte | `npm test` — **738 testes em 53 arquivos, todos verdes, 26,5 s** |
| Lint | `npm run lint` — **0 erros, 1 aviso** |
| Build | `npm run build` (Next 16.5, Turbopack) — **verde**, com o TypeScript |
| Produção | `https://casa-cheia-ebon.vercel.app` aberto no navegador: entrada e `/casa/cantina-do-bairro` carregam do banco, **nenhum erro de console** |
| Branches e PRs | `git for-each-ref`, `gh pr list` |

**Medido depois, com o conector da Vercel ligado (07/12, à tarde):** as variáveis de ambiente do
projeto `casa-cheia` e as datas dos deploys de produção. Isso fechou o achado **A1**, que era o mais
grave da lista, e abriu o **D4**.

**O que continua sem medição:** os logs de execução além de uma hora — o plano Hobby não os retém — e
o painel do provedor do modelo (limite de gasto, recarga automática), que não fica na Vercel.

## 1. A arquitetura real

```
Navegador (link público, sem login)
  │
  ├─ Telas (app/, componentes/) ── leitura ──▶ lib/db/fonte.ts ─▶ Neon  (sem DATABASE_URL: cai na fixture de mocks/)
  │
  └─ Server Actions (app/acoes-do-dono.ts, app/acoes-da-entrada.ts)
        │
        └─▶ lib/privacidade/limite-do-link.ts ─▶ guarda-escrita.ts   (TODA escrita passa aqui)
              │ liberada
              ├─▶ lib/db/decisao.ts | avaliacao.ts        (aprovar, ajustar, recusar, avaliar, recomeçar)
              └─▶ lib/db/cadastro.ts ─▶ executarAgente(entrada, cliente)   ← a ÚNICA chamada de LLM em produção
                                              │
Fora da tela (scripts/, tsx)                  │
  pre-calcular.ts  --modelo --juiz --escrever ─┤
  avaliar-textos.ts                            ├─▶ lib/agente/agente.ts
  eval-ia.ts                                   │      esquema ─▶ trava de números ─▶ fichas ─▶ revisor ─▶ [juiz]
  medir-escritor.ts (em PR aberto)             │      reprovou tudo ─▶ textoReserva (mesmas travas)
                                               └─▶ lib/db/ai-runs.ts (uma linha por execução)

Motor determinístico (lib/motor/): sem I/O, sem relógio, sem Math.random — conferido por grep
```

**Os dois agentes, como estão de fato:**

| Agente | Onde roda | Estado medido |
|---|---|---|
| **Escritor** (o recomendador) | `lib/db/cadastro.ts:106`, só na casa nova criada pelo link. As quatro casas de exemplo são pré-calculadas e servidas do banco | Em produção, atrás do limite de escrita, com 20 s de tempo limite e reserva se falhar |
| **Juiz** | `scripts/pre-calcular.ts`, `scripts/avaliar-textos.ts`, `scripts/eval-ia.ts`. Nenhum caminho de tela o alcança | Só na bancada — **por desenho, não por falta**. `executarAgente` em produção é chamado sem `{ juiz }` |

A separação IA/código está de fato no código, não só no README: quem elege a frente é
`lib/motor/semana.ts`; quem aprova o texto é `LIMITE_DO_JUIZ` em `lib/agente/juiz.ts:145`, calculado
em TypeScript; o modelo só pode **subir** a autonomia para o dono (`lib/agente/humano.ts`), nunca descer.

## 2. Estado por bloco, na classificação pedida

**Implementado e funcional, com prova local:** motor da semana e do controle; banco com 14 tabelas,
migrations reais no PGlite; escritor com as quatro portas, reserva e proveniência; `ai_runs` com
tokens e latência; limite de escrita do link; telas lendo a Neon; E1 de calibragem (mil casas, 87–93%
de cobertura) e E3 de citações (bateria adversária com captura 100% e falso positivo zero).

**Implementado, mas não validado depois da última mudança:** escritor e juiz com o **Gemini**. O
provedor virou Gemini em 07/12 (crédito da Anthropic acabou) e `docs/engenharia/avaliacao-do-texto.md` diz, ele
mesmo, que as notas da tabela não foram refeitas. As notas que existem são do Claude, na v7.

**Só na bancada:** o juiz, como acima.

**Documentado e inexistente (ou parcial):** o dataset de avaliação versionado; o placar de
regressão; a tag de congelamento; as cinco conferências manuais do README (todas com "—"); as
avaliações contra a URL publicada (N10, declarado como `○`).

**Quebrado ou inconsistente:** nada quebrado. As inconsistências são de documento contra código (§4).

## 3. Achados, do mais grave ao menos

### A · Ambiente e produção

**A1 · `SAL_LIMITE_USO` é obrigatória para toda escrita pública e não está em lugar nenhum da
checagem de partida.** **FECHADO em 07/12 quanto à produção, mantido quanto ao código.** No ambiente
de produção do projeto `casa-cheia` a variável existe desde 06/12 18:52 UTC, a `GEMINI_API_KEY` desde
07/12 08:00 UTC, e o deploy que está no ar (`main` d662175) é de 07/12 08:10 UTC — posterior às duas.
`get_runtime_errors` não acusa nenhum erro de execução nas últimas 24 horas. O risco de "link no ar
com todo botão mudo" não está acontecendo. O que sobra do achado é a fragilidade do código, tratada no
P1: um deploy futuro sem a variável voltaria a subir calado. A descrição original segue abaixo. `lib/privacidade/guarda-escrita.ts:79-82`: sem sal, a escrita é barrada com
`fora_do_ar`, por desenho ("falta de configuração fecha a porta"). `lib/ambiente.ts:28-38` exige
`DATABASE_URL` e `MODELO_AGENTE` e **não** exige o sal. O README §8 diz "três variáveis de ambiente"
e não o cita. `origin/main` — o que está no ar — **já tem o guarda**. Consequência se a variável não
estiver na Vercel: o link abre, lê e navega normalmente, e **todo botão falha calado** (aprovar,
ajustar, recusar, avaliar, recomeçar, cadastrar a sua casa). É o critério "solução funcionando" do
briefing inteiro. Falta ainda a prova de uma escrita de ponta a ponta pelo link: a configuração está
certa e não há erro registrado, mas nenhum clique de gravação foi feito em produção.

**A2 · A chave do provedor também fica fora da checagem, e a falta dela é silenciosa.** **FECHADO.**
A chave entrou no schema de partida, e o `catch` vazio virou três avisos que nomeiam o motivo (sem
modelo, modelo malformado, sem a chave que o modelo pede) — só o nome da variável, nunca o valor. A
descrição original segue abaixo.
`app/acoes-da-entrada.ts:43-51` devolve `null` dentro de um `catch` vazio: sem modelo ou sem chave, a
casa nova nasce com o texto reserva e nada na tela diz isso. É o comportamento desejado (a tela nunca
fica vazia), mas o único rastro é a linha em `ai_runs`.

**A3 · A "camada 1" do teste cobre o provedor que não está em uso.** `vitest.config.mts:17` e
`tests/setup/sem-rede.ts:7` zeram `ANTHROPIC_API_KEY`; o provedor ativo desde 07/12 é o Gemini, e
`GEMINI_API_KEY` não é zerada em nenhum dos dois. A rede continua bloqueada (camada 2), então não há
risco de gasto — o que ficou falso é o invariante escrito, não a proteção.

**A4 · A checagem de partida existia e não rodava.** `lerAmbiente` é citada em 13 lugares do
repositório, e **todos** são `lib/ambiente.ts` ou `tests/ambiente/variaveis.test.ts`. Nenhum arquivo
do app a chama: `lib/agente/config.ts` usa só `EsquemaAmbiente.shape.MODELO_AGENTE`. O comentário no
topo do arquivo diz que ele existe "por um motivo só: o app não pode subir mudo com variável
faltando", e era exatamente isso que acontecia. Esse achado é mais grave que a parte de código do A1,
porque explica por que A1, A2 e qualquer variável futura passam sem aviso: **não havia partida para
falhar.** Medido com `git grep -n lerAmbiente`, e fechado no mesmo PR que este relatório antecede: um
`instrumentation.ts` na raiz chama `lerAmbiente()` em `register`, que o Next roda uma vez por
instância do servidor e antes do primeiro pedido. Provado nos dois sentidos: `npm run build` com o
ambiente vazio continua verde (o `register` não roda no build), e `next start` com o ambiente vazio
responde **500** em vez de servir o link com os botões mudos.

### B · O framework de avaliação (o que o pedido quer e ainda não existe)

**B1 · Não há dataset de avaliação versionado.** `evals/` tem só `.gitkeep`, e o `.gitignore`
exclui `evals/placar.json` e `evals/saidas`. O que faz papel de dataset são as casas sintéticas de
`scripts/gerar-casas.ts` (semente fixa, reproduzível — isso é bom), mas lidas **do banco** por
`scripts/eval-ia.ts:140`: a avaliação não roda sem Neon, e nenhum caso tem id, categoria, severidade
ou versão. Entradas ambíguas, fora de escopo e contraditórias não existem como caso.

**B2 · O juiz não tem gabarito.** `tests/agente/juiz.test.ts` (14 casos) cobre a mecânica — régua,
laço de três tentativas, o juiz não liberar o que a trava barrou, falha do juiz não derrubar o texto,
rastro na observabilidade. Nenhum caso mede o **julgamento**: não há texto de referência com nota
esperada, e portanto não há concordância, precisão, recall de erro crítico, falso positivo nem falso
negativo. Em particular, não há o caso que o pedido nomeia: texto bem escrito que viola restrição.

**B3 · O ruído do juiz é medido, mas não fica.** `scripts/eval-ia.ts:161-174` julga o mesmo texto
três vezes e guarda o maior intervalo. O número aparece no relatório da rodada e em uma frase do
`docs/engenharia/avaliacao-do-texto.md` ("pode variar alguns décimos"); não há valor registrado, série histórica
nem limiar.

**B4 · Nenhum parâmetro de amostragem é fixado.** Os dois clientes montam o corpo da chamada sem
`temperature` nem `top_p` (`lib/agente/cliente.ts:114-125` e `242-253`), e
`tests/agente/cliente.test.ts:63` **trava a ausência** de `temperature`. Para o escritor isso é
defensável; para o juiz é a causa direta da variação entre execuções que o pedido quer corrigir.
Baixar a temperatura do juiz é uma mudança de três linhas — e passa por esse teste, de propósito.

**B5 · Não há baseline de regressão nem critério de bloqueio.** O placar é prosa, com notas de uma
versão de prompt e de um provedor que já mudaram. Nada hoje impede que uma troca de prompt melhore a
média e piore um caso crítico.

### C · Deriva entre documento e código

O README é o que a banca lê. Cada linha abaixo é verificável.

| Onde | O que diz | O que é |
|---|---|---|
| README, abertura e §8 | 720 testes em 52 arquivos | 738 em 53 |
| README, Estado da construção | falta "o limite nas escritas públicas" | feito, e já está em `main` |
| README §8 | "três variáveis de ambiente" | quatro, com `SAL_LIMITE_USO` |
| README, Conferências manuais | cinco linhas, todas "—" | nenhuma registrada |
| README §4 vs `docs/engenharia/avaliacao-do-texto.md` | N6 verde com o juiz | o texto no ar tem 8,2 e 7,2, piso 6 e 5 — abaixo da régua do próprio código (média 9, piso 8) |

### D · Entrega e git (hoje é o congelamento)

**D1 · Quatro PRs abertos**, incluindo o **#53, `develop` → `main`**: o link publicado não tem a
entrada separada, a rodada de privacidade nem o revisor novo.

**D2 · O checkout principal está na branch errada.** `ifood-comer-fora` está em
`bloco-0-esqueleto`, 103 commits atrás de `origin/develop`, com 15 worktrees ao lado e 34
branches `claude/*`. Qualquer `npm test` rodado ali mede outro projeto. Esta auditoria rodou em
worktree novo por causa disso.

**D3 · O PR #55 já faz parte do que o pedido chama de FASE 3.2:** 45 casos de escritor com cliente
falso e `scripts/medir-escritor.ts`. Não deve ser reescrito.

**D4 · Um commit nasceu direto na `main` e não voltou para a `develop`.** `d662175`, "Update README
for clarity and formatting", de 07/12 05:10 BRT, tira "para o processo seletivo" da linha 5 do README.
É uma linha, é da autora do projeto e não muda comportamento, mas a `main` passa a ter conteúdo que a
`develop` não tem — e é a `main` que está no ar. Não dá conflito no #53, porque a `develop` não tocou
essa linha; a correção é trazer a redação dela para a `develop`, o que este PR faz. O custo de deixar
assim seria o próximo merge desfazer a edição sem avisar.

### E · Menores

**E1** `npm run lint`: um aviso em `tests/motor/margem.test.ts:9` (`Medida` importado e não usado).
**FECHADO**, e não calando o aviso: o caso de teste cujo nome promete recusar "clientes a mais como
`Medida`" passava um objeto sem tipo. Agora ele é tipado como `Medida`, o import serve, e o teste
prova o que o nome dele diz.
**E2** `lib/db/fonte.ts:34-41`: sem `DATABASE_URL` as telas servem a fixture e avisam só no log do
servidor — em produção seria uma tela convincente com dado de mentira. Mitigado porque, **com**
`DATABASE_URL`, erro de consulta sobe em vez de cair na fixture. **Mitigado de vez pelo
`instrumentation.ts`:** sem `DATABASE_URL` o servidor não sobe, então a fixture não tem como chegar a
um visitante — ela fica só no caminho de desenvolvimento, que é para o que foi feita.

### F · A prova de fora, que não existia (criada em 07/12)

A auditoria não tinha como provar, sem entrar no painel da Vercel, que o que está no ar está
configurado. `GET /api/saude` ([`app/api/saude/route.ts`](../../app/api/saude/route.ts), a única rota do
projeto) responde isso: 200 quando as quatro variáveis existem e o banco responde, 503 quando falta
alguma, dizendo qual. Lê, nunca escreve, não chama o modelo e não devolve o valor de variável nenhuma
— um teste confere que o valor não aparece em lugar nenhum da resposta, nem na mensagem de erro do
banco, que volta só com o nome do erro porque a do driver carrega host e usuário.

A conta mora em [`lib/saude.ts`](../../lib/saude.ts), com o ambiente e o executor por parâmetro, como o
relógio e a semente no motor: por isso os oito casos de `tests/saude/saude.test.ts` rodam contra o
PGlite, sem rede e sem chave.

Medido por HTTP, com servidor de verdade e valores de teste: **503**, `cache-control: no-store`, as
quatro variáveis em `true`, `banco: { respondeu: false, erro: 'NeonDbError' }` — o nome do erro e nada
do endereço do banco.

E medido também na prévia do PR, que é o ambiente que reproduz produção, com a Neon de verdade:
**200**, `cache-control: no-store`, as quatro variáveis em `true`, `banco: { respondeu: true, casas: 5 }`,
`modelo: 'gemini-2.5-flash'`, `versaoPrompt: 'semana-n6-v9'`, `versaoMotor: 'motor-2026-12-06'`. É a
primeira vez na auditoria que a configuração do que está no ar, o banco e a versão do prompt foram
conferidos de fora, por uma resposta pública, sem abrir painel nenhum.

E medido, por fim, **em produção**, depois da promoção do #53 (deploy `01499de`, 07/12 13:17 UTC):
`GET https://casa-cheia-ebon.vercel.app/api/saude` responde **200**, `cache-control: no-store`,
`x-matched-path: /api/saude`, as quatro variáveis em `true`, `banco: { respondeu: true, casas: 5 }`,
`modelo: 'gemini-2.5-flash'`, `versaoPrompt: 'semana-n6-v9'`, `versaoMotor: 'motor-2026-12-06'`. Um 200
aqui prova de uma vez que a checagem de partida nova rodou e passou: se faltasse qualquer uma das
quatro, o `register` teria derrubado a instância e a resposta seria 500 em tudo, não 200 nesta rota. A
raiz responde 200 com a tela de entrada nova.

### G · A escrita pelo link, medida em produção (07/12, com autorização)

Tudo o que o link escreve passa por `protegerEscrita`, e nada disso havia sido exercitado em
produção. Com autorização, a conferência foi feita pelo link no ar, cadastrando uma casa pela tela
de entrada.

- A tela de entrada nova está no ar: a sua casa separada das quatro casas de exemplo, com o aceite
  que diz o que fica guardado.
- A escrita foi **barrada**, com a frase da barreira: "Muitas tentativas agora. Tente de novo mais
  tarde."
- O log de produção diz o motivo, e só o motivo: `[limite] cadastro barrada: teto_do_ip`
  (13:21:25 UTC, deploy `01499de`, região gru1, domínio `casa-cheia-ebon.vercel.app`). Nenhum
  endereço aparece no log.

Barrado, aqui, é a resposta certa, e prova mais do que uma escrita teria provado. O teto de
`cadastro` é de 3 por visitante por dia (`LIMITES_DE_ESCRITA`, em
[`lib/privacidade/guarda-escrita.ts`](../../lib/privacidade/guarda-escrita.ts)) e já estava gasto neste
endereço. Para o contador responder `teto_do_ip` foi preciso que o sal existisse, que o HMAC do
endereço fosse calculado e que `uso_api` fosse lida e escrita na Neon de produção: faltando o sal, o
motivo seria `fora_do_ar`, e a frase seria outra. É a confirmação de que a trava do link está viva em
produção — exatamente o que A1 tinha deixado em aberto.

A escrita bem-sucedida continua sem prova, e a causa é o próprio teto: deste endereço não há mais
cadastro hoje. As duas saídas são da Ana — outro endereço (celular fora do wi-fi) ou amanhã.

Há, porém, um vestígio medido de que o caminho da escrita já rodou em produção: a saúde responde
`casas: 5`, e o gerador cria **quatro** casas de exemplo
([`scripts/gerar-casas.ts`](../../scripts/gerar-casas.ts)). A quinta é uma casa criada pela tela, com o
prefixo `nova-`. O slug tem quatro bytes aleatórios e só abre com o cookie do navegador que a criou,
então esta auditoria não a abre — e é isso que se espera dela.

**O que isso diz para o pitch:** são 3 cadastros por endereço por dia e 50 no dia inteiro. Numa sala
com wi-fi único, a banca inteira compartilha um endereço. Não é defeito, é escolha de produto escrita
no código, mas vale saber antes de pedir para a banca cadastrar a casa dela.

### H · Os dois itens que continuam abertos, e o que trava cada um

**1. A nota do juiz refeita com o Gemini.** Continua com as notas do Claude: bistrô 8,2 com pior
critério 6, café 7,2 com pior critério 5, ambos abaixo da régua `media: 9` / `piso: 8`. Refazer é
rodar [`scripts/avaliar-textos.ts`](../../scripts/avaliar-textos.ts), que pede `GEMINI_API_KEY` e
`DATABASE_URL` no processo. O `.env.local` dos três worktrees tem **0 byte**, e a chave do Gemini
existe só nos ambientes `production` e `preview` da Vercel — não há `development`. Então falta um
comando da Ana, que é dela porque escreve segredo no disco:

```bash
npx vercel env pull .env.local --environment=preview
npx tsx --env-file=.env.local scripts/avaliar-textos.ts   --escritores gemini-2.5-flash --juiz gemini-2.5-flash --casa bistro-da-vila,cafe-da-praca
```

Custa chamada de API: por casa, até duas do escritor e uma do juiz por escritor. Enquanto não rodar,
o README continua dizendo que a nota é do Claude — o que é verdade, e é o que importa não esconder.

**2. Teto de gasto do provedor e recarga automática de crédito.** Não estão na Vercel: estão na conta
Google que emitiu a `GEMINI_API_KEY`, e são configuração de pagamento. Onde olhar depende de qual
chave é: chave de AI Studio no plano gratuito não tem gasto a limitar — o teto é a própria cota
grátis, e o que acontece ao estourar é erro de cota, que o agente já trata caindo no texto reserva;
chave de projeto do Google Cloud com faturamento tem orçamento e alerta no faturamento do projeto.
Nos dois casos, é a Ana que mexe: esta auditoria não altera meio de pagamento nem limite de gasto de
ninguém.

## 4. Prioridades propostas (ETAPA B)

A ordem leva em conta que o congelamento é **hoje** e que nada abaixo de P2 muda o que a banca vê.

**P0 — conferir e corrigir hoje, minutos cada**
1. ~~Conferir `SAL_LIMITE_USO` e a chave do provedor no ambiente de produção da Vercel.~~ **Feito em
   07/12:** as duas existem e o deploy no ar é posterior a elas. A escrita pelo link foi exercitada em
   produção em 07/12 e a trava respondeu `teto_do_ip`: a §G conta o que isso prova e o que falta.
2. Acertar as linhas do README da §C. É o documento que a banca lê. **Feito em 07/12**, com a régua do
   juiz e a tabela de conferências manuais incluídas.
3. ~~Decidir o #53: o link publicado está atrás da `develop` em 9 commits.~~ **Feito em 07/12:** #56 e
   #57 entraram na `develop` e o #53 promoveu tudo para a `main` (`01499de`), com a saúde em 200 no ar.

**P1 — pequeno, cabe antes do congelamento**
4. `EsquemaAmbiente` passa a exigir `SAL_LIMITE_USO` e a chave do provedor: o app falha ao subir em
   vez de servir botão mudo. É exatamente o motivo pelo qual o arquivo existe.
5. `GEMINI_API_KEY: ''` no `vitest.config.mts` e em `tests/setup/sem-rede.ts`.

**P2 — o framework de evals, depois do congelamento**
6. Dataset versionado em `evals/`, com id, entrada, contexto, critério, categoria, severidade e
   versão, derivado do gerador por semente — sem depender da Neon.
7. Gabarito do juiz: textos de qualidade alta, média, baixa, incompletos, com número inventado e
   bem escritos porém violando restrição, cada um com nota de referência e justificativa. Medir
   concordância, falso positivo e falso negativo.
8. Temperatura baixa para o juiz, e o ruído medido antes e depois, registrado em placar versionado.
9. Placar de regressão com limiar de bloqueio por caso crítico, não por média.

**P3 — FASE 8, contratos de API.** Só depois de 6 a 9, como o próprio pedido manda.

## 5. O que esta auditoria não fez, de propósito

- Não alterou código, configuração nem dado de produção.
- Escreveu no link publicado **uma vez**, em 07/12, com autorização, e a trava barrou: §G. Nenhum
  outro dado de produção foi tocado.
- Não decifrou nenhum valor de variável de ambiente: leu os nomes, os ambientes e as datas.
- Não rodou avaliação contra o modelo real: gasta chamada de API, e a chave do Gemini não existe neste
  disco. O comando que falta está na §H.
- Não reescreveu os PRs abertos.
