# Arquitetura do Casa Cheia

Como o produto está montado por dentro: as camadas, o banco e o caminho de cada tela. Estado em 06/12/2026.

Resumo: **o back end mora no mesmo projeto Next.js do front**, e é só o servidor que fala com o banco. A tela nunca vê SQL nem chave. Tudo o que grava passa por uma regra no servidor, por um limite de uso e por travas no próprio banco.

---

## 1. As camadas

```mermaid
flowchart TB
  subgraph Navegador
    T[Telas<br/>componentes/]
  end

  subgraph Servidor["Servidor (Vercel, Node.js)"]
    P[Páginas do servidor<br/>app/casa/...]
    A[Server Actions<br/>app/acoes-do-dono.ts<br/>app/acoes-da-entrada.ts]
    L[Limite de uso do link<br/>lib/privacidade/]
    R[Regras de gravação e leitura<br/>lib/db/decisao · cadastro · avaliacao · telas]
    M[Motor: toda conta e todo número<br/>lib/motor/]
    G[Agente: escreve o texto, sem números<br/>lib/agente/]
  end

  DB[(Neon Postgres<br/>13 tabelas · Drizzle)]

  T -- abre a página --> P
  T -- aprovar, ajustar, recusar, cadastrar --> A
  P --> R
  A --> L --> R
  R --> DB
  R --> M
  G --> M
  G -- semana pré-calculada --> DB
```

| Camada | Pasta | O que faz | O que não faz |
|---|---|---|---|
| **Telas** | `componentes/`, `logica/` | Mostram a semana e chamam as ações do dono | Não falam com o banco e não fazem conta de dinheiro |
| **Páginas do servidor** | `app/` | Leem o banco no servidor e entregam a tela pronta | Não gravam |
| **Server Actions** | `app/acoes-*.ts` | São a porta de entrada das gravações. Conferem de novo tudo o que chega, porque qualquer um pode chamar por POST | Não aceitam id interno: só o endereço público da casa e a ordem do cartão |
| **Limite de uso** | `lib/privacidade/` | Conta as gravações por visitante e por dia, com o IP cifrado (HMAC com sal), e barra quem passa do teto | Não guarda o IP |
| **Regras** | `lib/db/` | Cada regra de negócio do banco: decisão só uma vez, desfazer, cadastro, avaliação, leitura das telas | Não decidem número: pedem ao motor |
| **Motor** | `lib/motor/` | Funções puras: benefício, cartela, horários, margem, grupo de controle, quais ações entram na semana | Não toca o banco nem a rede |
| **Agente** | `lib/agente/` | Escreve o texto de cada ação a partir dos números do motor, com trava de números, revisor e texto reserva | Não escreve dígito nenhum e não roda quando alguém abre o link |

**Por que não há `app/api`.** No Next.js 16, o próprio site lê o banco direto nas páginas do servidor e grava por Server Actions. Uma rota de API (`route.ts`) só faz sentido quando alguém de fora precisa chamar: um app de celular, um webhook do iFood ou um agente por MCP. O Casa Cheia ainda não tem cliente de fora. Quando tiver, a rota chama as mesmas funções de `lib/db/`, e nenhuma regra muda de lugar.

---

## 2. O banco

Postgres na Neon, schema em Drizzle (`lib/db/schema.ts`), cinco migrations versionadas em `drizzle/`. Todo dado é sintético e nenhuma tabela guarda dado pessoal: o banco tem contagens, nunca listas de clientes.

```mermaid
erDiagram
  restaurante ||--o{ contagem_diaria : "conta por dia e turno"
  restaurante ||--o{ checkin_turno : "check-ins por turno"
  restaurante ||--o{ selos_distribuicao : "clientes por nº de selos"
  restaurante ||--o{ beneficio : "cupom, cashback, cartela"
  restaurante ||--o{ sorteio_turno : "turnos sorteados"
  restaurante ||--o{ leitura : "leitura do período"
  leitura ||--o{ recomendacao : "recomendações"
  restaurante ||--o{ acao : "as 3 ações da semana"
  beneficio |o--o{ acao : "benefício que a ação mexe"
  acao ||--o{ resultado_controle : "tratados x controle"
  restaurante ||--o{ permissao : "aceite de leitura"
  restaurante ||--o{ avaliacao_semana : "as sugestões ajudaram?"

  restaurante {
    uuid id PK
    text id_portal "endereço público da casa"
    text nome
    numeric ticket_medio
    numeric margem
    boolean sintetico
  }
  acao {
    uuid id PK
    uuid restaurante_id FK
    text semana_iso
    int ordem "1 a 3"
    enum autonomia "decidida pelo motor"
    jsonb numeros "calculados pelo motor"
    enum decisao "pendente, aprovada, ajustada, recusada"
    jsonb ajuste_do_dono
    timestamp decidida_em
    text versao_prompt
    text hash_entrada
  }
  beneficio {
    uuid id PK
    uuid restaurante_id FK
    enum tipo "cupom, cashback, cartela"
    int total_selos
    int selos_boas_vindas
    numeric custo_unitario
  }
  resultado_controle {
    uuid acao_id FK
    int visitas_tratados
    int visitas_controle
  }
  permissao {
    uuid restaurante_id FK
    timestamp concedida_em
    timestamp revogada_em
  }
  avaliacao_semana {
    uuid restaurante_id FK
    text semana_iso
    enum utilidade
  }
```

Fora do diagrama fica `uso_api`, a tabela do limite de uso: ela guarda o IP só cifrado, o dia e o número de chamadas, e não se liga a casa nenhuma.

**Regras que vivem no próprio banco, e não só no código:**

| Regra | Como o banco garante |
|---|---|
| Ação pendente não tem data de decisão; ação decidida tem | `check ck_decidida` |
| Uma ação por ordem, por casa e por semana | índice único em `acao` |
| Selos de boas-vindas são sempre menos que o total da cartela | `check` em `beneficio` |
| Só cartela tem número de selos | `check ck_cartela` |
| Semana sempre no formato `2026-W50` | `check` em `avaliacao_semana` |
| Apagar a casa apaga tudo o que é dela | todas as chaves estrangeiras com `on delete cascade` |
| Um contador por visitante e por dia | índice único em `uso_api` |

---

## 3. O caminho de cada tela

| Tela | Lê | Grava | Passa pelo limite |
|---|---|---|---|
| **Entrada** | as casas de exemplo e a casa deste navegador | cadastro da casa (nome, ticket, margem, aceite) | sim, 3 casas por visitante por dia |
| **Sua semana** | as 3 ações, os números do motor e o estado da decisão | aprovar, recusar, desfazer, recomeçar a demonstração | sim |
| **Ajustar benefício** | o benefício atual e a conta do motor ao vivo | nada ainda: o ajuste fica na tela. A regra que grava a decisão "ajustada" já existe em `lib/db/decisao.ts`, com teste, mas a tela não a chama | — |
| **Resultados** | a leitura contra o grupo de controle, ou "ainda não sei" | a avaliação "as sugestões ajudaram?" | sim |
| **Apagar meus dados** | — | apaga a casa e tudo o que é dela | não: só apaga a casa do próprio navegador |

**A semana é pré-calculada.** `scripts/pre-calcular.ts` roda o motor, chama o agente, passa as travas e grava em `acao`. Quem abre o link só lê. Por isso o link não gasta modelo e não pode ser usado para gerar texto. A casa cadastrada na entrada ganha a primeira semana na hora, pelo texto reserva, sem chamar o modelo.

---

## 4. Como isso é testado

`npm test` roda 651 testes em 47 arquivos, sem rede e sem chave.

- **Banco:** os testes de `tests/db/` sobem um Postgres de verdade em memória (PGlite), aplicam as cinco migrations e conferem as regras da seção 2: decisão só uma vez, cascata, cadastro que recusa CPF ou e-mail no nome, avaliação gravada.
- **Motor:** os números da spec escritos à mão no teste, e a calibragem do estimador do grupo de controle.
- **Agente:** o modelo nunca é chamado no teste. Um cliente falso confere a trava de números, o revisor e o texto reserva.
- **Limite de uso:** o teto por visitante, o teto do dia e a porta fechada quando falta o sal.
