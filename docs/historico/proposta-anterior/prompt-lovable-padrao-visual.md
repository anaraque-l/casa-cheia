# Prompt para o Lovable — levar o front do verde genérico ao padrão Casa Cheia

> **Este arquivo virou a especificação da migração, e não texto para colar.**
>
> Ele nasceu como prompt para o Lovable. Em 05/12/2026 a decisão mudou: o front não
> é melhorado lá dentro — ele migra para este repositório já com o padrão visual
> aplicado. O que você lê abaixo continua valendo palavra por palavra, mas como
> *especificação do que foi feito aqui*, não como instrução a colar em outro lugar.
>
> O que a migração mediu e usou deste arquivo:
>
> - O conjunto de tokens do passo 1 virou `estilos/tokens.css`. A medição mostrou que
>   ele é **superconjunto estrito** dos 45 nomes `--cc-*` que a folha vinda do Lovable
>   usa: zero faltando. Por isso o padrão inteiro entrou sem reescrever componente.
> - A ponte do passo 2 está em `app/globals.css`, com as duas correções que o passo
>   descreve (`--color-destructive` e `--color-input`).
> - Trocar o token **não bastou**. Na página viva, o número de destaque saiu em
>   vermelho de marca sobre fundo tingido de marca — o par que este arquivo mede em
>   4,01 e reprova em AA. A causa não era o token: eram as regras da folha, que
>   apontavam dado para token de marca. Nove regras foram corrigidas para restaurar
>   a partição marca × dado do passo 5.
> - Os passos 6, 7 e 8 (painel do agente, tira de prontidão e humano no laço)
>   descrevem tela que ainda não existe no repositório. Continuam sendo o que falta
>   construir, e é aqui que estão escritos.
>
> A seção "O que não mudar" e a lista de verificação do fim continuam sendo o
> critério de pronto.

---

## O que você vai fazer

O front hoje usa uma paleta verde genérica. Você vai trocá-la pelo padrão visual do
Casa Cheia, que é derivado do **iFood Design Language** — o design system público do
iFood, de nome interno Pomodoro. Não é tema novo inventado: quase todo valor abaixo
foi lido do sistema deles. Onde um valor foi alterado, o comentário diz o original e
o motivo, e o motivo é sempre o mesmo — contraste medido que reprovava em WCAG AA.

São oito passos. Faça na ordem; o passo 2 depende do 1.

---

## A regra que vale mais que todas as outras

**A paleta é partida por função, e as duas metades não se encostam.**

| Metade | Onde entra | Cor |
|---|---|---|
| **Marca** | Ação primária, item selecionado, selo, link | O vermelho `#eb0033` |
| **Dado** | Número herói, nível de evidência, estado da leitura, barra, rosca, degrau | **Nenhum vermelho de marca.** Azul, cinza e ameixa, e o canal primário é **preenchimento**, não cor |

Por que isso não é preferência de estilo: se a cor da marca encostar num número,
"evidência forte" e "resultado ruim" passam a ser lidos como a mesma coisa, porque
são o mesmo vermelho. O produto inteiro existe para separar essas duas leituras.
Um número herói em vermelho de marca destrói o produto, mesmo ficando bonito.

Três regras que saem dessa:

1. **Vermelho de marca nunca toca número, barra, rosca, degrau de evidência ou
   estado de leitura.** Nem como fundo, nem como texto, nem como borda.
2. **Erro não é marca.** Erro é `#cc0000` em texto e `#ff4747` em fundo. São tokens
   diferentes do vermelho de marca de propósito, mesmo parecendo próximos.
3. **Foco é azul, nunca vermelho.** É assim no sistema do iFood e é assim aqui.

---

## Passo 1 — substituir o bloco de tokens

Crie `src/estilos/tokens.css` com exatamente este conteúdo. Se já existir um bloco
de variáveis de cor no `index.css`, **apague-o**; não deixe os dois convivendo.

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

---

## Passo 2 — a ponte com o Tailwind v4

O projeto usa Tailwind v4, então os tokens precisam virar utilitários via
`@theme inline`. Substitua o bloco equivalente no `src/index.css` por este:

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

**Três armadilhas nessa ponte, e a segunda já estava no projeto:**

1. `--color-destructive` **não** pode apontar para o token de evidência fraca. Se
   apontar, você funde três coisas que precisam ser distintas: erro de sistema,
   cor de marca e nível de evidência baixo. Ele aponta para `--cc-cor-critico-texto`.
2. `--color-input` **não** pode ser `--cc-cor-borda` (`#ebebeb`). Essa borda é
   decorativa e dá 1,24:1 contra o branco — um campo com ela reprova o critério
   1.4.11 do WCAG, que exige 3:1 para contorno de controle. Use
   `--cc-cor-borda-controle` (`#7b7b7b`, que dá 4,23:1).
3. **Nenhum hex literal em componente.** Se você precisar de uma cor que não está
   nos tokens, pare e me diga qual faltou, em vez de escrever o valor na mão.

---

## Passo 3 — tipografia

**Uma família só, hierarquia por tamanho e peso.** Nada de uma fonte para título e
outra para número.

A fonte do iFood é proprietária e não está disponível. Use **Inter** — é uma
substituição declarada, não um palpite: mesma classificação (grotesca neutra),
mesma altura-x alta, e tem algarismo tabular, que a grade de turnos e a rosca
exigem. Carregue só os pesos 400, 500 e 700.

Dois detalhes que mudam o resultado mais do que parecem:

- **O peso do botão é 500, não 600 nem 700.** É o valor do sistema do iFood, e o
  front hoje provavelmente usa 600.
- **Todo número em tabela, grade ou rosca usa `font-variant-numeric` tabular**
  (já no token `--cc-numero-tabular`). Sem isso as colunas de número dançam quando
  o valor muda.

**O piso de tamanho é 12px.** O sistema do iFood tem um degrau de 10px; aqui ele
não é usado, porque 10px num produto que fala de dinheiro de restaurante é um
problema de acessibilidade, não uma escolha de densidade.

---

## Passo 4 — estados, e a técnica que vale copiar

**Hover e pressed nunca trocam o hex.** Eles sobrepõem uma camada translúcida
preta sobre a cor base: 8% no hover, 16% no pressed. Isso é a técnica do sistema do
iFood, e ela é melhor que variantes porque funciona sobre qualquer base — inclusive
as que você ainda não criou — sem precisar de um token novo por estado.

```css
.botao-primario {
  background: var(--cc-cor-acento);
  color: var(--cc-cor-acento-texto);
}
.botao-primario:hover {
  background-image: linear-gradient(var(--cc-camada-hover), var(--cc-camada-hover));
}
.botao-primario:active {
  background-image: linear-gradient(var(--cc-camada-pressed), var(--cc-camada-pressed));
}
```

**Duas correções medidas, e as duas são defeitos reais que a técnica pura cria:**

1. **Botão secundário no hover.** Aplicar a camada ao fundo deixa o texto vermelho
   sobre `#ebebeb`, o que dá **3,85:1 e reprova AA**. No secundário, escureça
   também o texto para `--cc-cor-acento-hover` (`#d8002f`), que sobe para 5,10:1.
2. **Anel de foco encostado no botão primário.** O azul do foco contra o vermelho
   do botão dá **1,29:1** — o anel some. Use `outline-offset: 2px`, que joga o anel
   sobre a página branca e leva o contraste a 5,92:1.

O anel de foco é `2px solid var(--cc-cor-foco)` com `outline-offset: 2px`, em todo
elemento focalizável. **Nunca `outline: none` sem substituto visível.**

Alvo de toque mínimo de **44×44px** em qualquer controle clicável, inclusive botão
de ícone.

---

## Passo 5 — os componentes de dado, onde a forma manda

Esta é a parte em que o front hoje está mais longe do padrão, e não é questão de cor.

**O canal primário de distinção é o preenchimento.** A cor é secundário. Isso não é
preferência: simulando daltonismo (protanopia e deuteranopia), o par mais óbvio da
paleta de dado cai para **1,03:1** — some por completo. Quem enxerga a diferença por
cor perde a informação inteira. Quem enxerga por preenchimento não perde nada.

Os quatro preenchimentos, e cada um significa uma coisa:

| Preenchimento | Significado |
|---|---|
| **Sólido** | Medido, e é ganho novo |
| **Hachura a 45°** | Medido, mas não é ganho novo |
| **Hachura a 135°** | Já pedia delivery |
| **Contorno** | Ainda não se sabe |

Consequências diretas no desenho:

- **O número herói é tinta neutra** (`--cc-cor-texto`), nunca vermelho, nunca verde,
  nunca colorido por ser bom ou ruim.
- **A escada de evidência tem três degraus e a diferença é quantos estão sólidos**:
  forte = 3 sólidos, média = 2 sólidos + 1 contorno, fraca = 1 sólido + 2 contorno.
  O nível também muda o **tamanho** do número: evidência fraca usa
  `--cc-tamanho-numero-destaque-fraco` (40px) em vez de 72px. Evidência baixa perde
  destaque, e perde por tamanho, não por cor.
- **O caso inconclusivo é contorno em cor de texto cheia**, nunca cinza de
  desabilitado. Ele não é erro nem ausência: é um resultado legítimo, e tem que ser
  desenhado com o mesmo cuidado dos outros.
- **Um ponto fraco conhecido, para você olhar com atenção:** o azul de "medido" e o
  cinza de "neutro" ficam a apenas **1,60:1 em escala de cinza**. Esses dois se
  separam **só** pela hachura. Em qualquer tela onde os dois apareçam juntos, confira
  que a hachura está visível antes de considerar a tela pronta.

---

## Passo 6 — o painel do agente, que é componente novo

Hoje a tela mostra só o texto que a IA escreveu, e esconde o raciocínio. Isso faz a
inteligência artificial parecer enfeite quando ela é a parte mais trabalhosa do
produto. Crie um componente que mostra o trabalho, encostado no cartão de ação:

> **O agente olhou 6 alavancas. 3 cabiam nesta casa. Ele escolheu 2.**
>
> E, abaixo, a lista das que cabiam — cada uma com o motivo pelo qual coube —, com
> as escolhidas marcadas.

Regras desse painel:

- **O motivo é texto fixo, vindo dos dados, nunca escrito pela IA.** O motor já
  devolve cada alavanca elegível acompanhada do seu motivo. O painel só exibe.
- **A marcação de "escolhida" não é só cor.** Use um ícone ou um rótulo junto, pelo
  mesmo motivo do passo 5.
- **Nenhum número inventado.** Se os números de alavancas não vierem nos dados do
  mock, deixe o espaço visivelmente vazio e me diga qual faltou.
- É uma `region` com `aria-label` próprio, e a lista é uma lista de verdade (`ul`),
  não `div`s empilhadas.

Esse painel é o componente mais importante deste passo a passo inteiro. Ele não
acrescenta nenhuma capacidade nova ao produto — só torna visível um julgamento que
já acontece e que hoje ninguém vê.

---

## Passo 7 — a tira de prontidão aponta para um caso

Quando alguém monta o próprio perfil, ainda não existe nenhum dado de check-in dessa
casa. A tira de prontidão já diz a que nível de evidência aquele perfil chega e em
quantos dias. Acrescente a ela um ponteiro para o caso de demonstração que está
naquele mesmo nível:

| Nível que o perfil alcança | Caso para onde apontar |
|---|---|
| forte | Restaurante 1 |
| média | Restaurante 2 |
| fraca / inconclusivo | Restaurante 3 |

Com um texto do tipo *"Seu perfil chega a forte. Veja como fica uma leitura forte."*

**A regra inegociável aqui:** o cartão do caso tem que dizer, de forma visível e sem
precisar de hover, que aquela leitura é **de outro restaurante**. Sem isso, a pessoa
lê os números do caso como se fossem dela, e o produto passa a mostrar número
inventado com outro nome — que é exatamente o que ele existe para não fazer.

A tira **informa e não impede**: nenhum campo trava, nenhum botão desabilita.

---

## Passo 8 — o humano no laço, e ele precisa estar na tela

Este produto não executa nada em nome do dono, e a tela tem que deixar isso óbvio
em vez de deixar implícito. O padrão é sempre o mesmo: **o agente propõe, o dono
decide, e nada acontece sem a decisão dele.**

O que isso exige de desenho, em quatro pontos concretos:

1. **Todo cartão de ação termina na escolha do dono.** Três opções visíveis, no
   próprio cartão, sem menu escondido: *"Vou fazer"*, *"Não vou fazer"* e
   *"Ajustar"*. A terceira importa tanto quanto as outras duas, porque a
   recomendação quase nunca cabe exatamente como veio.
2. **Não existe botão que aplique nada sozinho.** Nenhuma ação do cartão muda preço,
   cardápio, campanha ou qualquer outra coisa no restaurante. O produto escreve o que
   fazer; quem faz é a casa. Se aparecer no desenho um botão que executa, ele está
   errado e sai.
3. **Quando o texto da IA não passa na trava de números, o cartão mostra o texto de
   reserva e diz que é o de reserva.** Não é defeito escondido: é o produto contando
   ao dono que, naquele cartão, quem escreveu foi o modelo fixo e não o modelo de
   linguagem. Um selo discreto de origem do texto resolve.
4. **A tira de prontidão avisa e não trava.** Perfil que só alcança evidência fraca
   grava igual, com o bloqueio explicado ao lado. Avisar é respeito; impedir é
   paternalismo.

O painel do passo 6 faz parte deste passo: mostrar quais alavancas couberam e por que
é o que permite ao dono discordar com fundamento, em vez de só aceitar ou ignorar.
Decisão informada é a diferença entre humano no laço e humano carimbando.

---

## O que não mudar

Três coisas já estão decididas e **não** são para revisar:

1. **Nenhum logotipo do iFood, e nenhuma tela que se passe por comunicação oficial.**
   O rodapé de que este não é um produto oficial do iFood fica visível em todas as
   telas. O nome "Comer Fora" aparece só como contexto escrito.
2. **Nenhum número fora dos mocks que já existem.** Se precisar de um valor que não
   está lá, deixe o campo vazio e me diga.
3. **Nenhum cálculo nem formatação de número no front.** Todo número chega pronto,
   com rótulo e unidade.

E três coisas que **ganham** desta troca, mas cujas regras continuam onde estavam:
os textos das telas, a estrutura de navegação e os contratos de tipo. Não mexa neles.

---

## Como eu vou conferir

Na ordem, e qualquer uma falhando significa que o passo não fechou:

1. Nenhum hex literal em componente — todos os valores saem de token.
2. `--color-destructive` aponta para o token de erro, não para evidência fraca.
3. Campo de formulário com borda de 3:1 ou mais.
4. Anel de foco visível em todo controle, com 2px de deslocamento, e azul.
5. Número herói em tinta neutra em todas as telas.
6. Nenhuma tela em que a única diferença entre duas séries de dado seja a cor.
7. O painel do agente presente e mostrando quantas alavancas couberam.
8. O cartão de caso apontado pela tira de prontidão identificado como de outro
   restaurante, sem hover.
