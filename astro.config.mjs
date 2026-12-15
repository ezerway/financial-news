// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

import tailwindcss from '@tailwindcss/vite';

const TOP_GAS_PROVINCES = new Set(['ha-noi', 'ho-chi-minh', 'da-nang', 'hai-phong', 'can-tho']);
const TOP_GOLD_TYPES = new Set(['sjc', 'n24k', '24k', '999', 'pnj', '22k']);

const LEGACY_OIL_REDIRECTS = {
  '/oil/do-0-001s-muc-5/': '/oil/do-0-001s-v/',
  '/oil/do-0-05s-muc-2/': '/oil/do-0-05s-ii/',
  '/oil/xang-e10-ron-95-muc-3/': '/oil/xang-e10-ron-95-iii/',
  '/oil/xang-e10-ron-95-muc-5/': '/oil/xang-e10-ron-95-v/',
  '/oil/xang-e5-ron-92-muc-2/': '/oil/xang-e5-ron-92-ii/',
  '/oil/xang-e5-ron-92/': '/oil/xang-e5-ron-92-ii/',
  '/oil/xang-ron-95-iii/': '/oil/xang-e10-ron-95-iii/',
  '/oil/xang-ron-95-v/': '/oil/xang-e10-ron-95-v/',
};
const LEGACY_REDIRECT_PATHS = new Set(Object.keys(LEGACY_OIL_REDIRECTS));

// https://astro.build/config
export default defineConfig({
  trailingSlash: 'always',
  redirects: LEGACY_OIL_REDIRECTS,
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
        try {
          const pathname = new URL(page).pathname;
          if (LEGACY_REDIRECT_PATHS.has(pathname)) {
            return false;
          }
        } catch {}

        if (
          page.includes('/go/') ||
          page.includes('/widget/') ||
          page.includes('/404') ||
          page.includes('/offline') ||
          /\/(embed|disclaimer|privacy)\/$/.test(page) ||
          /\/news\/[^/]+\/$/.test(page)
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