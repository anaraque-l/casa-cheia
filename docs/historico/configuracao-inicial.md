# Configuração inicial (registro de 05/12/2026)

> **Registro, não guia.** Este era o `COMECE-AQUI.md` da raiz. Ele descreve as contas e as variáveis
> como foram planejadas em 05/12/2026, e várias coisas mudaram depois: o provedor do modelo passou a
> ser o Gemini em 07/12 (o crédito da Anthropic acabou), o front não saiu do Lovable, as branches
> `bloco-0-esqueleto` e `claude/*` ficaram para trás, e entrou uma quarta variável obrigatória,
> `SAL_LIMITE_USO`. O estado atual das variáveis, de como rodar e das conferências manuais está no
> [`README.md`](../../README.md), §8.

Escrito em 05/12/2026, depois que o bloco 0 da spec entrou no repositório. Aqui está **só o que não é código**: as contas, os créditos, as chaves e as variáveis que precisam existir para os blocos seguintes rodarem. Nenhum item desta lista o Claude Code faz por você — todos pedem cartão, confirmação por e-mail ou um clique seu num painel.

**O tempo total é de cerca de 50 minutos de trabalho seu**, mais a espera dos deploys. O gasto real é **um só: US$ 9,50 de crédito na Anthropic, já comprados em 05/12.** Todo o resto roda em plano gratuito.

Três coisas antes da lista:

- **Decidido em 05/12: o repositório fica privado e o link do deploy fica aberto para quem quiser.** São duas coisas separadas, e é por isso que dá para ter as duas: a Vercel no plano Hobby publica repositório privado sem custo, e a URL de produção abre para qualquer pessoa, sem login. Quem for ver a demo chega pela URL, não pelo repo. Se alguém precisar do código, dá para adicionar a pessoa como colaboradora, ou abrir o repositório só no dia da sessão.
- **O e-mail dos commits já está resolvido, não há nada a fazer aqui.** O repositório local foi configurado em 05/12 com `169409525+anaraque-l@users.noreply.github.com`, e o histórico foi reescrito para que nenhum commit antigo carregue o endereço pessoal. Confira com `git log --format=%ae | sort -u` dentro da pasta: só deve aparecer o `noreply`.
- **Nada aqui depende do Lovable, e o Lovable não depende de nada aqui.** Os dois caminhos são paralelos de verdade. Veja a última seção.

---

## A lista, em ordem

A ordem importa: cada item usa o que o anterior produziu. Os itens 1 e 2 produzem a chave; o 3 e o 4 produzem a URL; o 5 produz o banco; o 6 junta tudo.

### 1. Conta na Anthropic e crédito de US$ 9,50 — feito em 05/12

| | |
|---|---|
| **O que é** | A conta de API, que é **separada** da assinatura do Claude que roda o Claude Code. A assinatura não inclui crédito de API |
| **Onde** | `console.anthropic.com` → Billing |
| **Custo** | **US$ 9,50**, pré-pagos. Mais o câmbio do dia e o IOF do cartão internacional. É o único gasto do projeto |
| **Tempo** | 10 minutos, contando a confirmação do cartão |
| **Bloqueia** | Blocos 6, 8 e 10. Sem crédito não há agente, não há eval e não há rodada contra a URL pública |

**Duas coisas para fazer nesta tela, e a segunda é a que protege o seu cartão:**

- **Desligue a recarga automática** (*auto-reload*). Com ela desligada, o pior caso é o crédito acabar e o app cair no texto de reserva, que é um caminho testado. Com ela ligada, o pior caso é uma cobrança que ninguém viu chegar. Se a Anthropic liga a recarga por padrão: não confirmado pela `docs/historico/proposta-anterior/stack-recomendada.md` (§5.1.1). Confira na tela e desligue se estiver ligada.
- **Confira o multiplicador de preço entre Haiku e Sonnet** na página de preços, antes de rodar o eval final. É esse número, não o total, que decide se a rodada de avaliação custa US$ 8 ou US$ 20 (§5 da spec).

**Comprado em 05/12/2026: US$ 9,50.** A conta que cabe nesse valor, e a ordem em que ela gasta: desenvolver no Haiku ≈ US$ 2,50, eval final em Haiku e Sonnet ≈ US$ 2,00, dez leituras pré-calculadas ≈ US$ 2,00. Sobram ≈ US$ 3 para o link no ar — no Haiku, 30 dias a 10 casos novos por dia custam US$ 1,43, então dá meses.

**O Opus ficou de fora do eval, de propósito.** Uma rodada nele custa ≈ US$ 3,60, mais do que o desenvolvimento inteiro, e não muda o argumento: Haiku contra Sonnet já prova "escolhi o modelo pelo eval, não pelo nome". Ele só faria falta se os dois falhassem na trava ou no catálogo — e, se isso acontecer, dá para recarregar US$ 5 naquele momento. A decisão vem **depois** de ver o resultado dos dois primeiros.

---

### 2. Workspace `casa-cheia-demo`, com limite de gasto, e a chave dentro dele

| | |
|---|---|
| **O que é** | Um compartimento dentro da conta, com teto de gasto próprio. A chave nasce dentro dele e não consegue gastar além do teto |
| **Onde** | `console.anthropic.com` → Settings → Workspaces → Create Workspace. Nome exato: **`casa-cheia-demo`** |
| **Custo** | Zero |
| **Tempo** | 5 minutos |
| **Bloqueia** | Bloco 6 (precisa da chave) e **bloco 9** (precisa do limite, e da conferência registrada) |

Na ordem:

1. Crie o workspace com o nome `casa-cheia-demo`. O nome está escrito na spec (§6.1) e na lista de testes; manter igual evita a conversa "qual workspace era mesmo".
2. **Ponha o limite de gasto mensal do workspace em US$ 9**, abaixo dos US$ 9,50 de crédito. O limite é mensal e reinicia a cada mês, então ele protege os dois lados: segura dezembro, que é o mês caro (desenvolvimento, eval e demonstração somam ≈ US$ 6,50), e impede que alguém abusando do link drene o saldo depois. Ao bater o limite, a API devolve **400** com a mensagem `You have reached your specified workspace API usage limits` — e o app trata 400 como qualquer outro erro: cai no texto de reserva, sem erro na tela.
3. **Crie a chave dentro desse workspace**, não na conta inteira. Chave criada fora do workspace ignora o limite.
4. Guarde a chave onde você guarda senha. Ela não vai para o repositório em nenhuma hipótese: `.env*` está no `.gitignore` desde o primeiro commit, e a chave nunca leva o prefixo `NEXT_PUBLIC_`.

**Esta é a conferência manual que o bloco 0 e o bloco 9 exigem registrar no `README`.** A tabela já está lá, esperando a data: o Console mostra o limite no workspace `casa-cheia-demo`, e a chave em uso pertence a esse workspace. É configuração de conta, não código, então nenhum teste automático cobre — e é exatamente por isso que ela precisa de uma linha escrita com a data.

---

### 3. Conta no GitHub e o repositório remoto, privado — feito em 05/12

| | |
|---|---|
| **O que é** | O remoto de onde a Vercel vai puxar o código a cada push |
| **Onde** | <https://github.com/anaraque-l/casa-cheia> — **privado**, criado em 05/12/2026 |
| **Custo** | Zero |
| **Tempo** | 5 minutos |
| **Bloqueia** | Bloco 0 (a URL pública é o critério de aceitação) e, por consequência, tudo o que roda contra a URL |

**Como ficou.** Três branches publicadas, todas no mesmo ponto:

| Branch | Para que serve | O que a Vercel faz com ela |
|---|---|---|
| **`main`** | A branch padrão. É o que fica congelado e é o que vai no link | **Produção.** A URL que vai para a apresentação sai daqui |
| **`develop`** | Onde os blocos continuam sendo construídos | *Preview*, uma URL por push. Não mexe na produção |
| **`bloco-0-esqueleto`** | O histórico do bloco 0, onde as sessões estão trabalhando agora | *Preview* |

O fluxo, daqui para a frente: **construa na `develop`, mescle na `main` quando o
bloco fechar.** Enquanto a `main` não se mexe, a URL de produção não muda — que
é exatamente o que o congelamento precisa.

**O seu e-mail já saiu dos commits, e isso também não dá trabalho.** Em 05/12 o
repositório local foi configurado com o endereço de reenvio do GitHub,
`169409525+anaraque-l@users.noreply.github.com`, e o histórico foi reescrito
para que nenhum commit antigo carregue o endereço pessoal. O repositório segue
privado por decisão, mas agora abri-lo um dia não expõe e-mail nenhum. Para
conferir, dentro da pasta: `git log --all --format=%ae | sort -u` deve devolver
só o `noreply`.

**Não há nada a fazer neste item.** O remoto já está ligado e as três branches
já estão lá. Para conferir com os seus próprios olhos, numa linha:

```powershell
gh repo view anaraque-l/casa-cheia --json visibility,defaultBranchRef
```

Tem de responder `PRIVATE` e `main`. Se um dia responder `PUBLIC` sem você ter
mudado, alguém mudou — e aí o aviso do e-mail acima passa a valer.

---

### 4. Conta na Vercel e o deploy vazio

| | |
|---|---|
| **O que é** | Importar o repositório e conferir que a URL abre. É o critério de aceitação do bloco 0 |
| **Onde** | `vercel.com` → Add New → Project → Import Git Repository |
| **Custo** | Zero, no plano **Hobby**. Repositório privado é suportado |
| **Tempo** | 10 minutos, quase todo de espera do primeiro build |
| **Bloqueia** | Bloco 0, e os blocos 9 e 10 inteiros |

**Faça isto cedo, antes de ter código para perder.** O valor deste passo não é mostrar a página: é matar o risco de deploy na primeira hora, enquanto o que está no ar é um esqueleto e não há nada em jogo. Deploy que quebra no domingo à noite custa o fim de semana; deploy que quebra agora custa vinte minutos.

O primeiro build vai passar sem nenhuma variável de ambiente — a página inicial do bloco 0 não lê banco nem chave. **Abra a URL numa aba anônima** e confira que ela carrega com o rodapé de dados sintéticos. Registre a data na tabela do `README`.

**A aba anônima é o teste da decisão de 05/12**, não só do build: é ela que prova que o link abre para quem não é você, com o repositório privado do outro lado. Se a página pedir login da Vercel, é Deployment Protection ligada — vá em Settings → Deployment Protection e deixe a produção sem proteção. Proteger as prévias, se quiser, não atrapalha: quem recebe o link recebe o endereço de produção.

**Quando a URL existir, cole-a no topo do `README`**, no lugar de `<link a publicar>`. É o primeiro bloco do arquivo, antes de qualquer seção, e hoje é o único pedaço do README que ainda está em branco.

Entre no projeto → Settings → General e confira a região. A Neon do item 5 deve ficar na mesma região do projeto, senão cada consulta atravessa o Atlântico duas vezes e o Postgres acordando frio fica ainda mais lento.

---

### 5. Neon pelo Marketplace da Vercel

| | |
|---|---|
| **O que é** | O Postgres de produção. Instalado pelo Marketplace, ele injeta `DATABASE_URL` nas variáveis do projeto sozinho |
| **Onde** | Projeto na Vercel → Storage → Marketplace → **Neon** |
| **Custo** | Zero, no plano gratuito da Neon |
| **Tempo** | 5 minutos |
| **Bloqueia** | **Bloco 4 inteiro**: banco, migrations, seed dos 10 restaurantes, grade do dia e a tela de resultado |

Instale **pelo Marketplace da Vercel**, não criando a conta direto na Neon. A diferença é prática: pelo Marketplace a `DATABASE_URL` aparece nas variáveis do projeto sem você copiar e colar nada, e a cobrança (zero, no gratuito) fica num lugar só.

Depois de instalar, confira em Settings → Environment Variables que `DATABASE_URL` apareceu. Se não apareceu, nada adiante funciona e o erro vai aparecer como "o app não sobe" — que é exatamente o que o teste `tests/ambiente/variaveis.test.ts` já prevê e nomeia.

---

### 6. As variáveis de ambiente, em cada ambiente

| | |
|---|---|
| **O que é** | As duas variáveis que o schema de ambiente exige, mais a chave |
| **Onde** | Projeto na Vercel → Settings → Environment Variables |
| **Custo** | Zero |
| **Tempo** | 10 minutos |
| **Bloqueia** | Blocos 4, 6, 9 e 10 |

| Variável | Valor | Production | Preview | Development | Quem exige |
|---|---|---|---|---|---|
| `DATABASE_URL` | vem da Neon, item 5 | sim | sim | sim | `lib/ambiente.ts`, bloco 4 |
| `MODELO_AGENTE` | `claude-haiku-5-5` | sim | sim | sim | `lib/ambiente.ts`, §4.5 invariante 7 |
| `ANTHROPIC_API_KEY` | a chave do item 2 | sim | sim | sim | bloco 6 |

Três avisos sobre esta tabela:

- **`MODELO_AGENTE` é `claude-haiku-5-5` em produção.** A decisão está na §5.1.4 da stack e tem número atrás: com o link no ar por tempo indeterminado, 30 dias em Sonnet custam US$ 28,50 contra US$ 1,43 no Haiku. O Sonnet aparece só na avaliação final e nas dez leituras pré-calculadas, e nos dois casos entra por argumento de linha de comando, não por variável. **Se o eval E2 ou E3 reprovar o Haiku, o valor desta variável muda antes do dia 7** — depois do congelamento não há depois.
- **Nunca prefixe nada com `NEXT_PUBLIC_`.** Esse prefixo manda o valor para o navegador. A chave só existe no servidor, e o navegador só fala com `/api/*`.
- **Depois de definir as três**, puxe-as para a máquina com `npx vercel env pull .env.local`. O arquivo `.env.local` está ignorado pelo git e nunca é commitado.

---

### 7. A conferência manual, escrita no `README`

| | |
|---|---|
| **O que é** | Cinco linhas de tabela, com data, no `README.md` |
| **Onde** | A tabela já está no `README.md`, em "Conferências manuais" |
| **Custo** | Zero |
| **Tempo** | 5 minutos |
| **Bloqueia** | Bloco 9 |

O bloco 9 exige que o limite de gasto seja **conferido e registrado**, porque é configuração de conta e nenhum teste automático alcança. As cinco linhas:

1. Deploy vazio abre numa aba anônima.
2. Limite de gasto configurado no workspace `casa-cheia-demo`, abaixo do crédito.
3. A chave em uso pertence a esse workspace.
4. Recarga automática de crédito desligada.
5. A tag `demo-07-12` aponta para o último deploy bom, e a volta de deploy está testada.

As três primeiras dá para fazer hoje. As duas últimas são do dia 7.

---

## As três decisões que travavam blocos — resolvidas em 05/12

**Esta seção era uma lista de pendências e virou um registro.** As três foram decididas no mesmo dia em que esta lista foi escrita, algumas horas depois. Ficam aqui para que ninguém as reabra: a §9 da spec tem a decisão escrita, com o parágrafo de cada lado e o motivo.

| Decisão | Como ficou |
|---|---|
| **§9.2 — cinco tabelas ou seis** | **A spec vence: cinco tabelas, e o `baixado` não é recuperado.** Não foi economia de meia hora. Saber se o dono baixou o cartaz mede abertura de arquivo, que é uso de software — exatamente o que a §12 do escopo lista debaixo de "o que não é métrica" |
| **§9.3 — a tela das três métricas** | **O escopo vence: a tela entra no bloco 4**, meia hora. Mostra as duas que o banco tem, calculadas sobre os 10 restaurantes sintéticos, e a terceira como lacuna declarada, sem dígito nenhum na linha |
| **§9.4 — quanto de folga existe** | **Conciliada: a folga é negativa, de 1,5 h.** A folga de 6,5 h da stack não existia — aquela tabela contou duas vezes as horas que o corte da foto devolveu. A ordem de corte está decidida e começa valendo no primeiro atraso: primeiro a leitura de arquivo, depois o bloco 11, o MCP |

**Nada na spec segue em aberto.** Se aparecer uma divergência nova entre documentos, ela é defeito de redação, não decisão de produto esperando dona.

---

## O que roda em paralelo com o Lovable, e o que precisa existir antes do bloco 4

**Tudo nesta lista roda em paralelo com o Lovable.** Nenhum dos sete itens precisa de uma única tela pronta, e o Lovable não precisa de nenhuma conta desta lista: ele desenha contra dados de mentira, com os contratos que estão no `docs/historico/proposta-anterior/prompt-lovable-front.md`. Os dois caminhos só se encontram no acoplamento, nos blocos 4 a 7.

**A ordem que eu seguiria hoje:**

1. Abra o Lovable e cole o `docs/historico/proposta-anterior/prompt-lovable-front.md`. Ele vai levar alguns minutos trabalhando sozinho.
2. Enquanto isso, faça os itens 1 a 4 desta lista: Anthropic, workspace, GitHub, Vercel. São 30 minutos e matam o risco de deploy.
3. Volte ao Lovable, veja o que saiu, peça os ajustes.
4. Faça os itens 5, 6 e 7: Neon, variáveis, conferência no `README`.

Não há passo 5: as três decisões da §9 já estão tomadas, e a seção acima só registra como ficaram.

**O que precisa existir antes do bloco 4, sem exceção:**

| Precisa existir | Por quê |
|---|---|
| `DATABASE_URL` da Neon, item 5 | O bloco 4 cria migrations e semeia os 10 restaurantes. Sem banco não há bloco 4 |
| A URL da Vercel abrindo, item 4 | O critério de aceitação do bloco 4 é "os 10 restaurantes navegáveis **na URL**", não no localhost |

As duas decisões que apareciam aqui, §9.2 e §9.3, saíram da lista: estão tomadas. O bloco 4 já sabe que escreve cinco tabelas e que a tela das três métricas entra nele.

**O que não precisa esperar o bloco 4:** o front do Lovable. Ele pode estar pronto, desacoplado de dados e com os tipos exportados, antes de existir uma linha de banco. É exatamente para isso que o `docs/historico/proposta-anterior/prompt-lovable-front.md` exige contrato de dados explícito — o acoplamento vira importar tipos e trocar o mock pela chamada, não reescrever componente.
