// lib/agente/regras.ts
//
// A "regra do motor" de cada frente: o texto fixo do "por que estou vendo
// isso" (§7.3). É do motor, não do modelo, e por isso mora no código e não no
// banco: muda junto com `elegerFrentes`, no mesmo commit, ou não muda.
//
// Sem dígito nenhum, de propósito. O número de corte (perto do prêmio,
// semanas abaixo do equilíbrio) está nas constantes do motor e aparece na tela
// pelo número nomeado, nunca escrito à mão numa frase.

import type { Frente } from '../motor/semana'

export const REGRA_DO_MOTOR: Readonly<Record<Frente, string>> = {
  cartela:
    'Aparece quando há clientes suficientes a um selo do prêmio, quando há selo perto de vencer, ' +
    'ou quando a cartela começa sem selo de boas-vindas e a casa ainda não decidiu sobre a troca.',
  horario_vazio:
    'Aparece quando um horário fica bem abaixo da mediana de check-ins da própria casa, ' +
    'e só depois que o mapa de horários tem semanas suficientes para ler.',
  salao:
    'Aparece enquanto a casa não marca que usa o display do kit no salão.',
  retorno:
    'Aparece quando um benefício fica abaixo do ponto de equilíbrio por semanas seguidas, ' +
    'medido contra o grupo que não recebeu. O motor para de propor a mesma ação e compara com o retorno.',
}
