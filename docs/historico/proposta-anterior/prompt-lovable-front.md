# Prompt para o Lovable: front do Casa Cheia

Cole no Lovable **tudo o que está abaixo da linha**. O texto acima dela é para você, não para a ferramenta.

**Como usar.** Cole a primeira vez inteiro. O Lovable vai entregar demais de uma vez; o jeito de corrigir é pedir uma tela por vez depois, citando a seção pelo número ("refaz a tela 3 seguindo a seção 8"). As seções 5 (contrato de dados) e 9 (hierarquia visual) são as que não podem ser negociadas no refino: é delas que depende o acoplamento sem retrabalho.

**O que este prompt não pede, de propósito.** Não pede integração com banco, não pede autenticação, não pede chamada de API. O front sai do Lovable desacoplado de dados; o acoplamento com o back acontece aqui, nos blocos 4 a 7 da spec, e é por isso que a seção 5 exige tipos exportados e mocks separados dos componentes.

**De onde vieram os padrões de engenharia.** Da leitura do artigo *IFDS: Por dentro dos padrões de engenharia e arquitetura de componentes do iFood Design System*, de Augusto Sandim, publicado em `tech.ifood.com.br`. O que foi aproveitado é engenharia — separação entre linguagem de design e biblioteca de componentes, hierarquia de três níveis, tokens obrigatórios, props semânticas, inversão de controle por composição, e qualidade como critério de merge. **Nada de marca.** As telas do artigo que importam aqui são as de arquitetura, não as de identidade visual.

---

# Casa Cheia — front

Construa o front de um produto web chamado **Casa Cheia**. Ele é um copiloto para o dono de um restaurante independente que tem salão e participa de um programa de benefício para quem come no local. O produto responde a uma pergunta só, e responde com honestidade: **quanta gente nova o benefício realmente trouxe, e quanto isso deixou de margem.**

Quem usa é o dono, ou o gerente, quase sempre no celular, quase sempre entre uma coisa e outra no salão. Ele não é analista: pesquisa com pequenos negócios mostra que a barreira não é falta de dado, é dificuldade de entender o dado e a ferramenta, e mais da metade das casas não usa sistema de metas. Então a interface não pode ter jargão, não pode ter sigla técnica e não pode pedir que ele monte a conta de cabeça.

Este é um protótipo técnico com **dados sintéticos**. Não há restaurante real, não há cliente real e não há número real em lugar nenhum.

---

## 1. Stack e destino

- **React + TypeScript + Tailwind CSS.** Pode usar shadcn/ui como base dos primitivos.
- O código vai ser **acoplado depois a um back em Next.js com App Router**. Por isso:
  - **Nenhum componente faz chamada de rede.** Nenhum `fetch`, nenhum `axios`, nenhum `useEffect` que busca dado. Componente recebe dado por `props` e pronto.
  - Todo tipo de dado fica em `src/contratos/` e é **exportado**. Os tipos são o contrato com o back, e a seção 5 dá os nomes exatos dos campos. Não renomeie nenhum.
  - Os dados de exemplo ficam em `src/mocks/`, separados dos componentes, e só são importados nas páginas e nas stories — nunca dentro de um componente.
- Escreva em **português do Brasil**: nomes de componentes, de props, de arquivos e de tipos. Os nomes de campo da seção 5 são os do back e já estão em português.

---

## 2. Arquitetura de componentes: três níveis

Organize `src/componentes/` em três camadas, e respeite o que separa uma da outra. A regra que vale: **componente de camada de baixo nunca conhece regra de negócio.**

```
src/componentes/
├── base/          # primitivos mudos: Botao, Campo, Rotulo, Selo, Cartao, Pilha, Tabela
├── compostos/     # padroes do produto, montados com os primitivos:
│                  #   NumeroComEvidencia, CartaoDeAcao, GradeDoDia, SeletorDeTurnos,
│                  #   RodapeDadosSinteticos, AvisoDeLacuna
└── telas/         # cada tela, montada com os de cima. So aqui entra o vocabulario do dominio
```

- **`base/`** são os blocos fundamentais, sem lógica de negócio. Um `Selo` não sabe o que é nível de evidência; ele sabe desenhar um selo com uma variante.
- **`compostos/`** são os padrões que se repetem no produto inteiro e que **não podem divergir entre telas**. `NumeroComEvidencia` é o mais importante deles: ele é a regra da seção 9 virada componente.
- **`telas/`** são as quatro telas mais a de limites. Só aqui existe "restaurante", "turno", "leitura".

**Cada componente é uma pasta, com esta estrutura:**

```
NumeroComEvidencia/
├── NumeroComEvidencia.tsx    # implementacao
├── tipos.ts                  # as props publicas, exportadas
└── index.ts                  # a API publica da pasta
```

Se o projeto tiver Storybook, acrescente `NumeroComEvidencia.stories.tsx` para cada componente de `compostos/`, com uma story por estado da seção 10.

---

## 3. Props semânticas, nunca valores de estilo

Props descrevem **intenção ou comportamento**, nunca aparência:

```tsx
// certo
<Selo variante="evidencia-forte" />
<Botao variante="primario" carregando />

// errado
<Selo cor="verde" />
<Botao fundo="#ea1d2c" fonte="14px" />
```

Monte os tipos compondo props próprias com os atributos nativos do HTML, em vez de reinventá-los:

```ts
// base/Botao/tipos.ts
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

type PropsProprias = {
  children?: ReactNode
  variante?: 'primario' | 'secundario' | 'texto'
  carregando?: boolean
}

export type BotaoProps = PropsProprias &
  Omit<ComponentPropsWithoutRef<'button'>, keyof PropsProprias>
```

Isso vale para todos os primitivos: quem usa `Botao` deve conseguir passar `type`, `aria-label`, `onClick` e `disabled` sem que o componente precise declarar cada um.

---

## 4. Tokens: o componente consome, nunca inventa

Crie **um arquivo só** de tokens, `src/estilos/tokens.css`, com variáveis CSS no `:root`, e ligue-as ao tema do Tailwind. Nenhum componente escreve cor, raio, espaçamento ou tamanho de fonte na mão. Nada de "número mágico" no CSS.

```css
:root {
  /* cor */
  --cc-cor-fundo: ...;
  --cc-cor-texto: ...;
  --cc-cor-texto-secundario: ...;
  --cc-cor-acento: ...;              /* uma cor de acento neutra, veja a secao 11 */
  --cc-cor-evidencia-forte: ...;
  --cc-cor-evidencia-media: ...;
  --cc-cor-evidencia-fraca: ...;
  --cc-cor-aviso-fundo: ...;
  --cc-cor-borda: ...;
  --cc-cor-foco: ...;

  /* espacamento, numa escala, nao valores soltos */
  --cc-espaco-1: ...; --cc-espaco-2: ...; --cc-espaco-3: ...; /* ... */

  /* tipografia */
  --cc-fonte-corpo: ...;
  --cc-tamanho-numero-destaque: ...;
  --cc-tamanho-corpo: ...;
  --cc-tamanho-apoio: ...;

  /* raio e sombra */
  --cc-raio-cartao: ...;
  --cc-sombra-cartao: ...;
}
```

Defina também o modo escuro, redefinindo os mesmos tokens. Trocar o tema inteiro tem que ser trocar este arquivo e mais nada.

---

## 5. Contrato de dados: estes nomes não mudam

Crie `src/contratos/leitura.ts` **exatamente assim**. São os nomes que o back já usa. Trocar um nome aqui custa retrabalho dos dois lados.

```ts
export type Unidade = 'comanda' | 'pessoa'
export type NivelEvidencia = 'forte' | 'media' | 'fraca'
export type StatusLeitura = 'positivo' | 'negativo' | 'inconclusivo'
export type Alavanca = 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6'
export type BaseAlavanca = 'confirmado' | 'inferido'

/**
 * A unidade que todo numero da tela usa. O front NUNCA formata numero e NUNCA
 * calcula nada: ele le `formatado` e desenha. `valor` existe so para ordenar e
 * para comparar com zero, jamais para fazer conta.
 */
export type NumeroNomeado = {
  nome: string        // 'clientes_a_mais'
  valor: number       // valor cru, ja na unidade canonica
  unidade: 'pessoa' | 'comanda' | 'BRL' | 'pp' | 'semana' | 'par' | 'dia' | 'contagem'
  casas: number
  formatado: string   // '3', 'R$ 77,00', '18%'  <- e isto que aparece na tela
  rotulo: string      // 'clientes a mais por semana'
}

export type Intervalo = { baixo: number; alto: number; confianca: number }

export type SaidaLeitura = {
  nivel: 'basico' | 'completo'
  nivelEvidencia: NivelEvidencia
  status: StatusLeitura
  intervalo: Intervalo | null
  fatorAplicado: number                                  // pessoas por comanda
  linhasPorUnidade: { comanda: number; pessoa: number }
  diasUsados: number
  diasFaltantes: number                                  // dias, nunca semanas
  temHistoricoAntes: boolean
  numeros: Record<string, NumeroNomeado>
  versaoMotor: string
}

export type CartaoAcao = {
  alavanca: Alavanca
  base: BaseAlavanca
  principal: boolean
  fraseAbertura: string
  oQue: string
  quemFazQuando: string
  quantoCusta: string
  comoVamosSaber: string
  prontoQuando: string
  numerosCitados: string[]   // NOMES de numeros, nunca valores
}
```

**Quatro regras que saem deste contrato e valem no front inteiro:**

1. **O front nunca formata número.** Nada de `toFixed`, `toLocaleString`, `Intl.NumberFormat`, `R$ ${x}` ou `${x}%`. O campo `formatado` já vem pronto, em português do Brasil, com ponto no milhar e vírgula no decimal. Se um número precisa aparecer de um jeito novo, quem muda é o back.
2. **O front nunca calcula.** Nenhuma soma, média, porcentagem ou diferença dentro de componente. Se um número não está em `leitura.numeros`, ele não existe na tela.
3. **`numerosCitados` são nomes, não valores.** Para mostrar um número citado pelo cartão, procure em `leitura.numeros[nome]` e use o `formatado`.
4. **Nível básico não tem os números do completo.** Com `nivel === 'basico'`, as chaves `clientes_a_mais`, `margem_incremental` e `canibalizados` **não existem** em `numeros`. A tela não pode supor que existem, e não pode mostrar zero no lugar delas.

**Mocks.** Crie `src/mocks/leituras.ts` com quatro leituras, uma por estado da seção 10. **Todo número dos mocks sai da lista abaixo**, que vem dos exemplos da especificação. Não invente nenhum outro.

| Nome do número | `formatado` | `rotulo` |
|---|---|---|
| `clientes_a_mais` | `3` | clientes a mais por semana |
| `margem_incremental` | `R$ 77,00` | margem incremental por semana |
| `ticket_medio` | `R$ 60,00` | ticket médio por comanda |
| `cmv_percentual` | `35%` | custo da matéria-prima |
| `custo_recompensa` | `R$ 40,00` | custo da cartela no ciclo |
| `canibalizados` | `18` | clientes do benefício que já viriam |
| `taxa_canibalizacao` | `86%` | parte do benefício que foi para quem já viria |
| `efeito_minimo_detectavel` | `13` | menor efeito que dá para enxergar |
| `pares_necessarios` | `6` | pares de turno até a primeira leitura |
| `pares_faltantes` | `2` | pares que ainda faltam |
| `taxa_cumprimento` | `83%` | turnos em que o display ficou na mesa |
| `checkins_qr` | `142` | check-ins pelo QR |
| `custo_impressao` | `R$ 12,00` | impressão do material |

> **Canibalização são dois números, nunca um.** `canibalizados` é **contagem**,
> em pessoa; `taxa_canibalizacao` é a **razão**. Os dois batem com o
> `clientes_a_mais` deste mock: 21 check-ins com benefício menos 3 clientes a
> mais dão 18 canibalizados, e 18 ÷ 21 dá 86%. Uma chave só, formatada como
> porcentagem, funde contagem com razão — e número sem método é exatamente o
> que a trava existe para barrar. **Não una os dois, e não renomeie nenhum.**
| `semanas_isencao_restantes` | `5` | semanas até o fim da isenção |
| `data_primeira_leitura` | `19/01` | data estimada da primeira leitura |

O fator pessoas por comanda nos mocks é **2,0** (padrão da categoria) numa leitura e **2,1** (informado pelo dono) em outra.

---

## 6. Tela 1 — Perfil do restaurante

É um formulário de cadastro, feito **uma vez na vida do restaurante**. Diga isso na tela, com todas as letras, porque é o que convence o dono a preencher: *"Isto é uma vez só. Depois, o produto pede um número por dia, e só."*

Campos, nesta ordem:

1. **Turnos de funcionamento.** Dia da semana × turno (almoço, jantar). Um seletor visual, não uma lista de caixas soltas.
2. **Ocupação estimada por turno:** `cheio`, `metade`, `vazio`. Três botões, não um menu.
3. **Em que dias vale o benefício.** Mesmo seletor visual dos turnos, marcando os dias.
4. **Unidade de contagem** — `comanda` ou `pessoa` — e **fator pessoas por comanda**, com o rótulo em linguagem de dono: *"Quantas pessoas, em média, sentam por comanda?"*. O padrão é **2,0**, marcado como **estimativa editável**, e ao lado fica a origem: *informado por você* ou *padrão da categoria*.
5. **Opcionais, numa seção recolhida:** ticket médio (com a unidade dele ao lado, porque ticket por comanda e ticket por pessoa são números diferentes), pratos com preço e custo de matéria-prima, número de lugares.

**Uma regra de validação aparece na tela:** se o ticket estiver numa unidade e a contagem em outra sem o fator preenchido, o formulário avisa. Um erro de três pessoas por comanda lido como três pessoas infla o resultado em três vezes, e esse é exatamente o erro que esta tela evita.

---

## 7. Tela 2 — Grade do dia

É aqui que o dono informa a única coisa recorrente: **o total de clientes do dia**. O desenho inteiro desta tela existe para que isso custe um gesto.

- **Não há cadência obrigatória.** Nada de "um número por semana". A tela nunca cobra, nunca mostra ofensiva, nunca mostra sequência perdida.
- **Uma grade de dias**, onde o dono digita direto na célula; e uma **caixa de colagem** que aceita um mês inteiro de uma vez, separado por vírgula ou ponto e vírgula, com data em `dd/mm` ou `aaaa-mm-dd`.
- **Cada linha declara a sua unidade** (`comanda` ou `pessoa`), com o padrão vindo do perfil e editável por linha. O dono pode mudar a forma de contar no meio do ciclo.
- **Prévia antes de gravar.** O que foi colado aparece interpretado, linha a linha. Linha ruim é **ignorada com aviso na prévia**, nunca descartada em silêncio e nunca travando as outras.
- **Nada é gravado sem o clique de confirmação do dono.** O botão de confirmar é o único caminho de gravação, e isso é regra de privacidade, não detalhe de UX.
- **Dia em branco é estado normal**, desenhado como normal: cinza claro, sem ícone de erro, sem vermelho. Em algum lugar calmo da tela: *"faltam N dias de contagem para a leitura fechar"* — **dias**, nunca semanas.
- Um botão opcional de **ler arquivo** `.csv` ou `.txt`: ele lê o arquivo como texto, **joga o conteúdo dentro da mesma caixa de colagem** e some. Não é um caminho próprio, não tem tela própria e não tem prévia própria.

---

## 8. Tela 3 — Resultado, com o nível como estado

**Uma tela só.** Não existe "tela do básico" e "tela do completo": existe uma tela que muda de estado. O nível aparece como um indicador no topo, e o que muda é quanto ela consegue dizer.

De cima para baixo:

1. **A resposta, em uma frase, em linguagem de dono.** Não é um título, é a conclusão.
2. **O número principal**, desenhado pela regra da seção 9 — grande, com o nível de evidência colado e o fator ao lado.
3. **O intervalo**, quando existe: o produto diz uma faixa, não um ponto. Quando a faixa cruza o zero, o status é `inconclusivo` e a tela diz isso sem rodeio.
4. **Três números de apoio**, juntos e no mesmo tamanho, porque eles só fazem sentido lidos um ao lado do outro:
   - clientes a mais;
   - quanto do benefício foi para quem já viria (`canibalizados`);
   - margem incremental em reais.
   Mostrar o ganho sem o canibalizado seria vender como ganho o cliente que só mudou de dia.
5. **Os check-ins em três grupos**: primeira visita, retorno pela cartela, e quem já pedia delivery. É isto que separa cliente novo de cliente que já era seu.
6. **Taxa de cumprimento do sorteio**, quando houver: em quantos turnos o display ficou de fato na mesa.
7. **Cartões de ação** (seção 11), um ou dois.
8. **Um cartão de isenção**: *"faltam N semanas de isenção"*.
9. **Rodapé de dados sintéticos** (seção 12).

**No nível básico**, a tela não mostra clientes a mais, canibalização nem margem — essas chaves não existem. No lugar, ela mostra o que **já dá** para saber pelos check-ins, e diz, em uma frase, o que destravaria o resto. Nunca mostre `0` nem `—` no lugar de um número que não existe: o estado é "ainda não dá para saber", e ele tem texto próprio.

---

## 9. A hierarquia visual que o produto exige

**Esta seção é regra de produto, não enfeite. Se for quebrada, o produto mente.**

Todo número que fala de resultado aparece **sempre** como um conjunto de três coisas, juntas, no mesmo bloco visual, e nunca separadas por rolagem:

| Peça | O que é | Por que é obrigatória |
|---|---|---|
| **O número** | o `formatado` | é a resposta |
| **O nível de evidência** | `forte`, `média` ou `fraca`, com uma frase curta do que aquilo significa | o mesmo número vale coisas diferentes conforme o desenho que o produziu. Sem o nível, o dono lê um palpite como se fosse medição |
| **O fator pessoas por comanda** | `fatorAplicado`, com a origem (*informado por você* ou *padrão da categoria*) | se o fator estiver errado, o número erra na mesma proporção, e nenhuma conta percebe isso sozinha. O dono precisa ver de onde veio a multiplicação |

Construa isso como **um componente só**, `compostos/NumeroComEvidencia`, e use esse componente em toda tela que mostra número de resultado. Não reimplemente o arranjo em nenhuma tela: se existirem duas versões, uma vai divergir.

```tsx
// uso pretendido
<NumeroComEvidencia
  numero={leitura.numeros.clientes_a_mais}
  nivelEvidencia={leitura.nivelEvidencia}
  fatorAplicado={leitura.fatorAplicado}
  origemFator="padrao_categoria"
  intervalo={leitura.intervalo}
/>
```

Três coisas mais sobre hierarquia:

- **Evidência fraca nunca é desenhada como forte.** Não é só uma etiqueta diferente de cor: o número perde destaque, e a frase de conclusão muda de verbo. Com evidência fraca ou intervalo cruzando o zero, a tela **não pode usar nenhum verbo de ganho** — nada de *trouxe*, *rendeu*, *aumentou*, *ganhou*, *subiu*, *deu resultado*. Use *a leitura ainda não distingue*, *não dá para separar de variação normal*.
- **Nada de sigla nem nome técnico na tela.** Nem "RevPASH", nem "CMV", nem "DiD", nem "intervalo de confiança". Diga "custo da matéria-prima", "comparação entre turnos sorteados", "faixa".
- **O custo anda junto do ganho.** Nunca mostre a margem incremental sem o custo que a produziu na mesma tela.

---

## 10. Os estados, todos desenhados

Cada um destes é um estado de primeira classe, com desenho próprio. Nenhum deles é um erro.

| Estado | Como aparece |
|---|---|
| **Carregando** | esqueleto com a forma do conteúdo final, nunca um giro no meio da tela. O dono tem que ver que a tela está vindo, não que travou |
| **Vazio** | nenhum dia informado ainda. Diz o que fazer em uma frase e aponta o caminho mais barato (colar o mês inteiro), nunca uma ilustração com um texto genérico |
| **Leitura parcial, com dias faltando** | a leitura aparece com o que tem. Os dias em branco ficam visíveis na grade, em cinza calmo, e a tela diz *"faltam N dias de contagem"*. Não é aviso, não é alerta, não é vermelho: é informação |
| **Evidência fraca** | número sem destaque, selo de evidência fraca, frase que explica em linguagem de dono por que ainda não dá para afirmar, e o que mudaria isso |

Faça uma story, ou pelo menos uma rota de exemplo, para cada um dos quatro.

---

## 11. O cartão de ação: cinco campos fixos

O produto recomenda no máximo duas ações, e cada uma é um **cartão com exatamente cinco campos**, sempre na mesma ordem e sempre com o mesmo rótulo. Não resuma, não junte dois campos, não esconda nenhum atrás de "ver mais".

| Campo | Rótulo na tela | Exemplo |
|---|---|---|
| `oQue` | **O quê** | Display de mesa com QR e a frase do garçom |
| `quemFazQuando` | **Quem faz e quando** | Garçom, nos turnos sorteados desta semana. Nos outros, o display fica guardado |
| `quantoCusta` | **Quanto custa** | Impressão. O benefício já está no plano. Custo estimado: R$ 12,00 |
| `comoVamosSaber` | **Como vamos saber** | Primeiras visitas nos turnos ligados contra os desligados. Primeira leitura em 19/01, depois de 6 pares |
| `prontoQuando` | **Pronto quando** | O dono confirma, no fim de cada turno, se o display ficou na mesa |

Mais:

- `fraseAbertura` aparece **acima** dos cinco campos, como abertura do cartão. É o único texto do cartão escrito pelo modelo de linguagem.
- Quando `base === 'inferido'`, o cartão mostra um **aviso de conferir a regra no portal do programa**, e esse cartão **nunca** é o principal. Só cartão com `base === 'confirmado'` pode ter `principal: true`.
- O cartão principal tem destaque visual; o segundo é claramente secundário.
- Se sobrar qualquer `{{marcador}}` em algum dos cinco campos, isso é defeito. Nos mocks, nenhum campo contém chaves duplas.
- Faça o `CartaoDeAcao` por **composição**, não por uma lista de vinte props:

```tsx
<CartaoDeAcao acao={acao} leitura={leitura}>
  <CartaoDeAcao.Abertura />
  <CartaoDeAcao.Campos />
  <CartaoDeAcao.AvisoDePortal />
</CartaoDeAcao>
```

O cartão pai não precisa saber o que vai dentro do rodapé dele. É o mesmo padrão de inversão de controle que um `Dialog` usa com `Dialog.Header`, `Dialog.Body` e `Dialog.Footer`.

---

## 12. Tela 4 — Material de salão

O que o dono imprime e leva para o salão. **O garçom é a peça central**, porque é ele quem orienta o cliente na mesa.

1. **Display de mesa com QR** — imagem estática, com a frase curta.
2. **A frase do garçom** — grande, copiável com um clique, escrita para ser dita em voz alta.
3. **A tira do garçom** — uma tira para o bolso do avental, listando **exatamente os turnos sorteados da semana** em que o display deve ficar na mesa. Nos outros turnos, guardado.
**Não há um quarto item, e isso é decisão, não esquecimento.** A prévia da cartela foi cortada em 05/12: a cartela já é online no Comer Fora, então desenhá-la aqui redesenha superfície do iFood sem servir à medição. **Não coloque cartela, selos nem progresso de recompensa em tela nenhuma.** A cartela continua existindo como número — o custo rateado e o grupo "retorno pela cartela" na tela de resultado —, mas não como desenho.

Exigência de impressão: **o cartaz sai em uma página só**, com uma regra `@media print` que esconde navegação, botões e rodapé. Teste isso na pré-visualização de impressão do navegador.

---

## 13. Tela 5 — Limites, com as oito linhas

Uma tela própria, alcançável de qualquer lugar por um link discreto mas permanente no rodapé, chamado **"O que este produto não sabe"**.

Ela traz **oito linhas**, em linguagem de dono, cada uma com um título curto e um parágrafo. O conteúdo está fechado:

1. **Evidência.** Só a divulgação no salão é medida por sorteio. As outras alavancas usam comparação entre dias, mais fraca; antes e depois é mais fraco ainda. A tela sempre mostra qual nível está valendo.
2. **Sorteio.** Depende de o dono guardar o display nos turnos desligados. A taxa de cumprimento aparece na tela, e o vazamento entre turnos faz o efeito parecer menor, nunca maior.
3. **A entrada do dono.** Não há exigência de formato nem de cadência. O custo disso é que a data da primeira leitura não é previsível no cadastro, só estimada a cada entrada nova.
4. **A unidade de contagem.** Se o fator pessoas por comanda estiver errado, a margem erra na mesma proporção, e nenhuma conta percebe sozinha. Por isso o fator aparece ao lado do número que ele gerou.
5. **Regras do benefício.** Horário, pausa e limite de quantidade não aparecem nas fontes públicas. As recomendações que dependem disso dizem que é preciso conferir no portal.
6. **Isenção de 3 meses.** Vem de material público de parceiros e remete às condições atualizadas no portal. A regra pode mudar.
7. **Dados sintéticos.** Provam o método, não o efeito no mundo real.
8. **A dor do dono não foi validada com donos.** O diagnóstico vem de fonte pública e da observação do aplicativo, sem conversa nem pesquisa com dono de restaurante. As hipóteses estão escritas, e o que cada uma precisaria para ser testada também, mas nenhuma foi testada.

**O rodapé de dados sintéticos aparece em toda tela que mostra número** — as quatro telas, sem exceção. Faça dele um componente só, `compostos/RodapeDadosSinteticos`, com o texto em um lugar só, para que ele não divirja entre telas.

---

## 14. Proibido

Sem exceção, e isto não é preferência de estilo:

- **Nenhum logotipo do iFood, e nenhuma tela que se passe por comunicação oficial.** O nome "Comer Fora" aparece como contexto escrito, e o rodapé de que este não é um produto oficial do iFood fica visível. **A regra anterior, de identidade neutra e sem vermelho, caiu em 05/12 por instrução da Ana:** o produto usa o design system do iFood, o vermelho de marca e o branco, e o fluxo no mesmo esquema do Comer Fora. A objeção que motivava a proibição continua de pé e vira regra de uso, não de proibição — **a paleta é partida por função.** Vermelho de marca só em ação primária, item selecionado, selo e link. Em **dado** — número herói, nível de evidência, estado da leitura — não entra vermelho de marca nenhum: o número herói é tinta neutra, e o canal primário de distinção é preenchimento e forma. Cor de marca em cima de número faz "forte" e "ruim" lerem igual.
- **Nenhum texto que prometa pesquisa com donos.** Estão banidas da interface inteira, inclusive de rótulo, tooltip e texto de apoio, as expressões: *donos relatam*, *segundo os restaurantes*, *pesquisa com donos*, *entrevistamos*, *validado com*. O produto não falou com nenhum dono, e a tela não pode insinuar que falou.
- **Nenhum número nos mocks fora da tabela da seção 5.** Nada de preencher a tela com valores bonitos inventados. Se precisar de um número que não está lá, deixe o campo visivelmente vazio e me diga qual faltou.
- **Nenhuma chamada de rede dentro de componente.**
- **Nenhum número formatado ou calculado no front.**
- **Nenhuma ilustração genérica de banco de imagens**, nenhum emoji como ícone de estado, nenhum confete em sucesso. O produto fala de dinheiro apertado de restaurante: a seriedade é parte da mensagem.

---

## 15. Acessibilidade

Não como item de checklist, e sim como parte do desenho:

- **Contraste.** Todo texto atende WCAG AA: 4,5:1 no corpo, 3:1 no texto grande. Confira isso nos dois temas, claro e escuro. Os selos de evidência precisam atender o contraste **com o texto dentro deles**, não só contra o fundo da página.
- **Cor nunca é o único canal.** O nível de evidência tem **texto e forma**, não só cor: *forte*, *média* e *fraca* estão escritos, e os selos têm formas distinguíveis. Um dono com daltonismo precisa ler o nível, não deduzi-lo.
- **Foco visível em tudo.** Nada de `outline: none` sem substituto. Use o token `--cc-cor-foco`, com um anel de pelo menos 2px e afastado do elemento, visível nos dois temas.
- **Teclado do começo ao fim.** A grade do dia é navegável por `Tab` e setas; a caixa de colagem é alcançável por teclado; nenhum fluxo exige o mouse. A ordem de foco segue a ordem visual.
- **Leitor de tela nos números — e aqui está o cuidado principal.** Um número solto, lido em voz alta sem o nível de evidência, vira uma afirmação que o produto não sustenta. Então, em `NumeroComEvidencia`, o leitor de tela precisa ouvir **rótulo, valor, nível de evidência e fator numa frase só**. Use um texto acessível explícito no elemento que agrupa os três, e esconda dos leitores as peças decorativas:

```tsx
<div
  role="group"
  aria-label={`${numero.rotulo}: ${numero.formatado}. Evidência ${nivelEvidencia}. Fator ${fatorAplicado} pessoas por comanda, ${origemFator}.`}
>
  {/* as pecas visuais, com aria-hidden no que for decorativo */}
</div>
```

- **Estados anunciados.** Carregando e leitura parcial usam `aria-busy` e `aria-live="polite"` para que a mudança seja percebida sem ver a tela.
- **Semântica de verdade.** Botão é `<button>`, cabeçalho é `<h1>`…`<h3>` em ordem, a grade do dia é `<table>` com `<th scope>`, e cada campo de formulário tem `<label>` ligado — não `placeholder` no lugar de rótulo.
- Se der, rode `eslint-plugin-jsx-a11y` no projeto.

---

## 16. O que eu preciso receber de volta

Este front vai ser acoplado a um back já especificado. Entregue de um jeito que o acoplamento seja **importar tipo e trocar o mock pela chamada**, nunca reescrever componente:

1. **Componentes desacoplados de dados.** Todo componente recebe dado por `props`. Nenhum busca, nenhum deriva do estado global, nenhum conhece de onde o dado veio.
2. **Tipos exportados**, em `src/contratos/`, com os nomes de campo da seção 5 intactos, prontos para serem importados pelo back.
3. **Mocks isolados**, em `src/mocks/`, importados só pelas páginas e pelas stories. Trocar mock por dado real tem que ser mudar uma linha por tela.
4. **Zero chamada de rede** em qualquer lugar do código.
5. **Um arquivo de tokens só**, `src/estilos/tokens.css`, com os dois temas.
6. **Um `LEIA-ME.md`** curto, com: a árvore de `src/componentes/`, o que cada camada pode e não pode fazer, qual componente desenha qual tela, e — importante — **a lista do que você decidiu e eu não pedi**, para eu conferir antes de acoplar.

Comece pelos primitivos de `base/`, depois `compostos/NumeroComEvidencia` e `compostos/CartaoDeAcao`, e só então as telas. Se alguma coisa deste prompt estiver ambígua, escolha o caminho mais simples e escreva a escolha no `LEIA-ME.md` — não invente número nem texto para preencher buraco.

---

## 17. Correção de 05/12 — o seletor dos três e a tira de prontidão

**Esta seção é um acréscimo, escrito depois do resto do prompt.** Se você já
colou o prompt no Lovable, cole **só esta seção** como mensagem seguinte: nada
acima muda, e o que entra é a entrada do fluxo (ganha um seletor) e a tela 1
(ganha uma tira). Se ainda não colou, leia na ordem: isto vale sobre as seções
5 e 6.

### 17.1 A entrada do fluxo: três casos de demonstração

Antes da tela 1, o produto abre com a escolha de um entre **três restaurantes de
demonstração**. Não é tela de login nem onboarding longo: é um cartão por caso,
com um rótulo, uma linha de contexto e o estado em que a leitura dele está.

| Caso | Nível de evidência | Estado da leitura | O que ele mostra de diferente |
|---|---|---|---|
| **Caso 1** | forte | positivo | Sorteio fechado, com a semente e a taxa de cumprimento visíveis |
| **Caso 2** | média | positivo | Ganho real, mas com canibalização alta — o caso em que o número é bom e a leitura pede cuidado |
| **Caso 3** | fraca | **inconclusivo** | O caso honesto: o produto não sabe, e diz isso sem enfeite |

Quatro regras sobre esses três cartões:

- **Os nomes ainda não foram escolhidos, e a tela não depende disso.** Nenhum
  restaurante foi medido: a base é sintética inteira. Use um rótulo neutro no
  mock — "Restaurante 1", "Restaurante 2" e "Restaurante 3" servem. O que não
  pode mudar é o estado de cada cartão, porque é ele que a demonstração mostra.
- **Os nomes vêm dos dados, nunca do código da tela.** Eles moram no mock (e,
  no produto, no seed do banco). Nenhum componente escreve um nome de
  restaurante dentro de si. Se eu trocar um nome no mock, a tela inteira
  acompanha sem que você toque em componente.
- **O terceiro cartão não é um caso de erro.** `inconclusivo` é resultado
  legítimo e tem de ser desenhado com o mesmo cuidado dos outros dois — mesma
  tipografia, mesmo peso, sem cor de alerta, sem ícone de problema. Um produto
  que só mostra bem o caso bom está escondendo o caso ruim.
- **O seletor continua acessível depois.** Quem está dentro de um restaurante
  consegue voltar e trocar, sem perder o que preencheu.

```ts
export type RestauranteDemo = {
  id: string
  nome: string                 // vem do mock/seed, nunca escrito na tela
  contexto: string             // uma linha: bairro, tipo de casa
  nivel: NivelEvidencia
  status: StatusLeitura
}
```

### 17.2 A tira de prontidão, na tela 1

Enquanto o dono preenche o perfil, uma tira responde **a que nível de evidência
ele chega e em quanto tempo**. Ela atualiza a cada campo preenchido.

O que ela mostra, e nada além disso:

1. **O nível alcançável** — `forte`, `media` ou `fraca` —, com o mesmo
   componente de nível que você já usa no resultado.
2. **Os pares que faltam**, como `NumeroNomeado`.
3. **Os dias até fechar a primeira leitura**, como `NumeroNomeado`.
4. **O efeito mínimo previsto**, como `NumeroNomeado`.

```ts
export type Prontidao = {
  nivelAlcancavel: NivelEvidencia
  paresNecessarios: NumeroNomeado
  paresFaltantes: NumeroNomeado
  diasAteFechar: NumeroNomeado
  efeitoMinimoPrevisto: NumeroNomeado
  /** Tudo o que impede um nível melhor. Lista vazia = nada impede. */
  bloqueios: Bloqueio[]
}

export type Bloqueio = {
  /** Qual campo do perfil resolve este bloqueio. */
  campo: 'diasBeneficio' | 'turnos' | 'unidade'
  /** Frase de template, nunca escrita pelo modelo. */
  oQueFalta: string
  /** O nível a que o perfil chega se este bloqueio for resolvido. */
  nivelQueDestrava: NivelEvidencia
}
```

**É lista, e o item tem três campos — as duas coisas importam.** Um perfil pode
estar bloqueado por mais de um campo ao mesmo tempo: benefício nos sete dias
**e** unidade incoerente com o ticket. Um campo anulável obrigaria a tira a
escolher um e esconder o resto; com a lista, a tira pode renderizar só o
primeiro item e nada quebra. E o `nivelQueDestrava` é o que permite dizer ao
dono **o que ele ganha** ao resolver aquele bloqueio, em vez de só o que está
errado.

**Proibido, e há teste do meu lado que falha se aparecer:** o tipo `Prontidao`
não tem, e não pode ganhar, campo `score`, `pontuacao` ou `percentual`. Nada de
nota de 0 a 100, barra de progresso, anel de completude ou porcentagem de
preenchimento. O motivo é o mesmo do produto inteiro: **número sem método não
entra na tela**, e um índice desses seria exatamente isso — um número bonito que
ninguém sabe recalcular. A tira é feita de números nomeados, cada um com
unidade e rótulo, ou não é feita.

**Dois mocks, e são estes:**

| Perfil | `nivelAlcancavel` | `paresNecessarios` | `diasAteFechar` | `bloqueios` |
|---|---|---|---|---|
| Almoço e jantar, benefício em **dois** dias da semana | `forte` | `4` | `28` | `[]` |
| Benefício nos **sete** dias da semana | `fraca` | — | — | um item, `campo: 'diasBeneficio'`, `nivelQueDestrava: 'forte'` |

O segundo caso é a razão de a tira existir. Benefício todo dia não deixa dia de
comparação, e sem comparação não há leitura forte. **A tira informa e não
impede:** o formulário grava do mesmo jeito, o botão de salvar não desabilita, e
o `oQueFalta` do bloqueio explica o que mudaria o resultado — *"com o benefício em
todos os dias não sobra dia de comparação; limitar a dois ou três dias leva a
leitura a forte"*. Avisar é respeito; travar é paternalismo.

**Onde ela fica.** Presa ao fim do formulário da tela 1, visível enquanto se
preenche, sem empurrar os campos para fora da tela. Não é modal, não é toast,
não desaparece sozinha.

**Acessibilidade.** A tira é uma `region` com `aria-label` próprio e
`aria-live="polite"`: quem usa leitor de tela ouve a mudança quando ela
acontece, sem que o foco salte do campo que está preenchendo. Cada número vai
no mesmo padrão `role="group"` da seção 15, para ser ouvido como uma frase
inteira: rótulo, valor, unidade.

### 17.3 Números novos liberados para mock

Acrescente estes à tabela da seção 5. Continuam valendo as duas regras: nenhum
outro número inventado, e todo número chega com `formatado` pronto.

| nome | formatado | rótulo |
|---|---|---|
| `pares_necessarios` | `4` | pares de turno até a primeira leitura |
| `dias_ate_fechar` | `28` | dias até a primeira leitura fechar |
| `efeito_minimo_previsto` | `13` | menor efeito que dá para enxergar com este perfil |

O `pares_necessarios` aparece com `6` na tabela da seção 5 e com `4` aqui: são
perfis diferentes, e é justamente isso que a tira mostra. Não unifique os dois.
