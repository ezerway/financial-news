// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

import tailwindcss from '@tailwindcss/vite';

const TOP_GAS_PROVINCES = new Set(['ha-noi', 'ho-chi-minh', 'da-nang', 'hai-phong', 'can-tho']);
const TOP_GOLD_TYPES = new Set(['sjc', '24k', '999', 'pnj', '22k']);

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
      filter: (page) => {
        if (
          page.includes('/go/') ||
          page.includes('/widget/') ||
          page.includes('/404') ||
          page.includes('/offline') ||
          /\/(embed|disclaimer|privacy)\/$/.test(page)
        ) {
          return false;
        }

        // Keep only top-demand gas cities in sitemap to avoid 34 near-duplicate province pages diluting crawl budget
        const gasMatch = page.match(/\/gas\/([^/]+)\/$/);
        if (gasMatch && !TOP_GAS_PROVINCES.has(gasMatch[1])) {
          return false;
        }

        // Keep only high-search-intent gold types in sitemap
        const goldMatch = page.match(/\/gold\/([^/]+)\/$/);
        if (goldMatch && !TOP_GOLD_TYPES.has(goldMatch[1])) {
          return false;
        }

        return true;
      },
      serialize(item) {
        const isStaticInfo = /\/(about)\/$/.test(item.url);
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