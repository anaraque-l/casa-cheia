# Avaliação do Casa Cheia contra os cinco critérios do briefing

> Documento interno, para decidir onde gastar as horas que faltam. Não é material
> de entrega. Medido em 05/12/2026; congelamento em 07/12/2026.

## Os critérios e o peso

O briefing lista cinco critérios e não declara peso. O peso abaixo é meu, e o
motivo está dito, porque uma nota sem peso declarado não se discute:

| Critério | Peso | Por quê |
|---|---|---|
| Diagnóstico do problema | 1 | |
| **Solução funcionando** | **2** | O briefing pede explicitamente "um link que qualquer pessoa abre e usa". É o único critério que vira entregável nomeado. |
| Profundidade da construção | 1 | |
| Visão de negócio | 1 | |
| Domínio da sua solução | 1 | |

## Nota medida em 05/12/2026

| Critério | Nota | O que sustenta, e o que falta |
|---|---|---|
| Diagnóstico | **9** | O vão está achado e é real: nem o painel do Comer Fora nem o Toqan nem o iFood IA fazem atribuição, contrafactual ou incerteza. Perdia o 10 por não ligar o diagnóstico à métrica declarada do briefing — **isso foi escrito em 05/12** e o critério passa a 10. |
| Solução funcionando | **2** | Era o furo. Documentação muito à frente do código: `lib/` com 5 arquivos reais, `agente/`, `ferramentas/` e `privacidade/` vazios, nenhum deploy. |
| Profundidade | **5** | Spec densa e honesta, mas spec não é construção. O que estava construído era pouco. |
| Visão de negócio | **6** | Entendia o problema do restaurante; não dizia o que o iFood ganha. |
| Domínio | **8** | As escolhas sustentam pergunta difícil: partição da paleta, trava de números, escada de evidência. |

**(9 + 2×2 + 5 + 6 + 8) ÷ 6 = 5,3 → nota 5.**

O fato decisivo: a avaliação pesa o código e a documentação estava na frente dele.
Vale dizer o incômodo junto — o volume de documentação é, por si só, um sinal
para quem avalia uma construção de três dias.

## O que mudou entre a medição e agora

- O front saiu do Lovable e entrou no repositório com o padrão visual aplicado.
  `tsc` limpo, build verde, sete rotas prerenderizadas.
- A frase que ligava o produto à métrica do iFood foi escrita, com a cadeia
  inteira e o modelo de cobrança (`descricao-do-produto-casa-cheia.md`, seção
  "Para o iFood").
- O motor ganhou margem, padrões com fonte declarada e o piso do p do teste de
  permutação (trabalho da sessão do back).

Isso move **Solução funcionando de 2 para 4**: as telas existem e respondem, mas
ainda não há link que outra pessoa abra, e quem abre cai num resultado de um
restaurante que nunca descreveu. **Nota corrente: 6.**

## Nota projetada com tudo terminado

"Tudo terminado" = deploy público + o agente rodando de verdade + a tela de
entrada com criação de perfil + o painel do agente dos passos 6 a 8.

| Critério | Hoje | Terminado | Por que não mais que isso |
|---|---|---|---|
| Diagnóstico | 9 → 10 | **10** | A ligação com os 2,5 → 5 milhões fecha o único buraco que havia. |
| Solução funcionando | 2 → 4 | **8** | Não chega a 10 porque a base é sintética e o produto não lê o Comer Fora de verdade. Isso é limite da situação, não da execução, e está declarado na tela. |
| Profundidade | 5 | **8** | Motor determinístico, trava de números em duas camadas, escada de evidência, tudo com teste. Não é 10 porque nada rodou contra dado real. |
| Visão de negócio | 6 | **9** | A cadeia até a métrica do iFood e o modelo de cobrança estão escritos. Falta o custo por rodada medido para virar proposta. |
| Domínio | 8 | **9** | Sobe pelo que foi medido em vez de afirmado: contraste, daltonismo, superconjunto de tokens. |

**(10 + 8×2 + 8 + 9 + 9) ÷ 6 = 8,7 → nota 9.**

## Onde as horas rendem mais, em ordem

1. **Deploy, mesmo com mock.** É o critério de peso 2 e o único entregável que o
   briefing nomeia. Sem link, o teto da nota é o que está acima na linha de hoje.
2. **Tela de entrada com criação de perfil.** Hoje quem abre o link cai no
   resultado de um restaurante que não é dele. É o que separa "demo que eu
   mostro" de "solução que qualquer pessoa abre e usa", que é a redação do
   briefing.
3. **O agente rodando.** Transforma Profundidade de spec em construção.

Os três são o mesmo critério de peso 2, e é por isso que estão na frente de
qualquer refinamento visual.
