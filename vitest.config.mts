import { defineConfig } from 'vitest/config'

// A regra da §5 da proposta-tdd-casa-cheia.md esta aqui, em duas linhas:
// `env` deixa a chave vazia no ambiente de teste, e `setupFiles` bloqueia a rede.
// Nenhum teste do `npm test` toca a rede ou a chave.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['./tests/setup/sem-rede.ts'],
    // Os testes de banco sobem PGlite, rodam as migrations e semeiam; com
    // quatro arquivos em paralelo isso passa dos prazos padrão nesta máquina.
    hookTimeout: 30_000,
    testTimeout: 30_000,
    env: {
      ANTHROPIC_API_KEY: '',
    },
  },
})
