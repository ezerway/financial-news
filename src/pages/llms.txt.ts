import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const siteOrigin = site ? site.origin : 'https://financial-news.ezerway.com';
  
  const content = `# Financial News

> Financial News is a static, high-performance financial data dashboard tracking daily commodity prices and utility tariffs in Vietnam.

## Core Categories & Pages

- [Dashboard Overview](${siteOrigin}/): Daily high-level summary of Gold prices, Petrolimex fuel rates, and LPG gas cylinder prices.
- [Gold Prices (Giá Vàng)](${siteOrigin}/gold/): Real-time tracking of SJC gold, PNJ 24K gold, and bullion variants with 30-day interactive price history.
- [Fuel Prices (Giá Xăng Dầu)](${siteOrigin}/oil/): Petrolimex petroleum prices (RON 95-V, RON 95-III, E5 RON 92, Diesel) for Zone 1 & Zone 2.
- [LPG Gas Prices (Giá Gas)](${siteOrigin}/gas/): Retail LPG gas cylinder prices for 12kg household and 45kg commercial units across provinces in Vietnam.
- [Financial News & Trends (Tin Tức Tài Chính)](${siteOrigin}/news/): AI-curated financial news briefings, macroeconomic analysis, and verified market trends.
- [Short Videos Hub (Video Ngắn 9:16)](${siteOrigin}/videos/): Multi-platform 9:16 financial news reels and live daily commodity price widgets.
- [Electricity Tariffs (Giá Điện)](${siteOrigin}/electric/): Official retail electricity price schedules, regulatory policy notifications, and EVN circulars.

## English Localized Versions

- [English Dashboard](${siteOrigin}/en/): English localized financial summary dashboard.
- [English Gold Prices](${siteOrigin}/en/gold/): Gold price tracking in English.
- [English Fuel Prices](${siteOrigin}/en/oil/): Petrolimex fuel analytics in English.
- [English Gas Prices](${siteOrigin}/en/gas/): LPG gas rates in English.
- [English Financial News](${siteOrigin}/en/news/): Financial news briefings and market trends in English.
- [English Electricity Tariffs](${siteOrigin}/en/electric/): Electricity tariff documents in English.

## Additional Resources & Data Feeds

- [RSS Feed](${siteOrigin}/rss.xml): RSS 2.0 feed of latest financial news briefings and daily commodity price updates.
- [Latest Prices JSON API](${siteOrigin}/api/latest.json): Machine-readable JSON snapshot of today's Gold, Petrolimex Fuel, and Gas prices with day-before changes.
- [Full Data Snapshot](${siteOrigin}/llms-full.txt): Complete, raw text data snapshots of latest gold, fuel, and gas price tables.
- [Sitemap Index](${siteOrigin}/sitemap-index.xml): XML Sitemap index of all published routes.
`.trim();

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
