# System Architecture & Technical Specifications

## 1. High-Level System Architecture

The **Financial News** system follows a static-first data-driven architecture using Astro 6, Tailwind CSS v4, and Highcharts. The application reads date-partitioned file storage directly at build time to produce a fully static web interface hosted on a Linux VPS running CloudPanel.

```
┌─────────────────────────────────────────────────────────┐
│              File-Based Data Store                      │
│             ./databases/YYYY-MM-DD/                     │
│   ├── gold/*.json   ├── oil/*.json   ├── electric/*.md  │
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────┐
│            Astro Content Collections Layer              │
│       src/content.config.ts (Zod Glob Loader)           │
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────┐
│              Data Transformers & Helpers                │
│             src/libs/commonTransformer.ts               │
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────┐
│               Astro Components & Layout                 │
│  src/components/{CalendarTable, Chart, Table, Prose}    │
│            src/layouts/Layout.astro                     │
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼ Static Build Output (./dist)
┌─────────────────────────────────────────────────────────┐
│             GitHub Actions CI/CD Pipeline               │
│          .github/workflows/deploy.yml                   │
│         (Build -> Rsync over SSH -> VPS Public)          │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack

| Layer | Technology / Library | Version / Details |
| :--- | :--- | :--- |
| **Framework** | Astro | `^6.3.7` (SSG Node `>=22.12.0`) |
| **Styling** | Tailwind CSS & `@tailwindcss/vite` | `^4.2.2` with `@tailwindcss/typography` |
| **UI Components** | `@tailwindplus/elements` | Web components library (CDN loaded) |
| **Data Visualization** | Highcharts | `^12.5.0` client-side chart library |
| **Validation** | Zod / Astro Content API | Schema enforcement in `content.config.ts` |
| **Package Manager** | pnpm | `11.2.2` |
| **Deployment Target** | CloudPanel VPS | Rsync deployment via GitHub Actions |

---

## 3. Core Directory Layout

```
finance/
├── .github/workflows/
│   └── deploy.yml          # GitHub Actions deployment workflow
├── databases/              # Date-partitioned JSON/MD snapshot store
│   ├── YYYY-MM-DD/
│   │   ├── gold/           # Daily gold rate JSONs
│   │   ├── oil/            # Daily petrolimex fuel JSONs
│   │   ├── gas/            # Daily gas price JSONs
│   │   └── electric/       # Daily electricity policy Markdown docs
│   └── schema.ts           # TypeScript domain interfaces
├── docs/                   # System & project documentation
│   ├── prd.md
│   ├── architecture.md
│   ├── task.md
│   └── implementation_plan.md
├── scripts/                # Prebuild & integration scripts
│   ├── build-archives.mjs  # Generates monthly static JSON archives in public/data/
│   └── sync-news.mjs       # Syncs published articles & reels from news-financial-tool
├── src/
│   ├── assets/             # SVGs and images
│   ├── components/         # Reusable Astro components
│   │   ├── CalendarTable.astro      # Lazy-loading calendar & table switcher
│   │   ├── Chart.astro              # Highcharts client wrapper
│   │   ├── ElectricCalculator.astro # EVN 6-tier bill estimator
│   │   ├── FuelCalculator.astro     # Fuel fill-up cost estimator
│   │   ├── FuelSlider.astro         # 1080x1920 Petrolimex 9:16 video widget
│   │   ├── GasSlider.astro          # 1080x1920 Gas 9:16 video widget
│   │   ├── GoldCalculator.astro     # Gold Tael/Mace/Phan converter
│   │   ├── GoldSlider.astro         # 1080x1920 Gold 9:16 video widget
│   │   ├── MarketTicker.astro       # Top market ticker bar
│   │   ├── NewsDetailView.astro     # Editorial article detail + live price cross-links
│   │   ├── NewsListView.astro       # Editorial news listing + client filters
│   │   ├── Prose.astro              # Markdown typography wrapper
│   │   ├── RedirectBridge.astro     # Smart /go/ bridge with beacon & AI CTA
│   │   ├── Table.astro              # Data table with diff badges, search & CSV export
│   │   └── VideoHubView.astro       # Multi-platform 9:16 short-video showcase
│   ├── layouts/
│   │   ├── Layout.astro             # Navigation, dark/light toggle, SEO & JSON-LD shell
│   │   └── BlankLayout.astro        # Minimal layout for 1080x1920 widgets
│   ├── libs/
│   │   ├── commonTransformer.ts     # Date parsing, comparison diffs & Highcharts series
│   │   └── databaseMeta.ts          # Fast directory-only historical date indexer
│   ├── pages/
│   │   ├── api/latest.json.ts       # Static ground-truth JSON API for AI tool
│   │   ├── go/index.astro           # Smart redirect bridge (+ /en/go/)
│   │   ├── news/                    # Editorial news index & [slug] pages (+ /en/news/)
│   │   ├── videos/index.astro       # Short videos hub (+ /en/videos/)
│   │   ├── rss.xml.ts               # RSS 2.0 feed
│   │   ├── llms.txt.ts              # LLM discovery index
│   │   ├── llms-full.txt.ts         # Full markdown data snapshot
│   │   ├── index.astro              # Main Dashboard (+ /en/)
│   │   ├── gold.astro               # Gold analytics & widget (+ /en/gold)
│   │   ├── oil.astro                # Petroleum analytics & widget (+ /en/oil)
│   │   ├── gas.astro                # Gas analytics & widget (+ /en/gas)
│   │   └── electric.astro           # Electricity reader & calculator (+ /en/electric)
│   ├── styles/
│   │   └── global.css               # Tailwind CSS v4 + class-based dark variant
│   └── content.config.ts            # Windowed Astro collection loaders & Zod schemas
├── astro.config.mjs        # Astro configuration (trailingSlash: 'always', i18n, sitemap)
├── package.json            # Node dependencies and prebuild/build scripts
└── tsconfig.json           # TypeScript configuration with path aliases (@/*)
```

---

## 4. Data Layer & Schema Specifications

Data is stored hierarchically in `./databases/YYYY-MM-DD/<collection>/<filename>.json`.

### 4.1 Gold Price Collection (`gold`)
- **Loader:** Glob pattern `**/gold/*.json`
- **Schema:**
  ```ts
  {
    masp: string;     // Product code (e.g. SJC, N24K, PNJ)
    tensp: string;    // Product full display name
    giaban: string | number; // Selling price
    giamua: string | number; // Buying price
  }
  ```

### 4.2 Petroleum Collection (`oil`)
- **Loader:** Glob pattern `**/oil/*.json`
- **Schema:**
  ```ts
  {
    id: number;
    created_at: string;
    updated_at: string;
    petrolimex_id: string;
    date: string;
    title: string;          // Fuel name (e.g. Xăng RON 95-V)
    zone1_price: number;    // Zone 1 price in VND
    zone2_price: number;    // Zone 2 price in VND
  }
  ```

### 4.3 Gas Collection (`gas`)
- **Loader:** Glob pattern `**/gas/*.json`
- **Schema:**
  ```ts
  {
    id: number;
    created_at: string;
    updated_at: string;
    zone_id: number;
    date: string;
    title: string;          // Zone / City name (e.g. Hà Nội, Hồ Chí Minh)
    type_1_price: number;   // Price for 12kg gas cylinder in VND
    type_2_price: number;   // Price for 45kg gas cylinder in VND
  }
  ```

### 4.4 News Collection (`news`)
- **Loader:** `windowedNewsLoader(200)` reading `./databases/YYYY-MM-DD/news/*.json` synced from `news-financial-tool` (`GET /api/public/feed`).
- **Schema:** `id`, `slug`, `title`, `summary`, `content`, `geo`, `language`, `category`, `approx_traffic`, `related_commodity`, `sources`, `social_links`, `published_at`.

### 4.5 Electricity Collection (`electric`)
- Loaded via `import.meta.glob("@databases/*/electric/*.md")` for rendering compiled HTML content.

### 4.6 Windowed Loading & Monthly JSON Archives
- `src/content.config.ts` uses `windowedJsonLoader(model, 35)` for `gold`, `oil`, and `gas` to keep Astro's Content Store lightweight (~2s builds).
- `scripts/build-archives.mjs` builds compact monthly JSON files in `public/data/{model}/{YYYY-MM}.json` (copied to `dist/data/`), which `CalendarTable.astro` lazy-fetches on demand with in-memory caching.

---

## 5. Data Transformation & Visualizations

### 5.1 `commonTransformer.ts`
1. `toTableItems(collection, model)`: Extracts date and time strings from folder structure IDs (e.g. `2026-07-28/gold/160000.json` -> `2026-07-28T16:00:00.000Z`).
2. `toChart(collection, keyField, valueField, pageSize=30, ids=[])`:
   - Filters the collection by target product IDs with alias support (e.g., SJC, RON 95-V matching historical name variants like E10 RON 95 Mức 5 / RON 95-V).
   - Generates Highcharts category array (formatted dates: `Jul 28`) and aligned multi-series price arrays with null-safety for missing dates.

### 5.2 Client-Side Highcharts Component (`Chart.astro`)
- Encapsulates Highcharts options into `data-chart` attribute on container HTML elements.
- Executes client-side script targeting `.astro-chart` elements for rendering.

---

## 6. CI/CD Deployment Workflow

The project deploys automatically to CloudPanel VPS via GitHub Actions (`.github/workflows/deploy.yml`):

1. **Trigger:** `push` on branch `main`, `repository_dispatch` (`types: [news-updated]` from `news-financial-tool`), or manual `workflow_dispatch`.
2. **Environment:** Node 24 with pnpm `11.2.2` frozen lockfile, `NODE_OPTIONS="--max-old-space-size=6144"`, `ASTRO_TELEMETRY_DISABLED="1"`, and optional integration secrets (`NEWS_TOOL_FEED_URL`, `NEWS_TOOL_API_KEY`, `PUBLIC_CLICK_TRACK_URL`).
3. **Build:** Executes `pnpm run build` (`sync-news` → `build-archives` → `astro build`) outputting static web files to `./dist/`.
4. **Deploy:** Uses `burnett01/rsync-deployments@v9` with flags `-rlptDvz --delete --no-perms --omit-dir-times` to sync `./dist/` to remote path `/home/ezerway-financial-news/htdocs/financial-news.ezerway.com/public`.
