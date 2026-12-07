import { defineConfig } from 'vitest/config'

// A regra da §5 da docs/proposta-anterior/proposta-tdd-casa-cheia.md esta aqui, em duas linhas:
// `env` deixa a chave vazia no ambiente de teste, e `setupFiles` bloqueia a rede.
// Nenhum teste do `npm test` toca a rede ou a chave.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['./tests/setup/sem-rede.ts'],
    // Cada arquivo com PGlite sobe o banco, roda as migrations e semeia. Sozinho
    // leva uns 5 s; vários em paralelo passavam dos prazos padrão do Vitest.
    testTimeout: 60_000,
    hookTimeout: 60_000,
    env: {
      ANTHROPIC_API_KEY: '',
    },
  },
})
