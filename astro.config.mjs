// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  trailingSlash: 'always',
  i18n: {
    locales: ['vi', 'en'],
    defaultLocale: 'vi',
    routing: {
      prefixDefaultLocale: false
    }
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/go/') &&
        !page.includes('/widget/') &&
        !page.includes('/404') &&
        !page.includes('/offline'),
      serialize(item) {
        const isStaticInfo = /\/(about|disclaimer|privacy|embed)\/$/.test(item.url);
        if (isStaticInfo) {
          item.changefreq = 'monthly';
        } else {
          item.changefreq = 'daily';
          item.lastmod = new Date().toISOString();
        }
        return item;
      }
    })
  ],
  vite: {
    plugins: [tailwindcss()]
  },
  site: "https://financial-news.ezerway.com",
  base: "/"
});