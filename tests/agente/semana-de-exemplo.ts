// tests/agente/semana-de-exemplo.ts
//
// Reexporta `evals/casas.ts`. O conteúdo saiu daqui quando a avaliação passou
// a precisar das mesmas casas: o dataset de `evals/` monta a entrada do mesmo
// gerador, e não do banco. O caminho de importação dos testes fica igual.

export { HOJE, dadosDe, casasDeExemplo, SLUGS_DAS_CASAS } from '../../evals/casas'
export type { SlugDaCasa } from '../../evals/casas'
