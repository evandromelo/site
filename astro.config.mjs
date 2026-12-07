// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  redirects: {
    // Endereço antigo da página de publicações
    '/publicacoes': '/perfil-academico',
    // GRAPSI 8 saiu do site; o GRAPSI 9 é descrito em /grapsi
    '/grapsi-instalar': '/grapsi',
    // Páginas removidas: as pesquisas agora estão em Plantas Medicinais
    '/pesquisas_concluidas': '/plantas-medicinais',
    '/pesquisas-concluidas': '/plantas-medicinais',
    // Página de download automático removida: o link direto fica em /grapsi
    '/download-grapsi': '/grapsi',
    // Página em construção removida
    '/data-science': '/',
  },
});
