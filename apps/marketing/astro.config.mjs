import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

import { isListedInSitemap } from './src/seo';

export default defineConfig({
  devToolbar: {
    enabled: false,
  },
  image: {
    dangerouslyProcessSVG: true,
  },
  site: 'https://jukkai.fr',
  integrations: [sitemap({ filter: isListedInSitemap })],
  vite: {
    build: {
      // Keeps -webkit-backdrop-filter, which Safari needs before version 18.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4'],
    },
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
      },
    },
  },
});
