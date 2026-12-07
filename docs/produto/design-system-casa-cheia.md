# Design system do Casa Cheia

Padrão visual do produto na identidade do iFood Comer Fora. **Cada valor de cor,
tipografia, espaço e raio aqui ou tem procedência medida, ou está marcado como
aproximação.** Nada foi escrito de memória.

Medição feita em **05/12/2026**.

> **Casa Cheia não é produto oficial do iFood.** É protótipo de case técnico.
> Não usa o logotipo do iFood, não usa a tipografia do iFood, e a frase
> "não é produto oficial do iFood" fica visível no rodapé de toda tela — não
> só no README.

---

## 1. A decisão de identidade, e por que ela precisa estar escrita

### O conflito

Duas seções do repositório proíbem o que este documento faz:

| Onde | O que diz |
|---|---|
| `docs/historico/proposta-anterior/escopo-mvp-casa-cheia.md` §14 | "Sem logo nem identidade visual do iFood; 'Comer Fora' aparece só como contexto do produto." |
| `docs/historico/proposta-anterior/prompt-lovable-front.md` §14 | "Nenhum logotipo, cor de marca, tipografia de marca ou elemento de identidade visual do iFood. (…) Em particular, não use vermelho como cor de marca." |

A instrução de usar a identidade é posterior e explícita, com o enquadramento
"como um case usa: sem se passar por comunicação oficial". **Ela vale.** As duas
§14 precisam de ajuste por quem é dono desses arquivos.

### Mas a objeção de design por trás delas é real, e foi acatada

A §14 dá duas razões. Elas não valem o mesmo:

| Razão da §14 | Estado |
|---|---|
| "é a pior escolha para uma interface que precisa distinguir *ruim* de *forte*" | **Resolvida, e é o que molda este documento.** A paleta foi partida em duas por função: marca e dado. O vermelho não toca número, faixa, rosca, degrau de evidência nem barra. Não há como confundir identidade com estado, porque identidade e estado não compartilham um único token. |
| "é lido como a marca" | **De pé.** `#eb0033` é o vermelho *atual* do iFood. A mitigação é não usar logotipo, não usar a tipografia deles, nomear o produto de Casa Cheia e carimbar o rodapé em toda tela. |

### A saída de emergência

Se a decisão virar, **troque só estes cinco tokens por tema** e nada mais:
`--cc-cor-acento`, `--cc-cor-acento-hover`, `--cc-cor-acento-pressed`,
`--cc-cor-acento-suave`, `--cc-cor-acento-forte`. Dez linhas.

Todo o resto — neutros, foco, escala tipográfica, espaçamento, raio, elevação,
motion e a paleta de dado inteira — **é estrutura medida, não é identidade do
iFood**, e continua valendo com qualquer acento.

---

## 2. De onde vieram os valores

O iFood publica os tokens do design system interno em CSS aberto. O prefixo é
`--ifdl-` (iFood Design Language; o nome interno do sistema é "Pomodoro").

| Fonte | O que saiu dela |
|---|---|
| `https://parceiros.ifood.com.br/_next/static/css/4a7dbb02b4ddb268.css`, bloco `:root,[data-theme=light]` | 478 tokens de tema claro: cor, tipografia, espaço, raio, elevação, motion |
| `https://gestordepedidos.ifood.com.br/styles.cccb71cec72d755a.css` | Corroboração dos mesmos valores; 477 tokens de tema escuro |
| `https://parceiros.ifood.com.br/` e `/restaurante` | Uso real em produto: frequência de raio, proporção de vermelho, ausência de caixa alta, ausência de sombra em cartão |

Marcação de procedência usada nos comentários do CSS:

| Marca | Significa |
|---|---|
| `ifdl <token>` | Valor medido, token original citado |
| `derivado` | Calculado a partir de um valor `ifdl` ou de uma regra fechada |
| `corrigido` | Valor `ifdl` que **reprova em WCAG AA**; o hex original fica no comentário |
| `achado 2` | Regra de cor para dado (seção 5 deste documento) |
| `subst.` | **Substituição declarada** — não é do iFood e não finge ser |
| `mantido` | Já estava certo no front e não mudou |

### Dois achados que vale registrar

1. **`#EA1D2C` é legado.** É o vermelho que todo mundo usa de memória e ele
   **não existe no sistema atual** do iFood. Sobrevive só no blog WordPress,
   que está migrando. O vermelho de marca hoje é **`#eb0033`**.
2. **Marca ≠ erro, por token.** O vermelho crítico do iFood é outro:
   `#cc0000` como texto, `#ff4747` como fundo. São tokens distintos lá, e são
   tokens distintos aqui.

### O que não foi possível medir

A vitrine do consumidor (403 anti-bot), a área logada do Portal, manual de
marca público, espessura do traço dos ícones, e o fundo forte de sucesso.
Nada acima depende desses.

---

## 3. A regra de cor, em uma frase

> **O vermelho de marca é cor de identidade e nunca é cor de dado.**

| | Paleta de marca | Paleta de dado |
|---|---|---|
| **Entra em** | Botão primário, estado selecionado (chip, aba, cartão), selo e contador, link, barra de etapa, ícone de ênfase | Número, faixa de intervalo, rosca de check-ins, degrau de evidência, barra de decomposição |
| **Nunca entra em** | Fundo de página, fundo de cartão, cabeçalho de tabela, texto corrido, borda estrutural — **e qualquer dado** | — (ela não contém a cor de marca) |

Medido no produto deles e vale aqui: **branco como fundo aparece 111×; vermelho
como área preenchida, 38×.** O vermelho é acento, nunca superfície.

---

## 4. Tokens

Arquivo único, `src/estilos/tokens.css`. Trocar o tema inteiro é trocar este
arquivo e mais nada.

```css
:root {
  /* --- SUPERFÍCIE E TEXTO ------------------------------------------------ */
  --cc-cor-fundo:              #ffffff;  /* ifdl --ifdl-background-color-primary */
  --cc-cor-superficie:         #ffffff;  /* ifdl: o cartão NÃO tem fundo próprio;
                                            ele se separa por borda, não por fill */
  --cc-cor-superficie-inset:   #f5f5f5;  /* ifdl background-secondary */
  --cc-cor-superficie-inset-2: #e0e0e0;  /* ifdl background-tertiary */
  --cc-cor-texto:              #151515;  /* ifdl --ifdl-text-color-primary */
  --cc-cor-texto-secundario:   #666666;  /* ifdl --ifdl-text-color-secondary */
  --cc-cor-texto-desabilitado: #a3a3a3;  /* ifdl text-color-disabled (isento 1.4.3) */

  /* --- ACENTO (IDENTIDADE) — ver a seção 1 ------------------------------- */
  --cc-cor-acento:         #eb0033;  /* ifdl --ifdl-background-color-brand-primary */
  --cc-cor-acento-hover:   #d8002f;  /* derivado: #eb0033 + camada preta 8% */
  --cc-cor-acento-pressed: #c5002b;  /* derivado: #eb0033 + camada preta 16% */
  --cc-cor-acento-suave:   #ffebef;  /* ifdl rampa 96 */
  --cc-cor-acento-texto:   #ffffff;  /* ifdl: 4,58:1 sobre #eb0033 — passa AA raspando */
  --cc-cor-acento-forte:   #a30023;  /* ifdl rampa 32 — acento como TEXTO sobre
                                        acento-suave; o #eb0033 reprova ali (4,01) */

  /* --- FOCO -------------------------------------------------------------- */
  --cc-cor-foco: #0069a3;  /* corrigido; ifdl outline-brand é #0083cc, que dá 4,10
                              sobre branco e reprova como TEXTO de link. #0069a3 = 5,92.
                              NUNCA é o vermelho: no ifdl o foco é azul, não a marca. */
  --cc-cor-foco-contraste: #ffffff;

  /* --- BORDAS ------------------------------------------------------------ */
  --cc-cor-borda:          #ebebeb;  /* ifdl --ifdl-outline-color-default — decorativa */
  --cc-cor-borda-caminho:  #cccccc;  /* ifdl outline de caminho — stepper, trilho */
  --cc-cor-borda-controle: #7b7b7b;  /* derivado: menor cinza da rampa ifdl que passa
                                        3:1 sobre branco (4,23). Campo e botão
                                        secundário PRECISAM disso (WCAG 1.4.11) */

  /* --- SEMÂNTICAS (fora do dado) ----------------------------------------- */
  --cc-cor-sucesso-texto:   #00753d;  /* ifdl text-color-success */
  --cc-cor-aviso-texto:     #8a5c00;  /* corrigido; ifdl #a36d00 dá 4,19 e reprova AA */
  --cc-cor-aviso-fundo:     #fff8eb;  /* ifdl background-warning-subdued — usado SÓ no
                                         aviso de portal da alavanca `inferido` */
  --cc-cor-aviso-forte:     #ffc347;  /* ifdl background-warning */
  --cc-cor-info-texto:      #0069a3;  /* corrigido, mesmo motivo do foco */
  --cc-cor-info-fundo:      #ebf8ff;  /* ifdl background-info-subdued */
  --cc-cor-critico-texto:   #cc0000;  /* ifdl text-color-critical — ERRO. Marca ≠ erro */
  --cc-cor-critico-forte:   #ff4747;  /* ifdl background-critical */
  --cc-cor-critico-suave:   #ffebeb;  /* ifdl background-critical-subdued */
  --cc-cor-desabilitado-fundo: #ebebeb;  /* ifdl botão desabilitado */
  --cc-cor-desabilitado-texto: #8f8f8f;  /* ifdl botão desabilitado (isento 1.4.3) */

  /* --- DADO — paleta própria, SEM a cor de marca ------------------------- */
  /* O canal primário é o PREENCHIMENTO (sólido / hachurado / contorno).
     A cor é o canal secundário — a seção 8 mostra por quê. */
  --cc-cor-dado-medido:        #2e74b8;  /* achado 2 — azul; 4,88 sobre fundo */
  --cc-cor-dado-neutro:        #525252;  /* achado 2 — "já pedia delivery"; 7,81 */
  --cc-cor-dado-contraponto:   #38184a;  /* achado 2 — ameixa, matiz 278°;
                                            69° longe da marca (347°). 15,02 */
  --cc-cor-dado-zero:          #8f8f8f;  /* achado 2 — linha do zero; 3,23 (1.4.11) */
  --cc-cor-dado-texto-interno: #ffffff;  /* texto DENTRO da rosca: 4,5:1 contra o
                                            preenchimento, não contra a página */
  --cc-cor-dado-contorno:      #151515;  /* inconclusivo é contorno em cor de texto
                                            CHEIA, nunca cinza-desabilitado */

  /* --- EVIDÊNCIA — é dado, então sai da paleta de dado -------------------- */
  --cc-cor-evidencia-forte:  #2e74b8;  /* = dado-medido; 3 degraus sólidos */
  --cc-cor-evidencia-media:  #525252;  /* = dado-neutro; 2 sólidos + 1 contorno */
  --cc-cor-evidencia-fraca:  #151515;  /* = dado-contorno; 1 sólido + 2 contorno */

  /* --- CAMADA TRANSLÚCIDA (hover/pressed) -------------------------------- */
  --cc-camada-hover:   rgba(0, 0, 0, 0.08);   /* ifdl */
  --cc-camada-pressed: rgba(0, 0, 0, 0.16);   /* ifdl */

  /* --- ESPAÇAMENTO — escada de 4px; 7/9/11/13/15 fora da escala ifdl ------ */
  --cc-espaco-micro: 0.125rem; /*   2px  ifdl */
  --cc-espaco-0:  0;           /*   0px  ifdl */
  --cc-espaco-1:  0.25rem;     /*   4px  ifdl */
  --cc-espaco-2:  0.5rem;      /*   8px  ifdl */
  --cc-espaco-3:  0.75rem;     /*  12px  ifdl */
  --cc-espaco-4:  1rem;        /*  16px  ifdl */
  --cc-espaco-5:  1.25rem;     /*  20px  ifdl */
  --cc-espaco-6:  1.5rem;      /*  24px  ifdl */
  --cc-espaco-7:  1.75rem;     /*  28px  FORA da escala ifdl — não usar em código novo */
  --cc-espaco-8:  2rem;        /*  32px  ifdl */
  --cc-espaco-9:  2.25rem;     /*  36px  FORA — não usar em código novo */
  --cc-espaco-10: 2.5rem;      /*  40px  ifdl */
  --cc-espaco-11: 2.75rem;     /*  44px  FORA — não usar em código novo */
  --cc-espaco-12: 3rem;        /*  48px  ifdl */
  --cc-espaco-13: 3.25rem;     /*  52px  FORA — não usar em código novo */
  --cc-espaco-14: 3.5rem;      /*  56px  ifdl */
  --cc-espaco-15: 3.75rem;     /*  60px  FORA — não usar em código novo */
  --cc-espaco-16: 4rem;        /*  64px  ifdl */
  --cc-espaco-17: 5rem;        /*  80px  ifdl */
  --cc-espaco-18: 7.5rem;      /* 120px  ifdl */
  --cc-espaco-19: 10rem;       /* 160px  ifdl */
  --cc-espaco-20: 12.5rem;     /* 200px  ifdl */

  /* --- GRADE (ifdl, redefinida por breakpoint no fim do arquivo) --------- */
  --cc-gutter:        0.5rem;  /*  8px ifdl sm 320–767 */
  --cc-margem-pagina: 1.5rem;  /* 24px ifdl sm */

  /* --- TIPOGRAFIA — UMA família, hierarquia por tamanho e peso ----------- */
  --cc-fonte-corpo:  'Inter', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif;  /* subst. */
  --cc-fonte-titulo: var(--cc-fonte-corpo);  /* subst. — MESMA família, de propósito */
  --cc-fonte-numero: var(--cc-fonte-corpo);  /* subst. */
  --cc-numero-tabular: 'tnum' 1, 'zero' 1;   /* derivado: grade e rosca pedem
                                                algarismo de largura fixa */

  --cc-peso-regular: 400;  /* ifdl */
  --cc-peso-medio:   500;  /* ifdl — é o peso do BOTÃO, não 600 nem 700 */
  --cc-peso-forte:   700;  /* ifdl */

  --cc-tamanho-numero-destaque:       4.5rem;   /* 72px ifdl — mantido */
  --cc-tamanho-numero-destaque-fraco: 2.5rem;   /* 40px ifdl — evidência fraca PERDE
                                                   destaque; é um degrau, não cor */
  --cc-tamanho-numero-apoio: 2rem;      /* 32px ifdl — mantido */
  --cc-tamanho-titulo:       1.75rem;   /* 28px ifdl — era 1.875rem (30px), fora da escala */
  --cc-tamanho-subtitulo:    1.125rem;  /* 18px ifdl — mantido */
  --cc-tamanho-corpo:        1rem;      /* 16px ifdl — era .9375rem (15px), fora */
  --cc-tamanho-apoio:        0.875rem;  /* 14px ifdl — era .8125rem (13px), fora */
  --cc-tamanho-pequeno:      0.75rem;   /* 12px ifdl — era .6875rem (11px), fora.
                                           O ifdl tem 10px; 12px é piso por acessibilidade */

  --cc-entrelinha-12: 1rem;     /* 16px ifdl */
  --cc-entrelinha-14: 1.25rem;  /* 20px ifdl */
  --cc-entrelinha-16: 1.5rem;   /* 24px ifdl */
  --cc-entrelinha-18: 1.5rem;   /* 24px ifdl */
  --cc-entrelinha-28: 2rem;     /* 32px ifdl */
  --cc-entrelinha-32: 2.5rem;   /* 40px ifdl */
  --cc-entrelinha-40: 3rem;     /* 48px ifdl */
  --cc-entrelinha-72: 5rem;     /* 80px ifdl */
  --cc-linha-corpo:  1.5;  /* corrigido de 1.6 — 16×1,6 = 25,6px, fora da grade de 4 */
  --cc-linha-titulo: 1.2;  /* mantido */

  --cc-tracking-loose:  0.125rem;   /*  2px ifdl */
  --cc-tracking-normal: 0;          /*  0   ifdl */
  --cc-tracking-tight:  -0.0625rem; /* -1px ifdl */
  --cc-tracking-super:  -0.125rem;  /* -2px ifdl */

  /* --- RAIO -------------------------------------------------------------- */
  --cc-raio-0:    0;         /* ifdl none */
  --cc-raio-sm:   0.25rem;   /*  4px ifdl */
  --cc-raio-md:   0.5rem;    /*  8px ifdl */
  --cc-raio-re:   0.75rem;   /* 12px ifdl */
  --cc-raio-lg:   1rem;      /* 16px ifdl */
  --cc-raio-xl:   1.5rem;    /* 24px ifdl */
  --cc-raio-pill: 9999px;    /* ifdl */
  --cc-raio-circulo: 100%;   /* ifdl */
  --cc-raio-cartao:      var(--cc-raio-md);   /*  8px ifdl — mantido */
  --cc-raio-controle:    var(--cc-raio-re);   /* 12px ifdl — era .375rem (6px) */
  --cc-raio-controle-sm: var(--cc-raio-md);   /*  8px ifdl — botão sm */
  --cc-raio-selo:        var(--cc-raio-pill); /* ifdl: chip e avatar são pill — era 2rem */

  /* --- ELEVAÇÃO ---------------------------------------------------------- */
  --cc-sombra-cartao: none;  /* ifdl: o cartão padrão NÃO tem sombra. É borda 1px. */
  --cc-sombra-menor:  0 1px 6px   rgba(0, 0, 0, 0.08);  /* ifdl lower */
  --cc-sombra-baixa:  0 2px 8px   rgba(0, 0, 0, 0.16);  /* ifdl low */
  --cc-sombra-alta:   0 6px 12px  rgba(0, 0, 0, 0.16);  /* ifdl high — dropdown */
  --cc-sombra-maior:  0 10px 20px rgba(0, 0, 0, 0.16);  /* ifdl higher — modal */
  --cc-sombra-topo:   0 -1px 12px rgba(0, 0, 0, 0.16);  /* ifdl top — barra inferior */

  /* --- BORDA E TRAÇO ----------------------------------------------------- */
  --cc-borda-fina:   1px;  /* ifdl hairline — mantido */
  --cc-borda-media:  2px;  /* ifdl thin */
  --cc-borda-grossa: 4px;  /* ifdl thick */
  --cc-borda-foco:   2px;  /* ifdl thin — mantido */
  --cc-foco-afastamento: 2px;  /* derivado — é isto que faz o anel PASSAR sobre o
                                  botão primário (1,29:1 se encostar) */

  /* --- LAYOUT ------------------------------------------------------------ */
  --cc-largura-conteudo:   77.375rem; /* 1238px ifdl — era 72rem (1152px) */
  --cc-largura-formulario: 48rem;     /* 768px — mantido (início do md do ifdl) */
  --cc-largura-menu:       15rem;     /* 240px APROXIMAÇÃO — não medido no ifdl */
  --cc-altura-cabecalho:   4rem;      /* 64px APROXIMAÇÃO — cai na escala de espaço */
  --cc-alvo-toque:         2.75rem;   /* 44px WCAG 2.5.5. FORA da escala de espaçamento
                                         de propósito: é ergonomia, não ritmo */

  /* --- DADO: FORMA ------------------------------------------------------- */
  --cc-trilho-altura:      0.75rem;  /* 12px achado 2 */
  --cc-trilho-alvo:        2.75rem;  /* 44px achado 2 */
  --cc-hachura-espessura:  0.125rem; /* 2px achado 2 — 1px some no tema escuro */
  --cc-hachura-passo:      0.375rem; /* 6px derivado — listra 2px + vão 4px */
  --cc-hachura-angulo-abaixo-zero: 45deg;  /* achado 2 */
  --cc-hachura-angulo-ja-delivery: 135deg; /* achado 2 */
  --cc-contorno-espessura: 0.125rem; /* 2px derivado — o canal "ainda não se sabe" */
  --cc-degrau-largura:  0.375em;  /* achado 2 — em `em`, escala com o texto ao lado */
  --cc-degrau-altura-1: 0.5em;    /* achado 2 */
  --cc-degrau-altura-2: 0.75em;   /* achado 2 */
  --cc-degrau-altura-3: 1em;      /* achado 2 */
  --cc-degrau-vao:      0.125em;  /* derivado */

  /* --- MOTION ------------------------------------------------------------ */
  --cc-tempo-instantaneo: 0ms;    /* ifdl instantly */
  --cc-tempo-imediato:    50ms;   /* ifdl immediately */
  --cc-tempo-rapido:      100ms;  /* ifdl quickly  — HOVER usa este */
  --cc-tempo-pronto:      250ms;  /* ifdl promptly — TROCA DE ESTADO usa este */
  --cc-tempo-lento:       400ms;  /* ifdl slowly */
  --cc-aceleracao:         ease;        /* ifdl */
  --cc-aceleracao-entrada: ease-in;     /* ifdl */
  --cc-aceleracao-ambas:   ease-in-out; /* ifdl */
}

.dark {
  --cc-cor-fundo:              #04040f;  /* ifdl dark background */
  --cc-cor-superficie:         #12121b;  /* derivado — no escuro o cartão PRECISA de
                                            fill: a borda sozinha some */
  --cc-cor-superficie-inset:   #1b1b26;  /* derivado */
  --cc-cor-superficie-inset-2: #25252f;  /* derivado */
  --cc-cor-texto:              #ffffff;  /* ifdl dark text */
  --cc-cor-texto-secundario:   #b8b8b8;  /* ifdl rampa 72 */
  --cc-cor-texto-desabilitado: #7b7b7b;  /* ifdl rampa 56 */

  /* ACENTO — ifdl: como FUNDO escurece, como TEXTO clareia. São dois valores. */
  --cc-cor-acento:         #c01d31;  /* ifdl: marca como fundo, no escuro */
  --cc-cor-acento-hover:   #b11b2d;  /* derivado: camada preta 8% */
  --cc-cor-acento-pressed: #a11829;  /* derivado: camada preta 16% */
  --cc-cor-acento-suave:   #2a0a12;  /* derivado */
  --cc-cor-acento-texto:   #ffffff;  /* ifdl — 6,07 sobre #c01d31 */
  --cc-cor-acento-forte:   #fa5266;  /* ifdl: marca como TEXTO, no escuro */

  --cc-cor-foco:           #4db8f0;  /* derivado do #0083cc clareado — 9,16 */
  --cc-cor-foco-contraste: #04040f;

  --cc-cor-borda:          #2e2e3a;  /* derivado */
  --cc-cor-borda-caminho:  #45454f;  /* derivado */
  --cc-cor-borda-controle: #6e6e7d;  /* derivado — 3,71 sobre superfície (1.4.11) */

  --cc-cor-sucesso-texto:  #4ecb8f;  /* derivado */
  --cc-cor-aviso-texto:    #ffc347;  /* ifdl background-warning, virado texto */
  --cc-cor-aviso-fundo:    #2a2008;  /* derivado — 10,05 com o texto acima */
  --cc-cor-aviso-forte:    #ffc347;  /* ifdl */
  --cc-cor-info-texto:     #4db8f0;  /* derivado */
  --cc-cor-info-fundo:     #0a1e2a;  /* derivado */
  --cc-cor-critico-texto:  #ff8080;  /* derivado — 8,40 sobre fundo */
  --cc-cor-critico-forte:  #ff4747;  /* ifdl */
  --cc-cor-critico-suave:  #2a0a0a;  /* derivado */
  --cc-cor-desabilitado-fundo: #25252f;  /* derivado */
  --cc-cor-desabilitado-texto: #6e6e7d;  /* derivado */

  /* DADO no escuro: o azul NÃO clareia, e o contraponto INVERTE. Ver seção 8. */
  --cc-cor-dado-medido:        #2f6fc4;  /* achado 2 — 4,07 sobre fundo */
  --cc-cor-dado-neutro:        #a3a3a3;  /* achado 2 — 8,09 */
  --cc-cor-dado-contraponto:   #e8cdf5;  /* achado 2 — matiz 281°, par do #38184a. 14,07 */
  --cc-cor-dado-zero:          #6e6e7d;  /* achado 2 — 4,07 */
  --cc-cor-dado-texto-interno: #ffffff;  /* MAS o contraponto claro usa #04040f */
  --cc-cor-dado-contorno:      #ffffff;  /* cor de texto CHEIA */

  --cc-cor-evidencia-forte: #2f6fc4;
  --cc-cor-evidencia-media: #a3a3a3;
  --cc-cor-evidencia-fraca: #ffffff;

  /* A camada PRETA do ifdl some sobre #04040f (medido: 1,00× — hover invisível).
     Os dois tokens ifdl ficam, para fundo colorido; superfície transparente usa
     a camada clara. É a única divergência deliberada do ifdl neste arquivo. */
  --cc-camada-hover:         rgba(0, 0, 0, 0.08);        /* ifdl */
  --cc-camada-pressed:       rgba(0, 0, 0, 0.16);        /* ifdl */
  --cc-camada-hover-clara:   rgba(255, 255, 255, 0.08);  /* derivado */
  --cc-camada-pressed-clara: rgba(255, 255, 255, 0.16);  /* derivado */

  --cc-sombra-cartao: none;
}

@media (min-width: 768px)  { :root { --cc-gutter: 1rem;   --cc-margem-pagina: 2rem; } }
@media (min-width: 1140px) { :root { --cc-gutter: 1.5rem; --cc-margem-pagina: 3rem; } }
@media (min-width: 1366px) { :root { --cc-gutter: 1.5rem; --cc-margem-pagina: 4rem; } }

html { font-size: 100%; }

body {
  background: var(--cc-cor-fundo);
  color: var(--cc-cor-texto);
  font-family: var(--cc-fonte-corpo);
  font-size: var(--cc-tamanho-corpo);
  line-height: var(--cc-entrelinha-16);
  font-weight: var(--cc-peso-regular);
  -webkit-font-smoothing: antialiased;
}

/* Todo número de resultado usa algarismo tabular: a grade do dia e a rosca
   dependem de largura fixa para não dançar entre estados. */
.numero-valor, table td, table th, .grade-do-dia input {
  font-variant-numeric: tabular-nums slashed-zero;
  font-feature-settings: var(--cc-numero-tabular);
}

/* Foco: o AFASTAMENTO não é estética. O anel encostado no botão primário dá
   1,29:1 contra #eb0033 e reprova. Afastado, ele cai sobre a página: 5,92. */
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: var(--cc-borda-foco) solid var(--cc-cor-foco);
  outline-offset: var(--cc-foco-afastamento);
  border-radius: inherit;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
  }
}
```

### A ponte com o Tailwind v4

Em `src/styles.css`. Só o que muda de estrutura está aqui; o resto é mapeamento
direto token a token.

```css
@import 'tailwindcss';
@import './estilos/tokens.css';

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background:  var(--cc-cor-fundo);
  --color-foreground:  var(--cc-cor-texto);
  --color-card:        var(--cc-cor-superficie);
  --color-primary:            var(--cc-cor-acento);
  --color-primary-foreground: var(--cc-cor-acento-texto);
  --color-muted:            var(--cc-cor-superficie-inset);
  --color-muted-foreground: var(--cc-cor-texto-secundario);
  --color-accent:            var(--cc-cor-acento-suave);
  --color-accent-foreground: var(--cc-cor-acento-forte);

  /* A CORREÇÃO. Estava: --color-destructive -> --cc-cor-evidencia-fraca.
     Isso fundia três coisas que o ifdl separa por token e que o produto PRECISA
     separar: ERRO (#cc0000), MARCA (#eb0033) e EVIDÊNCIA FRACA (um nível de
     confiança, que nem é cor — é contorno).
     Consequência real: um <Alert variant="destructive"> e um selo de evidência
     fraca sairiam do mesmo hex, e o dono leria "a leitura é fraca" como
     "deu erro". Agora destructive é só erro. */
  --color-destructive:            var(--cc-cor-critico-texto);
  --color-destructive-foreground: var(--cc-cor-fundo);

  --color-border: var(--cc-cor-borda);
  --color-input:  var(--cc-cor-borda-controle);  /* campo precisa de 3:1, não de #ebebeb */
  --color-ring:   var(--cc-cor-foco);

  /* Dado em namespace próprio, para `grep` provar que nenhum gráfico
     usa `primary` ou `destructive`. */
  --color-dado-medido:      var(--cc-cor-dado-medido);
  --color-dado-neutro:      var(--cc-cor-dado-neutro);
  --color-dado-contraponto: var(--cc-cor-dado-contraponto);
  --color-dado-zero:        var(--cc-cor-dado-zero);
  --color-dado-contorno:    var(--cc-cor-dado-contorno);
  --color-evidencia-forte:  var(--cc-cor-evidencia-forte);
  --color-evidencia-media:  var(--cc-cor-evidencia-media);
  --color-evidencia-fraca:  var(--cc-cor-evidencia-fraca);

  /* Espaçamento: 7, 9, 11, 13 e 15 NÃO são expostos de propósito — existem no
     CSS para não quebrar quem já consome, e somem da API de classe. */
  --spacing-micro: var(--cc-espaco-micro);
  --spacing-1:  var(--cc-espaco-1);   --spacing-2:  var(--cc-espaco-2);
  --spacing-3:  var(--cc-espaco-3);   --spacing-4:  var(--cc-espaco-4);
  --spacing-5:  var(--cc-espaco-5);   --spacing-6:  var(--cc-espaco-6);
  --spacing-8:  var(--cc-espaco-8);   --spacing-10: var(--cc-espaco-10);
  --spacing-12: var(--cc-espaco-12);  --spacing-14: var(--cc-espaco-14);
  --spacing-16: var(--cc-espaco-16);  --spacing-17: var(--cc-espaco-17);
  --spacing-18: var(--cc-espaco-18);  --spacing-19: var(--cc-espaco-19);
  --spacing-20: var(--cc-espaco-20);  --spacing-alvo: var(--cc-alvo-toque);

  --radius-cartao:      var(--cc-raio-cartao);
  --radius-controle:    var(--cc-raio-controle);
  --radius-controle-sm: var(--cc-raio-controle-sm);
  --radius-selo:        var(--cc-raio-selo);

  --font-sans: var(--cc-fonte-corpo);
  --container-conteudo: var(--cc-largura-conteudo);
}
```

---

## 5. Tipografia

### `[SUBSTITUIÇÃO DECLARADA]` — Inter

`iFood RC Textos` é fonte própria, servida do domínio do iFood, e **não pode ser
usada aqui**. Inter **não é a fonte do iFood e não imita a fonte do iFood** —
ela reproduz a *regra* medida, não o desenho.

A regra medida, que é o que dá para reproduzir:

> **Uma família só** para título e corpo. A hierarquia é tamanho e peso, nunca
> troca de família. Pesos 400/500/700. Sem caixa alta. Tracking negativo em
> título grande. Entrelinha na grade de 4px.

O front tinha **duas famílias** (DM Sans + Manrope), e isso contrariava a regra
direto. Por que Inter entre as disponíveis:

1. Tem **400/500/700 exatos** no Google Fonts. O 500 é o que mais importa: é o
   peso do botão no iFood, e é o peso que DM Sans e Manrope entregam com
   desenhos diferentes entre si.
2. **Algarismo tabular (`tnum`) e zero cortado (`zero`).** Este produto é uma
   grade de números que o dono digita e uma rosca com número dentro. Sem largura
   fixa, a coluna dança a cada tecla. Nenhum outro critério pesou tanto.
3. **Aguenta tracking de −2px em 72px** sem fechar os contratipos.
4. **É deliberadamente neutra**, e isso é a favor: uma substituta "parecida com
   a deles" iria na direção errada de um produto que não é oficial.

**Atalho legítimo, se não quiser fonte nova:** manter DM Sans e apagar Manrope.
Resolve a regra da família única com um `import` a menos. Perde o `tnum`
confiável — aí `font-variant-numeric: tabular-nums` vai no CSS na mão.

### A escala

| Token | rem | px | Serve a quê | Peso | Entrelinha | Tracking |
|---|---|---|---|---|---|---|
| `numero-destaque` | 4.5 | **72** | O número principal da tela de resultado. Um por tela. | 700 | 80px | −2px |
| `numero-destaque-fraco` | 2.5 | **40** | **O mesmo número com evidência fraca.** Perder destaque é um degrau de tamanho, não de cor. | 700 | 48px | −1px |
| `numero-apoio` | 2 | **32** | Os números de apoio, lado a lado, no mesmo tamanho. | 700 | 40px | −1px |
| `titulo` | 1.75 | **28** | `<h1>` da tela (era 30px, fora da escala) | 700 | 32px | −1px |
| `subtitulo` | 1.125 | **18** | `<h2>`/`<h3>`, rótulo dos cinco campos do cartão | 500 | 24px | 0 |
| `corpo` | 1 | **16** | Texto corrido, `<label>`, botão `lg` (era 15px, fora) | 400 | 24px | 0 |
| `apoio` | 0.875 | **14** | Apoio, botão `sm` e `md`, célula de tabela (era 13px, fora) | 400 | 20px | 0 |
| `pequeno` | 0.75 | **12** | Selo, rodapé, unidade ao lado do número (era 11px, fora) | 500 | 16px | 0 |

**Caixa alta não existe.** Medido: 5 `text-transform` em ~900 KB de CSS, nenhum
em botão. Botão é sentence case, peso 500. Vale para selo e cabeçalho de coluna
também.

O piso de 12px é decisão nossa: o iFood tem 10px na escala. Acessibilidade sobre
fidelidade.

---

## 6. Estados

### A técnica, que é o achado mais aproveitável

Hover e pressed **não trocam o hex**. Sobrepõem camada preta translúcida. Um par
de valores serve a toda cor de botão, em qualquer tema.

```css
.cc-superficie-interativa {
  background-image: linear-gradient(var(--camada, transparent), var(--camada, transparent));
  transition: background-color var(--cc-tempo-rapido) var(--cc-aceleracao),
              box-shadow    var(--cc-tempo-pronto) var(--cc-aceleracao-ambas);
}
.cc-superficie-interativa:hover:not(:disabled)  { --camada: var(--cc-camada-hover); }
.cc-superficie-interativa:active:not(:disabled) { --camada: var(--cc-camada-pressed); }
```

Resolvidos, para quem não puder usar gradiente:

| Base | hover (preto 8%) | pressed (preto 16%) |
|---|---|---|
| `#eb0033` acento | `#d8002f` | `#c5002b` |
| `#ffffff` superfície | `#ebebeb` | `#d6d6d6` |
| `#f5f5f5` inset | `#e1e1e1` | `#cecece` |
| `#c01d31` acento escuro | `#b11b2d` | `#a11829` |
| `#12121b` superfície escura *(camada clara)* | `#25252d` | `#38383f` |
| `#04040f` fundo escuro *(camada clara)* | `#181822` | `#2c2c35` |

### Botão

Comum a todos: `border: 0` · `display: inline-flex` · `gap: 8px` ·
`min-width: 64px` · peso **500** · sentence case · transição 100ms.

| Tamanho | Padding | Fonte | Raio | Altura |
|---|---|---|---|---|
| `sm` | 8px 12px | 14/16 | 8px | 32px |
| `md` | 12px | 14/16 | 12px | 40px |
| `lg` | 12px | 16/24 | 12px | 48px |

**`lg` é o padrão do produto** em toda ação de salvar, confirmar e colar. `sm` e
`md` ficam abaixo dos 44px de alvo de toque, e o dono usa isso no celular, em pé,
no salão. `sm` só em densidade de tabela no desktop, com `::before` esticando o
alvo para 44px.

| Estado | `primario` | `secundario` | `texto` |
|---|---|---|---|
| normal | fundo acento · texto branco · sem borda | fundo branco · borda 1px acento · texto acento | transparente · texto tinta |
| hover | camada 8% → `#d8002f` | camada 8% → fundo `#ebebeb` **+ texto vira `--cc-cor-acento-hover`** | camada 8% (clara no `.dark`) |
| pressed | camada 16% → `#c5002b` | camada 16% + texto `--cc-cor-acento-pressed` | camada 16% |
| foco | `outline: 2px solid var(--cc-cor-foco); outline-offset: 2px` | idem | idem |
| desabilitado | fundo `#ebebeb` · texto `#8f8f8f` · `cursor: not-allowed` | igual ao primário (**perde a borda de acento**) | texto desabilitado |
| carregando | `aria-busy="true"`, largura travada, rótulo trocado por esqueleto. Nunca giro no meio da tela | idem | idem |

> **Dois defeitos corrigidos na medição.**
> O botão **secundário** em hover, pela técnica pura do iFood, deixa `#eb0033`
> sobre `#ebebeb` = **3,85:1** e reprova AA — exatamente quando o dedo está nele.
> Por isso o texto escurece no hover: `#c01d31` sobre `#ebebeb` = **5,10:1**.
> E o **afastamento do foco** não é enfeite: `#0069a3` encostado em `#eb0033` dá
> **1,29:1**. Com `outline-offset: 2px` o anel cai sobre a página: **5,92:1**.

### Campo

Raio 12px · altura mínima 48px · fonte **16px** (abaixo disso o iOS dá zoom no
foco) · `<label>` sempre ligado, nunca `placeholder` no lugar.

| Estado | Desenho |
|---|---|
| normal | fundo branco · borda 1px `--cc-cor-borda-controle` (4,23:1) · texto tinta |
| hover | borda `--cc-cor-texto-secundario`, sem camada (campo não é superfície clicável) |
| foco | borda 2px foco + `outline: 2px solid` afastado 2px |
| desabilitado | fundo `#ebebeb` · borda `--cc-cor-borda` · texto desabilitado |
| **inválido** | borda crítica + `aria-invalid` + mensagem ligada por `aria-describedby`. **Só em erro de verdade.** Dia em branco e leitura inconclusiva nunca usam este estado |

### Chip, aba e cartão

| Componente | Selecionado |
|---|---|
| **Chip** (turno, dia) | fundo acento · texto branco · **mais** `aria-pressed="true"` **mais** um `✓` desenhado |
| **Aba / link de menu** | texto tinta · **peso 500** · barra inferior 2px de acento · `aria-current="page"`. Cor nunca é o único canal |
| **Cartão** | borda 2px de acento · **mais** `aria-selected` · **mais** um rótulo textual. Nunca pinta o fundo de acento |

O cartão em repouso tem `box-shadow: none` — borda 1px e nada mais. Hover só se
o cartão inteiro for clicável. **Sombra é só para o que flutua**: modal,
dropdown, toast, barra fixa.

**Cartão desabilitado não existe**, e isso é regra de produto: leitura
inconclusiva, dia em branco e nível fraco são estados de primeira classe, com
texto próprio.

---

## 7. Quando cada componente se usa

| Componente | Quando usar | Quando **não** usar | O que usar no lugar |
|---|---|---|---|
| `Botao primario lg` | A única ação principal da tela | Duas na mesma tela; navegação | A segunda vira `secundario`; navegação é link |
| `Botao secundario` | Ação alternativa ao lado da principal | Como principal por ser "mais discreto" | `primario`, e tire a outra ação da tela |
| `Botao texto` | Terciária dentro de um bloco | Para a ação que grava dado | `primario` |
| `Campo` | Entrada com `<label>` | Escolha entre ≤3 opções; turno × dia | 3 opções = 3 botões; turno × dia = seletor visual |
| `Selo` (estático) | Nível de evidência, unidade, origem do fator | Como botão | `Chip` |
| `Chip` (interativo) | Turno, dia, ocupação — multi-escolha visível | Mais de ~8 opções | `Campo` com `<select>` |
| `Cartao` | Agrupar um assunto com borda | Para dar sombra e "destacar" | Destaque é borda 2px de acento |
| `NumeroComEvidencia` | **Todo** número de resultado, sem exceção | Nunca remontar o arranjo na tela | Só este componente |
| `NumeroComEvidencia` destaque | O número principal, com evidência forte ou média | Com evidência fraca, ou faixa cruzando o zero | A variante fraca: 40px em vez de 72px |
| Trilho / barra de dado | Grandeza medida, com o canal de preenchimento | Progresso de preenchimento de formulário | **Nada.** Barra de progresso e percentual são proibidos |
| Hachura 45° | Medido, mas **não** é ganho novo | Para "carregando" ou "sem dado" | Esqueleto · contorno |
| Hachura 135° | Grupo "já pedia delivery" | Qualquer outro grupo | Sólido ou contorno |
| Contorno | **Ainda não se sabe** | Para desabilitado | `--cc-cor-desabilitado-*` |
| Âmbar | **Só** o aviso de conferir a regra no portal (alavanca `inferido`) | Em qualquer resultado | **Não existe.** Não há estado de aviso em resultado |
| `destructive` / crítico | Erro de verdade: falha ao gravar, linha ilegível | Evidência fraca; status negativo; inconclusivo | Paleta de dado + texto. Nenhum destes é erro |
| Acento (marca) | Botão primário, selecionado, selo, link, barra de etapa, ícone de ênfase | **Fundo de página, fundo de cartão, cabeçalho de tabela, texto corrido, borda estrutural — e qualquer dado** | Neutro para estrutura; paleta de dado para dado |
| Sombra | Modal, dropdown, toast, barra fixa | Cartão em repouso | Borda 1px |

---

## 8. Contraste, medido

Fórmula WCAG 2.x sobre luminância relativa sRGB. **49 pares conferidos, 2
reprovações, ambas em valor cru do próprio iFood, ambas corrigidas.**

### Tema claro

| Par | Cores | Razão | Mínimo | |
|---|---|---|---|---|
| texto sobre fundo | `#151515` / `#ffffff` | **18,26** | 4,5 | ✅ |
| texto secundário sobre fundo | `#666666` / `#ffffff` | **5,74** | 4,5 | ✅ |
| **branco sobre marca** | `#ffffff` / `#eb0033` | **4,58** | 4,5 | ✅ raspando |
| **marca como texto sobre branco** | `#eb0033` / `#ffffff` | **4,58** | 4,5 | ✅ raspando |
| marca como texto sobre marca-suave | `#eb0033` / `#ffebef` | **4,01** | 4,5 | ❌ **reprova** |
| ↳ corrigido | `#a30023` / `#ffebef` | **7,12** | 4,5 | ✅ |
| branco sobre marca hover / pressed | `#ffffff` / `#d8002f` · `#c5002b` | **5,30** · **6,16** | 4,5 | ✅ |
| foco sobre página | `#0069a3` / `#ffffff` | **5,92** | 3 | ✅ |
| borda de controle sobre superfície | `#7b7b7b` / `#ffffff` | **4,23** | 3 | ✅ |
| crítico como texto | `#cc0000` / `#ffffff` | **5,89** | 4,5 | ✅ |
| aviso iFood cru sobre aviso-fundo | `#a36d00` / `#fff8eb` | **4,19** | 4,5 | ❌ **reprova** |
| ↳ corrigido | `#8a5c00` / `#fff8eb` | **5,50** | 4,5 | ✅ |
| **dado medido** sobre fundo | `#2e74b8` / `#ffffff` | **4,88** | 3 | ✅ |
| **dado neutro** sobre fundo | `#525252` / `#ffffff` | **7,81** | 3 | ✅ |
| **dado contraponto** sobre fundo | `#38184a` / `#ffffff` | **15,02** | 3 | ✅ |
| **dado zero** sobre fundo | `#8f8f8f` / `#ffffff` | **3,23** | 3 | ✅ raspando |
| **texto branco dentro do medido** | `#ffffff` / `#2e74b8` | **4,88** | 4,5 | ✅ |
| evidência fraca: contorno em cor de texto | `#151515` / `#ffffff` | **18,26** | 3 | ✅ |

### Tema escuro

| Par | Cores | Razão | Mínimo | |
|---|---|---|---|---|
| texto sobre fundo / superfície | `#ffffff` / `#04040f` · `#12121b` | **20,40** · **18,62** | 4,5 | ✅ |
| texto secundário sobre superfície | `#b8b8b8` / `#12121b` | **9,38** | 4,5 | ✅ |
| branco sobre marca-fundo | `#ffffff` / `#c01d31` | **6,07** | 4,5 | ✅ |
| marca como texto | `#fa5266` / `#04040f` · `#12121b` | **6,28** · **5,73** | 4,5 | ✅ |
| foco | `#4db8f0` / `#04040f` · `#12121b` | **9,16** · **8,36** | 3 | ✅ |
| borda de controle sobre superfície | `#6e6e7d` / `#12121b` | **3,71** | 3 | ✅ |
| crítico como texto | `#ff8080` / `#04040f` | **8,40** | 4,5 | ✅ |
| aviso sobre aviso-fundo | `#ffc347` / `#2a2008` | **10,05** | 4,5 | ✅ |
| **dado medido** | `#2f6fc4` / `#04040f` · `#12121b` | **4,07** · **3,72** | 3 | ✅ |
| **dado neutro** | `#a3a3a3` / `#04040f` | **8,09** | 3 | ✅ |
| **dado contraponto** | `#e8cdf5` / `#04040f` | **14,07** | 3 | ✅ |
| evidência fraca: contorno | `#ffffff` / `#04040f` | **20,40** | 3 | ✅ |

> **Cuidado com o texto dentro da rosca no tema escuro.** O padrão é `#ffffff`,
> que serve ao medido (5,01). Mas **o contraponto `#e8cdf5` é claro e precisa de
> texto `#04040f`** (14,07). Texto interno é função do preenchimento, não
> constante global.

> **Dois valores do iFood passam raspando** e ficam marcados: branco sobre
> `#eb0033` e `#eb0033` sobre branco dão **4,58** — margem de 0,08. Qualquer
> deslocamento do vermelho derruba os dois de uma vez. Se o acento mudar,
> remeça este par antes de qualquer outra coisa.

### O que a medição de daltonismo mudou

Simulação de protanopia e deuteranopia (Viénot/Brettel/Mollon 1999), mais o
teste mecânico de escala de cinza.

**O par óbvio não funciona.** Azul `#15508f` × ameixa média `#7a2f5e` dá
**1,03:1 em deuteranopia** — indistinguíveis. Nenhum par azul/ameixa ou
azul/terra de luminância parecida passa de ~1,3.

Isso **confirma por medição a regra do preenchimento**: a cor não aguenta
sozinha, e o canal primário tem de ser sólido / hachurado / contorno.

| Par | Protanopia | Deuteranopia | **Escala de cinza** |
|---|---|---|---|
| claro `#2e74b8` × `#38184a` | 3,50 | 2,92 | **3,06** ✅ |
| escuro `#2f6fc4` × `#e8cdf5` | 3,14 | 3,65 | **3,46** ✅ |
| *(descartado)* `#15508f` × `#7a2f5e` | 1,35 | **1,03** | 1,07 ❌ |

Duas consequências que a medição impôs:

1. **No tema escuro o contraponto inverte** — ameixa escura vira ameixa clara.
   Clarear o azul junto (o reflexo natural) derruba a separação em cinza para
   1,47. O azul fica praticamente igual nos dois temas; só o contraponto migra.
2. **O contraponto é matiz 278–281°, violeta, não 310° magenta.** Em 310° ele se
   aproxima perigosamente do vermelho de marca (347°) sob protanopia. Em 278° a
   distância é de 69°, e contraponto × marca dá **3,87 em deuteranopia**.

**O que ainda não separa, e precisa ser sabido:** `medido × neutro` dá **1,60 em
cinza** no claro. Os dois grupos só se distinguem **pela hachura**. Se alguém
desenhar os três grupos de check-in só com cor, o gráfico quebra para daltônicos
**e** na impressão. É a primeira coisa a conferir em revisão de tela.

---

## 9. Os componentes do domínio

Base e compostos seguem as regras acima. Estes cinco são do produto e não
existem em biblioteca nenhuma.

| Componente | O que é | A regra que não pode quebrar |
|---|---|---|
| **`NumeroComEvidencia`** | Valor + unidade + rótulo + nível, num arranjo único | Todo número de resultado passa por ele. Com evidência fraca, o destaque cai de 72px para 40px — o degrau é de tamanho, nunca de cor |
| **Escada de evidência** | Três degraus, cheios ou vazios | Em `em`, escala com o texto ao lado. Nunca cinza apagado: fraca é contorno em cor de texto cheia |
| **Trilho de intervalo** | A faixa, o ponto mais provável e a linha do zero | O zero sempre aparece. Inconclusivo é o trilho em contorno, sem ponto e sem número |
| **Barra de decomposição** | Ganho novo × já viria × já pedia delivery | Sólido / hachura 45° / hachura 135°. Listra de 2px no mínimo — 1px some no tema escuro |
| **Cartão de ação** | Frase de abertura do modelo + cinco campos de template | A frase de abertura é o **único** campo do LLM. Rodapé fixo: "Esta é uma recomendação. Quem decide é você, e nada acontece no seu restaurante sem você." |

---

## 10. O que ficou decidido sem ninguém pedir

Em ordem de quanto precisa ser conferido rápido.

1. **`#eb0033` como acento, contra a §14 dos dois documentos.** Isolado em cinco
   tokens por tema. **Precisa de decisão antes do congelamento de 07/12.**
2. **Inter em vez de DM Sans.** Troca a família que já está no repositório. O
   atalho (manter DM Sans, apagar Manrope) está na seção 5 e é legítimo.
3. **Quatro tamanhos de fonte trocados** (corpo 15→16, apoio 13→14, pequeno
   11→12, título 30→28). Muda a densidade de toda tela já construída.
4. **`numero-destaque-fraco` de 40px.** A regra manda o número perder destaque
   com evidência fraca, mas não diz quanto. 72→40 é escolha nossa, e é um degrau
   da escala medida.
5. **`--cc-sombra-cartao` virou `none`.** Achatamento visível em toda tela, de
   uma linha só.
6. **Três valores do iFood corrigidos por reprovarem AA** (`#a36d00` → `#8a5c00`;
   `#eb0033` como texto sobre suave → `#a30023`; `#0083cc` → `#0069a3` no foco e
   no informativo). O hex original ficou em todos os comentários.
7. **`--cc-cor-borda-controle` não existe no iFood medido.** Foi criado porque
   `#ebebeb` em campo reprova 1.4.11, e sem ele todo formulário fica inacessível.
8. **`--cc-camada-hover-clara` no escuro**, divergindo do "um par serve a tudo".
   Medido: a camada preta sobre `#04040f` dá 1,00× — hover literalmente invisível.
9. **Texto do botão secundário escurece no hover.** Sem isso, 3,85 e reprova.
10. **`lg` (48px) como botão padrão do produto**, não `md`.
11. **Piso de 12px na fonte pequena**, embora o iFood tenha 10px.
12. **Contraponto de dado invertido no escuro e movido para 278°.** Ambas por
    medição, documentadas na seção 8.
13. **`--cc-espaco-7/9/11/13/15` podados da API do Tailwind**, mantidos no CSS.
14. **`--cc-largura-conteudo` em 77.375rem (1238px).** Número feio em código, mas
    é o valor medido. Trocar por 72rem redondo é uma linha e não derruba nada.

### Marcado como aproximação, porque não foi medido

| Token | Valor | Por quê |
|---|---|---|
| `--cc-largura-menu` | 240px | Não existe no CSS público do iFood |
| `--cc-altura-cabecalho` | 64px | Idem; cai na escala de espaço, mas é chute |
| Espessura do traço dos ícones | — | Icon font, não foi possível medir |
| `--cc-fonte-*` | Inter | **Substituição declarada.** Não é a fonte do iFood |

---

## 11. O que precisa mudar fora deste documento

Nada abaixo é editável por quem escreveu este arquivo. Vai para quem é dono.

| Arquivo | O que está errado |
|---|---|
| `docs/historico/proposta-anterior/escopo-mvp-casa-cheia.md` §14 | Proíbe a identidade visual do iFood, que agora é a decisão. Precisa de ajuste ou de aviso de superseded |
| `docs/historico/proposta-anterior/prompt-lovable-front.md` §14 | Idem, com a proibição explícita do vermelho |
| `docs/historico/proposta-anterior/escopo-mvp-casa-cheia.md` §8 | Lista `gerar_material` como ferramenta do agente. A spec §8.1 tem três, todas de leitura, e há teste que falha se o agente ganhar ferramenta de escrita. A §9 tem aviso de superseded; a §8 não tem |
| `docs/historico/proposta-anterior/prompt-lovable-front.md` §17.1 | O título diz "três restaurantes **com nome**" e a primeira frase diz "com o nome", mas o corpo três linhas abaixo diz que os nomes não foram escolhidos |
