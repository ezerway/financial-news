# Financial News (`financial-news.ezerway.com`)

High-performance bilingual (**Vietnamese / English**) static financial data & news platform built with **Astro 6**, **Tailwind CSS v4**, and **Highcharts**, seamlessly integrated with [`news-financial-tool`](https://github.com/ezerway/news-financial-tool).

---

## Key Features

- **Daily Commodity Dashboards & Historical Analytics:**
  - **Gold (`/gold/`, `/en/gold/`)**: SJC, PNJ, 24K, ring gold rates with day-before comparison badges (`▲`/`▼`), 30-day Highcharts trends, lazy-loaded historical calendar, and an interactive **Gold Price Converter**.
  - **Fuel / Petroleum (`/oil/`, `/en/oil/`)**: Petrolimex Zone 1 & Zone 2 prices (RON 95-V, RON 95-III, E5 RON 92, Diesel) with fuel alias normalization, 30-day chart, and **Fuel Fill-Up Cost Estimator**.
  - **LPG Gas (`/gas/`, `/en/gas/`)**: 12kg & 45kg cylinder prices across 34 provinces with quick search and 1-click UTF-8 CSV export.
  - **Electricity (`/electric/`, `/en/electric/`)**: EVN regulatory tariff schedules + interactive **6-Tier Residential Bill Estimator** (incl. 8% VAT).
- **Two-Way Integration with `news-financial-tool`:**
  - **AI Editorial News (`/news/`, `/en/news/`, `/news/[slug]/`)**: Syncs published AI financial briefings from `news-financial-tool` (`GET /api/public/feed`), injects Schema.org `NewsArticle` JSON-LD, cross-links live commodity prices, and exports **`/rss.xml`**.
  - **Short Videos Hub (`/videos/`, `/en/videos/`)**: Showcases 9:16 short-form financial videos published across Facebook Reels, TikTok, YouTube Shorts, and Zalo Video alongside live 1080×1920 price widgets (`/gold/widget/`, `/oil/widget/`, `/gas/widget/`).
  - **Smart Redirect Bridge (`/go/?to=...&ref=...&pid=...`)**: Branded 5-second countdown bridge with XSS/protocol sanitation, `noindex` SEO protection, non-blocking `navigator.sendBeacon` click tracking, contextual AI summary CTA, and live market retention cards.
  - **Static Ground-Truth JSON API (`/api/latest.json`)**: Machine-readable daily commodity snapshot consumed by `news-financial-tool` AI generators to prevent price hallucination.
- **Ultra-Fast Windowed SSG Architecture:**
  - Windowed Astro Content Loaders (`src/content.config.ts`) + prebuild monthly JSON archives (`scripts/build-archives.mjs` → `dist/data/{model}/{YYYY-MM}.json`) deliver **~2s builds** and **< 65 KB** HTML pages while preserving 100% of historical calendar lookups.
- **UI/UX & SEO/GEO:**
  - Manual Dark/Light theme toggle (`localStorage`), Market Ticker bar, quick table search, UTF-8 BOM CSV export, `sitemap-index.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, and Schema.org `Dataset`/`DataFeed`/`NewsArticle` JSON-LD.

---

## Documentation

- [`docs/prd.md`](docs/prd.md) — Product Requirements & Scope
- [`docs/architecture.md`](docs/architecture.md) — System Architecture & Data Layer
- [`docs/implementation_plan.md`](docs/implementation_plan.md) — Implementation Details & Integration Specs
- [`docs/task.md`](docs/task.md) — Feature Tracking & Roadmap

---

## Commands

| Command | Action |
| :--- | :--- |
| `pnpm install` | Install dependencies (`pnpm@11.2.2`, Node `>=22.12.0`) |
| `pnpm dev` | Generate monthly JSON archives & start dev server (`localhost:4321`) |
| `pnpm sync-news` | Sync latest articles & videos from `NEWS_TOOL_FEED_URL` |
| `pnpm archives` | Build monthly static JSON archives into `public/data/` |
| `pnpm build` | Sync news, build monthly archives, and run `astro build` to `./dist/` |
| `pnpm preview` | Preview production build locally |

---

## Environment Variables / GitHub Secrets

| Variable | Purpose |
| :--- | :--- |
| `NEWS_TOOL_FEED_URL` | Public feed URL of `news-financial-tool` (e.g. `https://tool.example.com/api/public/feed`) |
| `NEWS_TOOL_API_KEY` | Optional API key matching `PUBLIC_FEED_API_KEY` on `news-financial-tool` |
| `PUBLIC_CLICK_TRACK_URL` | Public click beacon endpoint (e.g. `https://tool.example.com/api/public/track-click`) |
