// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  redirects: {
    // Endereço antigo da página de publicações
    '/publicacoes': '/perfil-academico',
    // GRAPSI 8 saiu do site; o GRAPSI 9 é descrito em /grapsi
    '/grapsi-instalar': '/grapsi',
  },
});
