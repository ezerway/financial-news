import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DATABASES_DIR = path.join(ROOT_DIR, 'databases');
const PUBLIC_NEWS_DIR = path.join(ROOT_DIR, 'public', 'data', 'news');

async function main() {
  const feedUrl = process.env.NEWS_TOOL_FEED_URL?.trim();
  const apiKey = process.env.NEWS_TOOL_API_KEY?.trim();

  if (!feedUrl) {
    console.log('[sync-news] NEWS_TOOL_FEED_URL not set; skipping remote sync and using local snapshots.');
    return;
  }

  const headers = { Accept: 'application/json' };
  if (apiKey) {
    headers['X-API-Key'] = apiKey;
  }

  let payload;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(feedUrl, { headers, signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      console.warn(`[sync-news] Remote feed returned HTTP ${res.status}; skipping sync.`);
      return;
    }

    payload = await res.json();
  } catch (err) {
    console.warn(`[sync-news] Could not reach ${feedUrl}: ${err.message}. Using local snapshots.`);
    return;
  }

  if (!payload?.success || !Array.isArray(payload.articles)) {
    console.warn('[sync-news] Unexpected feed response shape; skipping.');
    return;
  }

  let written = 0;
  for (const article of payload.articles) {
    if (!article?.id || !article?.slug || !article?.title || !article?.content) {
      continue;
    }

    const rawDate = String(article.published_at || new Date().toISOString());
    const dateMatch = rawDate.match(/^(\d{4}-\d{2}-\d{2})/);
    const dateFolder = dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10);

    const newsDir = path.join(DATABASES_DIR, dateFolder, 'news');
    fs.mkdirSync(newsDir, { recursive: true });

    const safeId = String(article.id).replace(/[^a-zA-Z0-9_-]/g, '');
    const outFile = path.join(newsDir, `${safeId}.json`);
    fs.writeFileSync(outFile, JSON.stringify(article, null, 2), 'utf8');
    written++;
  }

  if (Array.isArray(payload.videos)) {
    const videosDir = path.join(DATABASES_DIR, 'videos');
    fs.mkdirSync(videosDir, { recursive: true });
    fs.writeFileSync(
      path.join(videosDir, 'latest.json'),
      JSON.stringify(payload.videos, null, 2),
      'utf8'
    );
  }

  if (Array.isArray(payload.trends)) {
    fs.mkdirSync(PUBLIC_NEWS_DIR, { recursive: true });
    fs.writeFileSync(
      path.join(PUBLIC_NEWS_DIR, 'trends.json'),
      JSON.stringify(payload.trends),
      'utf8'
    );
  }

  console.log(
    `[sync-news] Synced ${written} news articles and ${Array.isArray(payload.videos) ? payload.videos.length : 0} videos from ${feedUrl}`
  );
}

main();
