// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Served from the domain root: custom domain www.ashrovy.com (public/CNAME) on the ashrovy.github.io user site.
// If the domain changes, update `site` here, src/data/site.json, public/CNAME and public/robots.txt.
export default defineConfig({
  site: 'https://www.ashrovy.com',
  base: '/',
  trailingSlash: 'always',
  // /second-brain/ is shared by link only (noindex), so keep it out of the sitemap.
  integrations: [sitemap({ filter: (page) => !page.includes('/second-brain/') })],
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
    },
  },
});
