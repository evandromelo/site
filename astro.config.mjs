// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  redirects: {
    // Link antigo com erro de digitação, usado no site da HostGator
    '/publicagues': '/publicacoes',
    // GRAPSI 8 saiu do site; o GRAPSI 9 é descrito em /grapsi
    '/grapsi-instalar': '/grapsi',
  },
});
