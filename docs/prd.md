# Product Requirement Document (PRD)

## 1. Project Overview

**Product Name:** Financial News & Commodity Tracking System (`finance`)  
**Repository:** `ezerway/financial-news`  
**Target Domain:** `financial-news.ezerway.com`  

The **Financial News** system is a high-performance, lightweight web dashboard engineered to aggregate, transform, and visualize daily financial asset and commodity data in Vietnam. Key assets tracked include **Gold Prices (SJC, PNJ, Ring Gold)**, **Petroleum/Fuel Prices (Petrolimex Zone 1 & Zone 2)**, **LPG Gas Prices**, and **Electricity Tariff Schedules**.

---

## 2. Problem Statement & Objectives

### 2.1 Problem Statement
Financial asset prices such as gold standard rates and fuel costs fluctuate daily and are published across fragmented web sources without unified historical tracking, clean visualization, or static archival accessibility.

### 2.2 Core Objectives
- **Centralized Data Aggregation:** Store date-partitioned JSON and Markdown snapshots locally in the codebase under `./databases/YYYY-MM-DD/`.
- **Fast Static Delivery:** Render pre-built static pages with Astro 6.x SSG (Server-Side Generation) for instant page loads and zero server overhead.
- **Interactive Analytics:** Provide historical trend charts via Highcharts alongside calendar-driven historical lookup tables.
- **Automated Deployment:** Deploy changes seamlessly to CloudPanel VPS via GitHub Actions on every push to the `main` branch.

---

## 3. Key Target Audiences & Use Cases

1. **Individual Investors & Consumers:** Monitor daily purchasing and selling rates for SJC gold, PNJ 24K gold, and local bullion variants.
2. **Drivers & Logistics Operators:** Track Petrolimex gasoline (RON 95-V, RON 95-III, E5 RON 92) and diesel price adjustments across Zone 1 and Zone 2.
3. **Analysts & Utility Subscribers:** Inspect official electricity tariff schedules and utility regulations.

---

## 4. Product Features & Scope

### 4.1 Dashboard Overview (`/`, `/en/`)
- Market Ticker bar displaying headline Gold SJC, RON 95, E5 RON 92, and Gas 12kg rates with day-before comparison badges (`▲`/`▼`).
- Latest AI financial news briefing cards linking to `/news/`.
- Summary price tables for Gold, Petroleum, and Gas with inline quick search and UTF-8 CSV export.

### 4.2 Gold Price Tracking (`/gold/`, `/en/gold/`)
- **Data Attributes:** Product Code (`masp`), Product Name (`tensp`), Buying Price (`giamua`), Selling Price (`giaban`).
- **Interactive Gold Converter:** Calculate Buy/Sell values and spread by Tael (`Lượng`), Mace (`Chỉ`), or `Phân`.
- **30-Day Trend Chart:** Multi-line Highcharts interactive chart tracking key gold products (`SJC`, `N24K`, `KB`, `TL`, `PNJ`).
- **Lazy-Loading Historical Calendar:** Instant latest-day SSR with on-demand monthly archive fetching.

### 4.3 Petroleum / Fuel Price Analytics (`/oil/`, `/en/oil/`)
- **Data Attributes:** Title (`title`), Zone 1 Price (`zone1_price`), Zone 2 Price (`zone2_price`), Effective Date (`date`).
- **Interactive Fuel Estimator:** Calculate fill-up cost by fuel type, liters, and pricing zone.
- **Price Chart & Calendar Matrix:** Interactive 30-day chart with alias normalization and lazy historical lookup.

### 4.4 LPG Gas Price Analytics (`/gas/`, `/en/gas/`)
- Retail 12kg and commercial 45kg cylinder prices across 34 provinces with quick search, CSV export, and 1080×1920 video widget.

### 4.5 Electricity Tariff Notices (`/electric/`, `/en/electric/`)
- Interactive **6-Tier Residential EVN Bill Estimator** (incl. 8% VAT).
- Markdown-compiled reader parsing regulatory notifications and EVN policy circulars (`Prose.astro`).

### 4.6 Editorial News, Short Videos & Smart Redirect (`/news/`, `/videos/`, `/go/`)
- **Editorial News (`/news/`, `/news/[slug]/`)**: Synced AI financial news from `news-financial-tool` with `NewsArticle` JSON-LD, `/rss.xml`, live commodity cross-links, and `/go/`-wrapped verified sources.
- **Short Videos Hub (`/videos/`)**: Live 9:16 price widgets and multi-platform social reels (Facebook Reels, TikTok, YouTube Shorts, Zalo Video).
- **Smart Redirect Bridge (`/go/?to=...&ref=...&pid=...`)**: 5-second branded countdown with protocol validation, click analytics beacon, contextual AI summary CTA, and live market retention cards.
- **Ground-Truth API (`/api/latest.json`)**: Machine-readable daily commodity JSON feed consumed by `news-financial-tool`.

---

## 5. Non-Functional Requirements (NFRs)

- **Performance:** First Contentful Paint (FCP) < 0.8s; zero client JS except for Highcharts dynamic chart rendering.
- **SEO & Accessibility:** Fully semantic HTML5 header hierarchy, dynamic title generation, responsive viewport metadata, and Tailwind Plus UI elements.
- **Design & UI:** Modern dark/light theme toggle support via Tailwind CSS v4, dark mode color tokens (`bg-gray-800`, `dark:text-white`), responsive flexbox/grid containers.
- **Reliability:** Strict schema validation using Astro Zod content collections preventing broken data builds.

---

## 6. Success Metrics

- **Zero Build Failures:** 100% build success rate on GitHub Actions pipeline.
- **Sub-second Page Load:** Instant static asset rendering on CloudPanel VPS web server.
- **Data Consistency:** Daily snapshot directories accurately parsed without schema runtime errors.
