import fs from 'node:fs';
import path from 'node:path';

const SITE_HOST = 'financial-news.ezerway.com';
const INDEXNOW_KEY = 'ezerway-financial-news-indexnow-2026';
const SITEMAP_PATH = path.resolve(process.cwd(), 'dist', 'sitemap-0.xml');

async function main() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    console.log('[indexnow] dist/sitemap-0.xml not found; skipping.');
    return;
  }

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map((m) => m[1])
    .filter(Boolean)
    .slice(0, 1000);

  if (urlList.length === 0) return;

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: SITE_HOST,
        key: INDEXNOW_KEY,
        keyLocation: `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
    });
    console.log(`[indexnow] Submitted ${urlList.length} URLs -> HTTP ${res.status}`);
  } catch (err) {
    console.warn(`[indexnow] Submission warning: ${err.message}`);
  }
}

main();
