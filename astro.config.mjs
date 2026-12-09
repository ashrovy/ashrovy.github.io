// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// ashrovy.github.io is a GitHub *user* site, so it is served from the domain root.
// If you ever move to a custom domain, change `site` here and in src/data/site.json.
export default defineConfig({
  site: 'https://ashrovy.github.io',
  base: '/',
  trailingSlash: 'always',
  integrations: [sitemap()],
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
    },
  },
});
