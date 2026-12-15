# Implementation Plan & Developer Roadmap

## 1. Developer Setup & Environment Workflow

### 1.1 Prerequisites
- **Node.js**: `^22.12.0` or `>=24.0.0`
- **Package Manager**: `pnpm@11.2.2`

### 1.2 Development Commands
```sh
# 1. Install dependencies
pnpm install

# 2. Start local development server (localhost:4321)
pnpm dev

# 3. Build production bundle (output to ./dist)
pnpm build

# 4. Preview production build locally
pnpm preview
```

---

## 2. Guideline: Adding a New Financial Commodity / Collection

To extend the system with a new dataset collection (e.g., `forex` currency exchange rates), follow these steps:

### Step 1: Create Data Directory
Store daily snapshot JSON files in `./databases/YYYY-MM-DD/forex/*.json`:
```json
[
  { "currency": "USD", "buy": 25400, "sell": 25480 },
  { "currency": "EUR", "buy": 27200, "sell": 27350 }
]
```

### Step 2: Update Domain Model Schema (`databases/schema.ts`)
Add TypeScript interface:
```ts
export interface ForexPrice {
  currency: string;
  buy: number;
  sell: number;
}
```

### Step 3: Register Collection in Astro (`src/content.config.ts`)
Define collection using `glob` loader and Zod schema:
```ts
const forex = defineCollection({
    loader: glob({ pattern: '**/forex/*.json', base: './databases' }),
    schema: z.array(
        z.object({
            currency: z.string(),
            buy: z.number(),
            sell: z.number(),
        })
    ),
});

export const collections = { gold, oil, gas, forex };
```

### Step 4: Create Page Component (`src/pages/forex.astro`)
Create page routing component utilizing `CalendarTable` and `Chart`:
```astro
---
import Layout from "@layouts/Layout.astro";
import { getCollection } from "astro:content";
import CalendarTable from "@components/CalendarTable.astro";
import { toTableItems, toChart } from "@libs/commonTransformer";
import Chart from "@components/Chart.astro";

const model = "forex";
const collection = await getCollection(model);
const items = toTableItems(collection, model);
const chart = toChart(items, "currency", "sell", 30, ["USD", "EUR"]);
---

<Layout title="Forex Rates">
  <CalendarTable
    header={[
      { key: "currency", label: "Currency" },
      { key: "buy", label: "Buying Price" },
      { key: "sell", label: "Selling Price" },
    ]}
    items={items}
  >
    <Chart
      slot="chart"
      id="forex-chart"
      series={chart.series}
      categories={chart.categories}
    />
  </CalendarTable>
</Layout>
```

---

## 3. Verification & Quality Assurance Plan

### 3.1 Automated Build Check
Always run `pnpm build` locally to ensure Zod validation rules pass across all dataset directories and no broken TypeScript imports exist.

```sh
pnpm build
```

### 3.2 CI Deployment Verification
When pushing changes to `main`:
1. Navigate to GitHub repository **Actions** tab.
2. Confirm the `Deploy to CloudPanel VPS` workflow succeeds (uses `-rlptDvz --delete --no-perms --omit-dir-times` to prevent permission and directory timestamp errors on CloudPanel VPS, with `NODE_OPTIONS="--max-old-space-size=6144"` and `ASTRO_TELEMETRY_DISABLED="1"` to allocate sufficient heap memory for building large historical datasets).
3. Verify updated deployment live on `https://financial-news.ezerway.com`.

---

## 5. Internationalization (i18n) Architecture

The application supports multi-language rendering for Vietnamese (`vi`) and English (`en`):
- **Configuration**: Configured in `astro.config.mjs` with `trailingSlash: 'always'`, `locales: ['vi', 'en']`, `defaultLocale: 'vi'`, and `routing: { prefixDefaultLocale: false }`.
- **Default Locale Routes (`vi`)**: Routes do not have a locale prefix (`/`, `/gold/`, `/oil/`, `/gas/`, `/electric/`).
- **Secondary Locale Routes (`en`)**: Routes are prefixed under `/en/` (`/en/`, `/en/gold/`, `/en/oil/`, `/en/gas/`, `/en/electric/`, `/en/oil/widget/`, `/en/gold/widget/`, `/en/gas/widget/`), fully synchronized with default locale routes including layout images, widget endpoints, and notes.
- **Translation Dictionary**: Maintained in `src/i18n/ui.ts` using `useTranslations(lang)` and path switcher helper `getLocalizedPath(path, lang)` enforcing trailing slash consistency. Includes `slider.*` and `goldSlider.*` keys for fuel and gold slider widget localizations.
- **Language Switcher**: Built into desktop and mobile navigation headers in `src/layouts/Layout.astro`.

---

## 6. SEO & Metadata Architecture

The application implements full SSG SEO compliance in `src/layouts/Layout.astro`:
- **Meta Descriptions & Title Tags**: Dynamically resolved via page props or fallback lookup in `src/i18n/ui.ts` (`title.*`, `desc.*`).
- **Canonical URLs**: Automatically formatted using `Astro.site` and `Astro.url.pathname`.
- **Hreflang Multilingual Links**: Emits `<link rel="alternate" hreflang="vi">`, `hreflang="en"`, and `hreflang="x-default">` for search engines indexing localized routes.
- **Social Graph Protocol**: Provides OpenGraph (`og:*`) and Twitter Card (`twitter:*`) tags for link preview cards.
- **Structured Data**: Injects Schema.org JSON-LD scripts (`Organization`, `WebSite`, `BreadcrumbList`, `DataFeed`, `Dataset` complete with `creator`, `license`, `url`, `isAccessibleForFree`, and `keywords` compliant with Google Dataset Search guidelines).
- **Sitemap & Robots.txt**: Dynamic `robots.txt` pointing to sitemap index generated by `@astrojs/sitemap` with explicit permissions for AI search crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`).
- **LLM Indexing & Discovery (`llms.txt`)**: Standalone endpoints `/llms.txt` and `/llms-full.txt` rendering Markdown-formatted page maps and data tables for Generative Engine Optimization (GEO).

---

## 7. Day-Before Price Comparison Architecture

- **Transformer Utility (`attachComparison`)**: Evaluates date-partitioned collections chronologically to compare current day prices against previous day values matching entity primary keys (`masp` for gold, `title` for oil/gas).
- **Difference & Percentage Calculation**: Dynamically computes `${field}_diff` and `${field}_percent` properties across buying/selling rates and regional fuel prices.
- **UI Rendering (`Table.astro`)**: Renders inline emerald green badges (`▲ +<diff>`) for price increases and rose red badges (`▼ -<diff>`) for price decreases.
- **Slider Widgets (`GoldSlider.astro`, `FuelSlider.astro`, `GasSlider.astro`)**: Integrates `attachComparison` to render day-before change badges across product cards (Buy/Sell, Zone 1/Zone 2, and 12kg/45kg boxes) and summary table slides. `GoldSlider` presents 2 summary table slides (splitting 18 gold products into 9-item tables) and 3 items per non-summary slide (6 group slides of 3 item cards each). `GasSlider` chunks 34 province items into 2 summary table slides (parts 1/2 and 2/2) and regional non-summary table slides grouped by **Miền Bắc** (parts 1/2 and 2/2), **Miền Trung**, and **Miền Nam**, rendered as 2-column tables (`12KG`, `45KG`) with distinct price text colors (`#f97316` for 45KG column/prices and `#cbd5e1`/`#ffffff` for 12KG) to ensure layout consistency. Dedicated widget routes (`/gold/widget`, `/oil/widget`, `/gas/widget`, and `/en/*` counterparts) serve visual embeds scaled at 1080px × 1920px (9:16 vertical format) without outer borders or border radiuses (`border: none; border-radius: 0;`), standardizing content section padding at `x: 120px, y: 40px` (`padding: 40px 120px`), header padding at 120px top / 40px bottom / 120px side, and footer padding at 40px top / 120px bottom / 120px side, with high-density canvas capture streams and video player outputs.

---

## 8. Intermediate Redirect Bridge Page Architecture (`/go/`)

To retain domain authority, capture outbound traffic analytics, and boost on-site brand engagement, external links route through an intermediate branded countdown bridge page:
- **Routes**: `/go/?to=[target_url]` (Vietnamese default) and `/en/go/?to=[target_url]` (English localized). Also supports `?url=` and `?target=` aliases.
- **Component**: `src/components/RedirectBridge.astro`.
- **Security & Sanitation**:
  - Validates protocols using `new URL()`; strictly accepts `http:` and `https:`.
  - Disallows `javascript:`, `data:`, `vbscript:`, or malformed URLs. Unsafe URLs trigger an error state preventing forwarding.
  - Sanitizes user input in DOM using `.textContent` (no `innerHTML` injection).
  - Outbound links use `rel="nofollow noopener noreferrer"`.
- **User Experience & Forwarding**:
  - Sleek 5-second countdown timer accompanied by smooth progress bar animations.
  - Automatic non-history forwarding via `window.location.replace` so back button navigation remains seamless.
  - Manual override button ("Chuyển tiếp ngay" / "Proceed Now") and cancel button ("Hủy / Về trang chủ").
- **Traffic Retention & Engagement**:
  - Live market snapshot cards for Gold SJC (Buy/Sell) and Petrolimex Fuels (RON 95, E5 RON 92) rendered at build time beneath the countdown card to convert bridge visits into active site readers, plus country-specific related news populated from `?country=` / `?geo=` or `?pid=` (`news.geo`).
  - Dynamic client-side language resolution: automatically renders Vietnamese (`vi`) when `?country=` / `?geo=` or matched `news.geo` resolves to `VN`, and falls back to English (`en`) for all other countries or when no country is resolved.
- **Search Engine Safe (SEO)**:
  - `Layout.astro` accepts `noindex={true}`, rendering `<meta name="robots" content="noindex, nofollow, noarchive" />`.
  - Filtered out from `sitemap-0.xml` via `astro.config.mjs` sitemap filter option.
  - Allowed in `src/pages/robots.txt.ts` so search crawlers can read the `noindex` meta tag rather than reporting `Blocked by robots.txt` in Google Search Console.
- **Layout & Responsive Vertical Spacing**:
  - `Layout.astro` accepts `showHeader={false}` to strip redundant `<h1>` headers and reduce top padding.
  - Bridge container applies `my-auto` for balanced vertical viewport centering and `pb-16 sm:pb-24` ensuring plenty of breathing room above the footer.
  - Retention cards are bordered and spaced via `mt-12 sm:mt-14 pt-8 border-t border-gray-100 dark:border-white/10` to avoid crowding the action buttons.
  - Oil snapshot cards present both Zone 1 and Zone 2 prices with strict `whitespace-nowrap` labels and truncated product titles preventing multi-line badge wrapping.
- **Slider Widget Text Wrap Prevention (`FuelSlider.astro`)**:
  - Summary table columns (`.col-v1`, `.col-v2`) and rows (`.row-v1`, `.row-v2`) apply `white-space: nowrap; flex-shrink: 0;` and calibrated 30% width (paired with `flex: 1` on product title column) to prevent Zone 1 / Zone 2 text from breaking across multiple lines.

---

## 9. Windowed Content Loading & Monthly JSON Archive Architecture

To eliminate Astro SSG out-of-memory errors (`Exit Code 134`) and oversized static HTML bundles as `./databases/` grows indefinitely:
- **Windowed Astro Content Loader (`src/content.config.ts`)**:
  - Replaces unbounded `glob()` loading with a custom `windowedJsonLoader(model, maxDays)` that loads only the latest 35 snapshots for `gold`/`oil`/`gas` (sufficient for 30-day charts and day-before diffs) into Astro's Content Store.
- **Monthly Static JSON Archives (`scripts/build-archives.mjs`)**:
  - Runs automatically on `predev` and `prebuild` (`package.json`).
  - Streams all historical `./databases/YYYY-MM-DD/{model}/*.json` files chronologically, computes day-before comparisons (`gold`, `oil`, `gas`), and writes compact monthly JSON files to `public/data/{model}/{YYYY-MM}.json` (gitignored, automatically copied to `dist/data/`).
- **Lazy-Loading Calendar (`src/components/CalendarTable.astro` & `src/libs/databaseMeta.ts`)**:
  - `getAllAvailableDates(model)` indexes all historical `YYYY-MM-DD` dates via directory listing without reading JSON payloads.
  - SSR pre-renders only the latest date's `<Table>` for instant FCP and SEO indexing.
  - Clicking any historical date on the calendar lazy-fetches `/data/{model}/{YYYY-MM}.json`, caches the month in memory (`Map`), and renders the table dynamically with identical formatting and diff badges.

---

## 10. Editorial News Integration (`news-financial-tool` ↔ `financial-news`)

- **Public Feed API (`news-financial-tool/src/app/api/public/feed/route.ts`)**:
  - Read-only CORS-enabled endpoint whitelisted in `src/proxy.ts` (optional `PUBLIC_FEED_API_KEY` protection).
  - Returns sanitized published posts joined with trend metadata (`category`, `approx_traffic`, `sources`) and published social channel URLs (`facebook`, `fb_reel`, `tiktok`, `youtube`, `zalo`), plus auto-detected `related_commodity`.
- **Automated Sync (`scripts/sync-news.mjs` & `.github/workflows/deploy.yml`)**:
  - Pulls articles from `NEWS_TOOL_FEED_URL` (with optional `NEWS_TOOL_API_KEY`) into `./databases/YYYY-MM-DD/news/{id}.json` during `prebuild`.
  - Supports GitHub Actions `repository_dispatch` (`types: [news-updated]`) for near-real-time rebuilds when new articles publish.
- **SEO & Discovery**:
  - Static routes `/news/`, `/en/news/`, `/news/[slug]/`, `/en/news/[slug]/` with Schema.org `NewsArticle` JSON-LD, `/rss.xml` RSS 2.0 feed, and `/llms.txt` discovery links.
  - Detail pages automatically cross-link live commodity prices (`gold`, `oil`, `gas`) and route external references through `/go/?to=...`.
- **Smart `/go/` Click Analytics & `/videos/` Hub (Phase 2)**:
  - `news-financial-tool` stores outbound clicks in SQLite `click_analytics` via `POST /api/public/track-click` and exposes admin reporting at `GET /api/analytics/clicks`.
  - `link-redirect.ts` appends `&ref=[platform]&pid=[post_id]`; `RedirectBridge.astro` dispatches `navigator.sendBeacon` to `PUBLIC_CLICK_TRACK_URL` and surfaces an in-page AI summary CTA when `pid` matches a synced news article.
  - `/videos/` and `/en/videos/` showcase live 9:16 price widgets and synced multi-platform short videos (FB Reels, TikTok, YouTube Shorts, Zalo Video).
- **Two-Way Ground-Truth API & Daily Widget Capture (Phase 3)**:
  - `financial-news` publishes `/api/latest.json` at build time with official Gold, Oil, and Gas prices + day-before diffs + widget URLs.
  - `news-financial-tool` consumes `/api/latest.json` via `src/services/market-rates.ts` to inject verified prices into `ai-generator.ts` prompts.
  - `news-financial-tool` provides `pnpm widget:capture -- --type=gold|oil|gas` (`scripts/capture-price-widget.ts`) to capture `financial-news` 1080×1920 widgets into H.264 MP4 Reels drafts ready for 4-channel publishing.
- **UI/UX Enhancements & Calculators (Phase 4)**:
  - Manual Dark/Light theme switcher (`Layout.astro` + Tailwind v4 `@custom-variant dark`) with `localStorage` persistence.
  - `MarketTicker.astro` + Latest News preview cards on `/` and `/en/`.
  - Zero-dependency interactive calculators (`GoldCalculator.astro`, `FuelCalculator.astro`, `ElectricCalculator.astro`).
  - Inline Quick Search filter and UTF-8 BOM CSV export built directly into `Table.astro`.
- **SEO Top 1 — Phase A (QDF, Rich Snippets, Discover & E-E-A-T)**:
  - `public/images/og-cover.png` (`1200×630` PNG) replaces SVG OG images across all pages for Google Discover (`max-image-preview:large`) and social cards.
  - `src/libs/seoHelper.ts` injects live date + latest commodity prices into `<title>`, `<meta description>`, and above-the-fold daily market summary cards.
  - `src/components/FaqSection.astro` + unified `FAQPage` JSON-LD in `Layout.astro` targets People Also Ask & AI Overviews.
  - Bilingual E-E-A-T trust pages (`/about/`, `/disclaimer/`, `/privacy/`) linked globally in footer.
- **SEO Top 1 — Phases B, C & D (Programmatic SEO, IndexNow, CWV & Embed)**:
  - Programmatic routes `/gas/[slug]/` (34 provinces), `/gold/[slug]/` (20 types), `/oil/[slug]/` (6 fuels) with 3-level `BreadcrumbList` JSON-LD and 1-hop directory links from category pages.
  - Sitemap `<lastmod>` + post-deploy IndexNow submission (`scripts/ping-indexnow.mjs`) + debounced GitHub `repository_dispatch` webhook from `news-financial-tool/src/services/website-sync.ts`.
  - Dynamic lazy-loaded Highcharts (`IntersectionObserver`) in `Chart.astro` and free `/embed/` iframe backlink generator page.
- **Technical SEO & GEO (`llms.txt`) Hardening**:
  - `Layout.astro` supports `hasEnVersion`, `enFallbackPath`, `heading`, and conditional `includeDatasetSchema` (emitting `Dataset`/`DataFeed` JSON-LD only on data routes, preventing 404 `hreflang="en"` links on VI-only programmatic/embed/news pages, and fixing EN `BreadcrumbList` root URLs).
  - `BlankLayout.astro` emits `noindex, nofollow` with resolved titles; `astro.config.mjs` excludes `/go/`, `/widget/`, and `/404` from sitemap and sets `monthly` `changefreq` for static policy pages; `robots.txt.ts` disallows `/go/` and `/en/go/` across every AI crawler block.
  - Added custom branded `src/pages/404.astro` (`noindex={true}`), language-routed `/news/[slug]/` vs `/en/news/[slug]/`, and upgraded `/llms.txt` & `/llms-full.txt` (corrected Gold unit to Thousand VND/mace, added day-before diffs, EVN 6-tier tariff table, and latest news briefings).
- **Progressive Web App (PWA) Architecture (Zero-Dependency)**:
  - `public/manifest.webmanifest` + PNG icons (`public/icons/{apple-touch-icon,icon-192,icon-512,icon-maskable-512}.png`) with `standalone` mode and 4 app shortcuts (Gold, Oil, Gas, News).
  - `public/sw.js` implements Network-First for HTML navigations (preserving daily price freshness with `/offline/` fallback), Stale-While-Revalidate for `/api/` & `/data/` JSON archives, and Cache-First for hashed `/_astro/` & static assets while bypassing `/go/`.
  - `Layout.astro` wires `<link rel="manifest">`, iOS `apple-touch-icon` / `apple-mobile-web-app-*` meta tags, Service Worker registration, and an unobtrusive `beforeinstallprompt` "Cài App" / "Install App" button.
  - `src/pages/offline.astro` (`noindex={true}`, excluded from sitemap in `astro.config.mjs`) provides a branded offline recovery screen.
- **SEO Risk Mitigation (Tools vs News Separation, E-E-A-T, Table & VideoObject Schema)**:
  - `src/libs/seoHelper.ts` provides `normalizeNewsTitle`, `isAutomatedSummaryArticle`, and `detectRelatedCommodity` so automated short news summaries are marked `noindex` (and excluded from `sitemap-0.xml` in `astro.config.mjs`), protecting core tool pages (`/gold/`, `/oil/`, `/gas/`, `/electric/`) from Scaled Content Abuse signals while auto-injecting live commodity price widgets into `NewsDetailView.astro`.
  - Dashboard (`/` & `/en/`) and `NewsDetailView.astro` display prominent E-E-A-T official data source attributions (SJC, PNJ, Petrolimex, Gas, EVN) and links to `/about/` and `/disclaimer/`.
  - `Layout.astro` emits `Table` schema alongside `DataFeed`/`Dataset` on data routes and full editorial `author` metadata on `NewsArticle`; `VideoHubView.astro` emits `ItemList` of `VideoObject` JSON-LD for daily 9:16 price reels and synced short videos.







