import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /**
   * As rotas do aplicativo antigo (§9, bloco N6) saíram do código. Elas não
   * somem calado: quem tem o link guardado cai na tela que substituiu cada uma.
   *
   * `permanent: false` (307) de propósito, e não 308: isto é um case, e um 308
   * fica no cache do navegador de quem avaliar — se uma rota voltar a existir,
   * o link velho continuaria desviando na máquina dele sem explicação.
   *
   * As telas novas são por casa (`/casa/[id]/...`) e as antigas não tinham
   * casa, então não existe destino equivalente para cada uma: todas vão para a
   * entrada, que é onde se escolhe a casa.
   */
  redirects() {
    const antigas = ['/perfil', '/grade', '/resultado', '/material', '/limites', '/exemplos']
    return antigas.map((source) => ({ source, destination: '/', permanent: false }))
  },
};

export default nextConfig;
