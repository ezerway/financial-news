import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const siteOrigin = site ? site.origin : 'https://financial-news.ezerway.com';

  const content = `# Financial News

> Financial News (EzerWay) is a static, high-performance financial data dashboard tracking daily commodity prices (SJC/PNJ Gold, Petrolimex Fuel, LPG Gas), EVN electricity tariffs, and AI-curated financial news in Vietnam.

## Core Categories & Pages (Vietnamese)

- [Dashboard Overview](${siteOrigin}/): Daily high-level summary of Gold prices, Petrolimex fuel rates, LPG gas cylinder prices, and latest financial news briefings.
- [Gold Prices (Giá Vàng)](${siteOrigin}/gold/): Real-time tracking of SJC gold, PNJ 24K gold, and bullion variants with 30-day interactive price history and unit converter.
- [Fuel Prices (Giá Xăng Dầu)](${siteOrigin}/oil/): Official Petrolimex petroleum prices (RON 95-V, RON 95-III, E5 RON 92, Diesel, Kerosene) for Zone 1 & Zone 2 with fill-up estimator.
- [LPG Gas Prices (Giá Gas)](${siteOrigin}/gas/): Retail LPG gas cylinder prices for 12kg household and 45kg commercial units across 34 provinces in Vietnam.
- [Electricity Tariffs (Giá Điện)](${siteOrigin}/electric/): Official EVN 6-tier residential retail electricity price schedules, regulatory circulars, and monthly bill calculator.
- [Financial News & Trends (Tin Tức Tài Chính)](${siteOrigin}/news/): AI-curated financial news briefings, macroeconomic analysis, and verified market trends.
- [Short Videos Hub (Video Ngắn 9:16)](${siteOrigin}/videos/): Multi-platform 9:16 financial news reels and live daily commodity price widgets.

## Granular Entity Pages (Programmatic SEO)

- [SJC 999.9 Gold Bar Price](${siteOrigin}/gold/sjc/): Dedicated daily buying/selling price, spread, and 30-day chart for SJC bullion.
- [PNJ 24K Ring Gold Price](${siteOrigin}/gold/n24k/): Daily tracking and calculator for PNJ 999.9 plain ring gold.
- [Petrolimex RON 95 (Level 5)](${siteOrigin}/oil/xang-e10-ron-95-muc-5/): Zone 1 & Zone 2 retail price and 30-day trend for RON 95-V.
- [Petrolimex E5 RON 92](${siteOrigin}/oil/xang-e5-ron-92-muc-2/): Zone 1 & Zone 2 retail price and 30-day trend for E5 RON 92.
- [Hanoi LPG Gas Price](${siteOrigin}/gas/ha-noi/): Daily 12kg & 45kg LPG cylinder rates in Hanoi.
- [Ho Chi Minh City LPG Gas Price](${siteOrigin}/gas/ho-chi-minh/): Daily 12kg & 45kg LPG cylinder rates in Ho Chi Minh City.
- URL Patterns: \`/gold/{slug}/\` (20 gold products), \`/oil/{slug}/\` (6 Petrolimex fuels), \`/gas/{slug}/\` (34 Vietnam provinces).

## English Localized Versions

- [English Dashboard](${siteOrigin}/en/): English localized financial summary dashboard.
- [English Gold Prices](${siteOrigin}/en/gold/): Gold price tracking & converter in English.
- [English Fuel Prices](${siteOrigin}/en/oil/): Petrolimex fuel analytics & calculator in English.
- [English Gas Prices](${siteOrigin}/en/gas/): LPG gas rates across 34 provinces in English.
- [English Electricity Tariffs](${siteOrigin}/en/electric/): EVN electricity tariff schedules & bill estimator in English.
- [English Financial News](${siteOrigin}/en/news/): Financial news briefings and market trends in English.
- [English Short Videos Hub](${siteOrigin}/en/videos/): 9:16 vertical financial short videos and live price widgets in English.

## Developer APIs, Archives & Embeds

- [Full Data Snapshot (Markdown)](${siteOrigin}/llms-full.txt): Complete, raw Markdown tables of today's gold, fuel, gas prices (with day-before changes), EVN 6-tier electricity rates, and latest news briefings.
- [Latest Prices JSON API](${siteOrigin}/api/latest.json): Machine-readable JSON snapshot of today's Gold, Petrolimex Fuel, and Gas prices with day-before diffs.
- [Historical Monthly JSON Archives](${siteOrigin}/data/gold/dates.json): Static monthly archive indexes at \`/data/{gold|oil|gas}/dates.json\` and monthly payloads at \`/data/{gold|oil|gas}/{YYYY-MM}.json\`.
- [Free Embeddable Price Widgets](${siteOrigin}/embed/): Copy-paste iframe embed codes for blogs and news websites.
- [RSS 2.0 Feed](${siteOrigin}/rss.xml): Syndicated feed of latest financial news briefings and daily commodity updates.
- [Sitemap Index](${siteOrigin}/sitemap-index.xml): XML Sitemap index of all canonical indexable routes.

## About, Methodology & Policies

- [About & Official Data Sources](${siteOrigin}/about/) ([English](${siteOrigin}/en/about/)): Data sourcing methodology (SJC, PNJ, Petrolimex, EVN).
- [Financial Disclaimer](${siteOrigin}/disclaimer/) ([English](${siteOrigin}/en/disclaimer/)): Reference-only notice for commodity prices and AI briefings.
- [Privacy Policy](${siteOrigin}/privacy/) ([English](${siteOrigin}/en/privacy/)): Privacy and browser storage policy.
`.trim();

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
