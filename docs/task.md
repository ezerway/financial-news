# Task Tracking & Feature Backlog

## Task Legend
- `[x]` Completed
- `[/]` In Progress
- `[ ]` Planned / Backlog

---

## Phase 1: Core Framework & Environment Setup
- [x] Initialize Astro 6.x project with TypeScript support.
- [x] Configure Tailwind CSS v4 (`@tailwindcss/vite` & `@tailwindcss/typography`).
- [x] Set up pnpm package management (`pnpm@11.2.2`).
- [x] Integrate Highcharts library (`highcharts^12.5.0`) for data visualization.
- [x] Configure TypeScript path aliases (`@/*`, `@components/*`, `@layouts/*`, `@libs/*`).

---

## Phase 2: Data Schemas & Content Layer
- [x] Define `databases/schema.ts` domain model interfaces for Gold, Petroleum, and Gas.
- [x] Configure `src/content.config.ts` Astro collections loader with Zod validation rules:
  - [x] `gold` collection loader (`**/gold/*.json`).
  - [x] `oil` collection loader (`**/oil/*.json`).
  - [x] `gas` collection loader (`**/gas/*.json`).
- [x] Implement glob dataset parser for Markdown electricity documents in `src/pages/electric.astro`.

---

## Phase 3: Data Transformers & Utility Libraries
- [x] Create `src/libs/commonTransformer.ts`:
  - [x] `toTableItems()` transformer parsing date/timestamp paths.
  - [x] `filesToItems()` transformer for markdown content files.
  - [x] `toChart()` transformer producing Highcharts categories and multi-series arrays.

---

## Phase 4: UI Components & Page Layouts
- [x] Develop main layout shell `src/layouts/Layout.astro`:
  - [x] Dynamic navigation navbar mapping collections and markdown pages.
  - [x] Dark mode color palette styling.
  - [x] Mobile responsive drawer with `@tailwindplus/elements` integration.
- [x] Implement reusable UI components:
  - [x] `src/components/Table.astro` (generic data table grid).
  - [x] `src/components/CalendarTable.astro` (calendar date picker & data switcher).
  - [x] `src/components/Chart.astro` (client-side Highcharts wrapper).
  - [x] `src/components/Prose.astro` (Tailwind typography container for markdown).
- [x] Implement route pages:
  - [x] `/` (Dashboard overview with Gold and Oil latest prices).
  - [x] `/gold` (Gold analytics table & interactive Highchart).
  - [x] `/oil` (Oil analytics table & interactive Highchart with fuel name alias mapping for RON 95-V, RON 95-III, E5 RON 92, DO 0,05S, DO 0,001S).
  - [x] `/gas` (Gas price analytics for 12kg and 45kg cylinders).
  - [x] `/electric` (Electricity tariff markdown reader).

---

## Phase 5: CI/CD & Production Deployment
- [x] Create GitHub Actions workflow `.github/workflows/deploy.yml`:
  - [x] Setup Node 24 and pnpm caching.
  - [x] Configure `NODE_OPTIONS="--max-old-space-size=6144"` and `ASTRO_TELEMETRY_DISABLED="1"` to resolve exit code 134 (JavaScript heap out-of-memory SIGABRT) during static generation of growing historical datasets.
  - [x] Frozen lockfile installation and Astro production build.
  - [x] Rsync deployment over SSH to CloudPanel VPS (`htdocs/financial-news.ezerway.com/public`) with `--omit-dir-times` flag to resolve directory timestamp permission errors.
- [x] Integrate `@astrojs/sitemap` to generate production sitemap index and routes (`sitemap-index.xml`) with `changefreq: 'daily'`.
- [x] Create dynamic `src/pages/robots.txt.ts` endpoint referencing `sitemap-index.xml`.
- [x] Add `<link rel="sitemap" href="/sitemap-index.xml" />` inside HTML `<head>` in `src/layouts/Layout.astro`.

---

## Phase 6: Internationalization & Backlog
- [x] Implement Internationalization (i18n) support:
  - [x] Configure `astro.config.mjs` with `locales: ['vi', 'en']`, `defaultLocale: 'vi'`, `prefixDefaultLocale: false`.
  - [x] Create `src/i18n/ui.ts` for Vietnamese and English UI translation dictionaries and path helpers.
  - [x] Add dynamic locale switcher (VI / EN) in `Layout.astro` desktop & mobile navigation bars.
  - [x] Create English localized route pages under `src/pages/en/` (`/en`, `/en/gold`, `/en/oil`, `/en/gas`, `/en/electric`, `/en/oil/widget`, `/en/gold/widget`, `/en/gas/widget`).
  - [x] Internationalize `FuelSlider.astro` component with multi-language dictionary support (`slider.*`).
  - [x] Add day-before price comparison indicators (`▲ +X` / `▼ -X`) to `GoldSlider.astro` widget component.
  - [x] Add day-before price comparison indicators (`▲ +X` / `▼ -X`) to `FuelSlider.astro` widget component.
  - [x] Create `GasSlider.astro` component with 6 1-row horizontal item strips showing full province names & 2 summary slides for 34 provinces, day-before price comparison indicators (`▲ +X` / `▼ -X`), and dedicated `/gas/widget` & `/en/gas/widget` routes.
  - [x] Scale all 3 commodity sliders (`FuelSlider.astro`, `GasSlider.astro`, `GoldSlider.astro`) from 320x568 to 2x resolution (640x1136) with scaled typography, paddings, canvas recording contexts, and video player outputs.
  - [x] Reorder slides across all 3 sliders (`FuelSlider.astro`, `GasSlider.astro`, `GoldSlider.astro`) so that summary table slides display first as initial slide 0.
  - [x] Update `GoldSlider.astro` component to feature 2 summary slides (splitting gold data across 2 summary table slides) and 3 items per non-summary slide (6 item group slides of 3 items each).
  - [x] Add price text colors (`#f97316` for 45KG and `#cbd5e1`/`#ffffff` for 12KG) to summary table slides in `GasSlider.astro`.
  - [x] Update all commodity sliders (`FuelSlider.astro`, `GasSlider.astro`, `GoldSlider.astro`) to 1080x1920 resolution, remove outer borders (`border: none`), and remove outer radiuses (`border-radius: 0`).
  - [x] Update all commodity sliders (`FuelSlider.astro`, `GasSlider.astro`, `GoldSlider.astro`) to use consistent 40px content padding.
  - [x] Update content padding to `x: 120px, y: 40px` and header/footer padding (header top: 120px bottom: 40px, footer top: 40px bottom: 120px) across all commodity sliders (`FuelSlider.astro`, `GoldSlider.astro`, `GasSlider.astro`).
  - [x] Update `GasSlider.astro` non-summary slides to display prices as a 2-column table (`12KG`, `45KG`) grouped by region (**Miền Bắc**, **Miền Trung**, **Miền Nam**).
  - [x] Fix Astro compiler `Unexpected "export"` error in `GasSlider.astro` by removing invalid top-level interface export inside frontmatter.
- [x] Remove all soccer related features, schemas, databases, pages, and dependencies.

---

## Phase 7: SEO Optimization & Structured Data
- [x] Comprehensive Meta Tags & Descriptions:
  - [x] Add dynamic page titles and meta descriptions for all pages in both Vietnamese (`vi`) and English (`en`) in `src/i18n/ui.ts`.
  - [x] Render `<meta name="description">`, `<meta name="robots">`, `<meta name="theme-color">`, `<meta name="author">` in `Layout.astro`.
- [x] Canonical & Multilingual Hreflang Tags:
  - [x] Add `<link rel="canonical">` referencing production URLs.
  - [x] Add bidirectional `<link rel="alternate" hreflang="vi">`, `hreflang="en"`, and `hreflang="x-default">`.
  - [x] Enforce `trailingSlash: 'always'` in `astro.config.mjs`, navigation links, hreflang, and `getLocalizedPath` to resolve Google Search Console "Page with redirect" errors caused by Nginx directory redirects.
- [x] Social Cards (Open Graph & Twitter):
  - [x] Implement `og:site_name`, `og:type`, `og:title`, `og:description`, `og:url`, `og:image`, `og:locale`.
  - [x] Implement Twitter Cards (`twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`).
- [x] Rich Snippets & Schema.org JSON-LD:
  - [x] Inject `Organization`, `WebSite`, and dynamic `BreadcrumbList` JSON-LD payloads.
- [x] Semantic Structure & UX:
  - [x] Add semantic `<footer>` element with copyright, brand link, and sticky layout container.
- [x] AI SEO & Generative Engine Optimization (GEO):
  - [x] Create dynamic `/llms.txt` endpoint (`src/pages/llms.txt.ts`) providing LLM discovery index.
  - [x] Create dynamic `/llms-full.txt` endpoint (`src/pages/llms-full.txt.ts`) serving raw pre-parsed Markdown price tables.
  - [x] Configure AI crawler permissions in `src/pages/robots.txt.ts` (`GPTBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`).
  - [x] Add `<link rel="help" href="/llms.txt">` and Schema.org `DataFeed` / `Dataset` JSON-LD payloads with required/recommended `creator`, `license` (CC0 1.0), `isAccessibleForFree`, `url`, and localized `keywords` addressing Google Search Console issues.
  - [x] Intermediate Redirect Bridge Page (`/go/` & `/en/go/`):
    - [x] Build safe redirect bridge component `src/components/RedirectBridge.astro` supporting `?to=[target-url]`, `?url=`, `?target=`.
    - [x] Strict URL protocol validation (HTTP/HTTPS only; disallow `javascript:`/XSS/data URIs).
    - [x] 5-second animated countdown timer with progress bar and instant `window.location.replace` forwarding.
    - [x] Action buttons: manual proceed (`rel="nofollow noopener noreferrer"`) and cancel/return to dashboard.
    - [x] Retention marketing widgets: display live snapshot cards for Gold (SJC) and Fuel (RON 95, E5 RON 92) to keep visitors engaged and explore site data.
    - [x] SEO protections: set `<meta name="robots" content="noindex, nofollow, noarchive">`, exclude `/go/` from `sitemap-0.xml`, and add `Disallow: /go/` / `Disallow: /en/go/` to `robots.txt`.
    - [x] Optimize redirect bridge layout & responsive vertical centering: add `showHeader={false}` in `Layout.astro` to eliminate redundant page header and top padding creep, vertically center redirect card with `my-auto`, and provide generous bottom padding (`pb-16 sm:pb-24`) plus divider styling above retention market cards.
    - [x] Fix text wrapping / broken layout on Zone 1 and Zone 2 in `FuelSlider.astro` summary table (`.col-v1`, `.col-v2`, `.row-v1`, `.row-v2` with `white-space: nowrap; flex-shrink: 0;` and 30% width), `Table.astro` `<th>` (`whitespace-nowrap`), and `RedirectBridge.astro` (clean 2-row layout displaying both Zone 1 and Zone 2 prices with `whitespace-nowrap` labels).
    - [x] Dynamic language switching on `RedirectBridge.astro`: automatically use Vietnamese (`vi`) when `?country=`/`?geo=` or matched `news.geo` is `VN`, otherwise default to English (`en`) across all UI copy, document title/lang, links, country news, and click analytics beacon.

---

## Phase 8: Backlog & Future Improvements
- [x] Optimize Astro SSG build performance & solve OOM (Windowed Content Loader + Monthly JSON Archives):
  - [x] Replace unbounded `glob()` loader in `src/content.config.ts` with `windowedJsonLoader` (loads latest 35 days for `gold`/`oil`/`gas`).
  - [x] Create `scripts/build-archives.mjs` (`prebuild`/`predev`) generating monthly static JSON archives in `public/data/{model}/{YYYY-MM}.json` (gitignored, copied to `dist/data/`).
  - [x] Create `src/libs/databaseMeta.ts` (`getAllAvailableDates`) for O(N) directory-only date indexing without JSON parsing.
  - [x] Upgrade `src/components/CalendarTable.astro` to pre-render only the latest date in SSR HTML and lazy-fetch older months from `/data/{model}/{YYYY-MM}.json` with in-memory caching.
- [x] Add RSS / Atom feed generator for daily gold and fuel price updates (`/rss.xml`).
- [x] Phase 1 Website & `news-financial-tool` Integration (`/news/` SEO Content Engine):
  - [x] Expose public read-only editorial feed `GET /api/public/feed` in `news-financial-tool` (whitelisted in `src/proxy.ts`, optional `PUBLIC_FEED_API_KEY`).
  - [x] Create `scripts/sync-news.mjs` (`sync-news` / `prebuild`) syncing published articles into `./databases/YYYY-MM-DD/news/{id}.json`.
  - [x] Add windowed `news` collection in `src/content.config.ts` and localized `nav.news` / `news.*` translations in `src/i18n/ui.ts`.
  - [x] Build `/news/`, `/en/news/`, `/news/[slug]/`, `/en/news/[slug]/` with `NewsListView.astro` (client filter pills) and `NewsDetailView.astro` (related live commodity prices, `/go/`-wrapped verified sources, social links).
  - [x] Inject Schema.org `NewsArticle` JSON-LD and `<link rel="alternate" type="application/rss+xml" href="/rss.xml">` in `Layout.astro`, update `llms.txt`, and add `repository_dispatch` (`news-updated`) trigger in `.github/workflows/deploy.yml`.
- [x] Phase 2 Social ↔ Website Closed Loop (Smart `/go/` Click Analytics & `/videos/` Hub):
  - [x] Add `click_analytics` SQLite table in `news-financial-tool/src/lib/db.ts`, public `POST /api/public/track-click` beacon endpoint, and admin `GET /api/analytics/clicks` stats API.
  - [x] Extend `link-redirect.ts` with `ref` (platform) & `pid` (post/reel ID) tracking parameters and pass `{ ref: 'fb', pid: post.id }` in `fb-automation.ts`.
  - [x] Upgrade `RedirectBridge.astro` with non-blocking `navigator.sendBeacon` click tracking (`PUBLIC_CLICK_TRACK_URL`) and contextual "Đọc nhanh bản tóm tắt AI" CTA when `?pid=` matches a synced article.
  - [x] Sync published 9:16 social reels via `GET /api/public/feed` -> `scripts/sync-news.mjs` and build `/videos/` & `/en/videos/` hub (`VideoHubView.astro`).
- [x] Phase 3 Two-Way Data & Widget Bridge (`financial-news` → `news-financial-tool`):
  - [x] Create static JSON API `/api/latest.json` (`src/pages/api/latest.json.ts`) exporting live Gold, Petrolimex Fuel, and Gas rates with day-before diffs and 9:16 widget URLs; list in `llms.txt`.
  - [x] Add `src/services/market-rates.ts` in `news-financial-tool` (30m cached fetcher) and inject official Ground-Truth prices into `ai-generator.ts` prompts for gold/oil/gas trends.
  - [x] Create `scripts/capture-price-widget.ts` (`pnpm widget:capture -- --type=gold|oil|gas`) in `news-financial-tool` to record 1080×1920 9:16 price widgets into MP4 Reels drafts.
- [ ] Implement automated data scraper cron script to write daily folders into `./databases/YYYY-MM-DD/`.
- [x] Add export tools (CSV / Excel export) on `Table` / `CalendarTable` component.
- [x] Phase 4 UI/UX Enhancements & Interactive Calculators:
  - [x] Add class-based Dark/Light Mode Toggle (`@custom-variant dark`, FOUC-free `<head>` script, `localStorage` persistence) in `Layout.astro` and `global.css`.
  - [x] Add `MarketTicker.astro` and latest financial news preview section to `/` and `/en/` Dashboards.
  - [x] Build interactive client-side calculators: `GoldCalculator.astro` (`/gold/`), `FuelCalculator.astro` (`/oil/`), and `ElectricCalculator.astro` (`/electric/`).
  - [x] Upgrade `Table.astro` with inline Quick Search filter (`> 5` rows) and UTF-8 BOM 1-click CSV export.
- [x] SEO Top 1 — Phase A (QDF Freshness, Rich Snippets, Google Discover PNG OG & E-E-A-T):
  - [x] Generate `1200×630` PNG Open Graph cover (`public/images/og-cover.png`) and set `og:image:width`/`height` in `Layout.astro` (replacing SVG OG images for Google Discover & social platforms).
  - [x] Create `src/libs/seoHelper.ts` generating dynamic QDF `<title>`/`<meta description>` (with live date + prices), daily market summaries, and localized FAQs for `/gold/`, `/oil/`, `/gas/`, `/electric/` (VI & EN).
  - [x] Build `src/components/FaqSection.astro` and emit Schema.org `FAQPage` JSON-LD in `Layout.astro` `@graph`.
  - [x] Create E-E-A-T trust pages (`/about/`, `/disclaimer/`, `/privacy/` + `/en/` counterparts) and link them in `Layout.astro` footer.
- [x] SEO Top 1 — Phases B, C & D (Programmatic SEO, Real-Time Indexing, CWV & Embed Backlink Magnet):
  - [x] Fix `public/images/og-cover.png` card widths & text centering for zero text overflow.
  - [x] Phase B: Create `src/libs/slugHelper.ts` and programmatic landing pages for 34 Gas provinces (`/gas/[slug]/`), 20 Gold types (`/gold/[slug]/`), and 6 Petrolimex fuels (`/oil/[slug]/`) with internal directory links, dedicated 30-day charts, FAQs, and 3-level `BreadcrumbList` JSON-LD (89 total static pages built in ~2.4s).
  - [x] Phase C: Add `<lastmod>` to `@astrojs/sitemap`, IndexNow key & post-deploy submission (`scripts/ping-indexnow.mjs`), Related News block in `NewsDetailView.astro`, and `triggerFinancialNewsRebuild` (`repository_dispatch`) in `news-financial-tool/src/services/website-sync.ts`.
  - [x] Phase D: Convert `Chart.astro` to dynamic lazy-loaded Highcharts via `IntersectionObserver` (`rootMargin: 200px`) for near-0ms TBT, and build `/embed/` free price widget copy page (backlink magnet) linked in footer.
- [x] Technical SEO Audit & `llms.txt` / `llms-full.txt` Hardening:
  - [x] Fix broken `hreflang="en"` and 404 EN switcher links on 61 VI-only pages (`/gold/[slug]/`, `/oil/[slug]/`, `/gas/[slug]/`, `/embed/`) via `hasEnVersion` + `enFallbackPath` in `Layout.astro`.
  - [x] Add `noindex, nofollow` and resolved titles to `BlankLayout.astro`, and exclude `/widget/` & `/404` from `@astrojs/sitemap` with per-route `changefreq` (`daily` vs `monthly`).
  - [x] Add `Disallow: /go/` and `Disallow: /en/go/` across all AI crawler blocks in `robots.txt.ts`.
  - [x] Fix duplicate `"Giá Vàng Vàng..."` titles/FAQs in `/gold/[slug]/`, clean `<h1>` (without brand suffix), restrict `Dataset`/`DataFeed` JSON-LD to data routes, fix EN `BreadcrumbList` root URL, remove placeholder `#` profile menu links, move `<script>` inside `<Layout>` in `embed.astro`, route news links by `article.language` (with canonical + `noindex` fallback on `/news/[en-slug]/` to prevent 404s), make `/embed/` mobile-friendly (`w-full min-w-0` + responsive code wrap), and add custom `404.astro`.
  - [x] Update `llms.txt` (add `/en/videos/`, programmatic entity URLs/patterns, `/embed/`, `/data/{model}/`, E-E-A-T policy pages) and `llms-full.txt` (fix Gold unit to Thousand VND/mace, add day-before diffs, EVN 6-tier tariff table, and latest news briefings).
- [x] Progressive Web App (PWA) Support (Zero-Dependency):
  - [x] Generate PNG app icons in `public/icons/` (`apple-touch-icon.png` 180×180, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`).
  - [x] Create `public/manifest.webmanifest` with `standalone` display, maskable icon, and 4 quick app shortcuts (`/gold/`, `/oil/`, `/gas/`, `/news/`).
  - [x] Implement `public/sw.js` Service Worker (Network-First for HTML navigations with `/offline/` fallback, Stale-While-Revalidate for `/api/` & `/data/`, Cache-First for `/_astro/` & static assets, bypass `/go/`).
  - [x] Create `src/pages/offline.astro` (`noindex={true}`, excluded from sitemap) and wire PWA meta tags, Service Worker registration, and `beforeinstallprompt` Install App button in `src/layouts/Layout.astro`.
- [x] Implement percentage change indicators (+/- %) comparing current day prices to previous day.
- [x] Google Search Console Indexing Fixes (`Blocked by robots.txt`, `Crawled - currently not indexed`, `Page with redirect`):
  - [x] Remove `Disallow: /go/` and `Disallow: /en/go/` from `src/pages/robots.txt.ts` so Googlebot can read the `<meta name="robots" content="noindex, nofollow, noarchive">` directive instead of reporting `Blocked by robots.txt`.
  - [x] Add `noindex` on non-top programmatic `/gas/[slug]/` and `/gold/[slug]/` pages (matching sitemap curation in `astro.config.mjs`) to resolve `Crawled - currently not indexed` validation failures.
  - [x] Ensure footer brand link in `src/layouts/Layout.astro` uses trailing slash (`${siteUrl}/`).
- [x] SEO Risk Mitigation & Action Plan Hardening (News vs Tools separation, E-E-A-T, Table & VideoObject Schema):
  - [x] Add `normalizeNewsTitle`, `isAutomatedSummaryArticle`, and `detectRelatedCommodity` in `src/libs/seoHelper.ts` to fix lowercase/malformed news titles, automatically apply `noindex` to short third-party summary articles in `/news/[slug]/` & `/en/news/[slug]/` (and exclude `/news/[slug]/` from `sitemap-0.xml` in `astro.config.mjs`), and auto-embed live commodity price widgets/links (Gold, Oil, Gas, Electric) in `NewsDetailView.astro`.
  - [x] Add E-E-A-T official data source attribution bars (SJC, PNJ, Petrolimex, Gas, EVN + `/about/` & `/disclaimer/` links) to Dashboard (`/` & `/en/`) and editorial byline to `NewsDetailView.astro`.
  - [x] Upgrade `Layout.astro` JSON-LD `@graph` with `Table` schema on commodity data routes and full `NewsArticle` editorial `author` metadata; add `ItemList`/`VideoObject` JSON-LD schema to `VideoHubView.astro` (`/videos/` & `/en/videos/`).
- [ ] Enhance mobile table horizontal scrolling and accessibility.
