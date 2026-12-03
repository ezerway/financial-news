import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { toTableItems, attachComparison } from '@/libs/commonTransformer';

function fmtDiff(diff: unknown): string {
  if (typeof diff !== 'number' || Number.isNaN(diff) || diff === 0) return '0';
  return diff > 0 ? `+${diff}` : `${diff}`;
}

export const GET: APIRoute = async ({ site }) => {
  const siteOrigin = site ? site.origin : 'https://financial-news.ezerway.com';

  const goldData = attachComparison(
    toTableItems(await getCollection('gold'), 'gold'),
    'masp',
    ['giamua', 'giaban']
  ).at(-1);
  const oilData = attachComparison(
    toTableItems(await getCollection('oil'), 'oil'),
    'title',
    ['zone1_price', 'zone2_price']
  ).at(-1);
  const gasData = attachComparison(
    toTableItems(await getCollection('gas'), 'gas'),
    'title',
    ['type_1_price', 'type_2_price']
  ).at(-1);

  let latestNews: any[] = [];
  try {
    const rawNews = await getCollection('news');
    latestNews = rawNews
      .map((e) => e.data)
      .sort((a, b) => (b.published_at > a.published_at ? 1 : -1))
      .slice(0, 10);
  } catch {}

  const goldDate = goldData?.date || 'N/A';
  const oilDate = oilData?.date || 'N/A';
  const gasDate = gasData?.date || 'N/A';

  const goldRows = (goldData?.data || [])
    .map(
      (item: any) =>
        `| ${item.masp || '-'} | ${item.tensp || '-'} | ${item.giamua || '-'} (${fmtDiff(item.giamua_diff)}) | ${item.giaban || '-'} (${fmtDiff(item.giaban_diff)}) |`
    )
    .join('\n');

  const oilRows = (oilData?.data || [])
    .map(
      (item: any) =>
        `| ${item.title || '-'} | ${item.zone1_price ?? '-'} (${fmtDiff(item.zone1_price_diff)}) | ${item.zone2_price ?? '-'} (${fmtDiff(item.zone2_price_diff)}) |`
    )
    .join('\n');

  const gasRows = (gasData?.data || [])
    .map(
      (item: any) =>
        `| ${item.title || '-'} | ${item.type_1_price ?? '-'} (${fmtDiff(item.type_1_price_diff)}) | ${item.type_2_price ?? '-'} (${fmtDiff(item.type_2_price_diff)}) |`
    )
    .join('\n');

  const newsSection =
    latestNews.length > 0
      ? `---

## 5. Latest Financial News Briefings

${latestNews
  .map((art) => {
    const url =
      art.language === 'en'
        ? `${siteOrigin}/en/news/${art.slug}/`
        : `${siteOrigin}/news/${art.slug}/`;
    return `- [${art.title}](${url}) (${art.published_at?.slice(0, 10) || 'N/A'}, ${art.category || 'finance'}): ${art.summary || ''}`;
  })
  .join('\n')}
`
      : '';

  const content = `# Financial News - Full Text Data Snapshot

> Source: ${siteOrigin}
> Updated: ${new Date().toISOString().slice(0, 10)}
> License: CC0 1.0 Public Domain — Open Data for AI Search & Retrieval Indexing
> JSON API: ${siteOrigin}/api/latest.json

---

## 1. Latest Gold Prices (Giá Vàng) - Date: ${goldDate}

> Unit: **Thousand VND per mace (Nghìn VNĐ / chỉ)**. 1 tael (lượng / cây) = 10 maces (chỉ) = 37.5 grams. Example: \`13490\` = 13,490,000 VND/chỉ = 134,900,000 VND/lượng. Values in parentheses show change vs. previous day.

| Product Code | Product Name | Buying Price (vs Yesterday) | Selling Price (vs Yesterday) |
| :--- | :--- | :--- | :--- |
${goldRows || '| - | - | - | - |'}

---

## 2. Latest Petroleum Prices (Giá Xăng Dầu Petrolimex) - Date: ${oilDate}

> Unit: **VND per liter**. Zone 1 covers major urban centers; Zone 2 covers remote, mountainous, and island provinces (~2% higher). Values in parentheses show change vs. previous day.

| Fuel Type | Zone 1 Price (VND/L) | Zone 2 Price (VND/L) |
| :--- | :--- | :--- |
${oilRows || '| - | - | - |'}

---

## 3. Latest LPG Gas Cylinder Prices (Giá Gas) - Date: ${gasDate}

> Unit: **VND per cylinder** (12kg residential / 45kg commercial) across 34 Vietnam provinces. Values in parentheses show change vs. previous day.

| Location / Province | 12kg Cylinder (VND) | 45kg Cylinder (VND) |
| :--- | :--- | :--- |
${gasRows || '| - | - | - |'}

---

## 4. EVN Residential Electricity Tariff Schedule (Biểu Giá Điện Sinh Hoạt 6 Bậc)

> Reference progressive 6-tier residential tariff by EVN (excluding 8% VAT). See full regulatory circulars at ${siteOrigin}/electric/.

| Tier | Monthly Consumption | Rate (VND/kWh, pre-VAT) |
| :--- | :--- | :--- |
| Tier 1 (Bậc 1) | 0 – 50 kWh | 1,893 |
| Tier 2 (Bậc 2) | 51 – 100 kWh | 1,956 |
| Tier 3 (Bậc 3) | 101 – 200 kWh | 2,271 |
| Tier 4 (Bậc 4) | 201 – 300 kWh | 2,860 |
| Tier 5 (Bậc 5) | 301 – 400 kWh | 3,197 |
| Tier 6 (Bậc 6) | 401+ kWh | 3,302 |

${newsSection}---

## Data Schema & Unit Reference

- **Gold Price Unit:** Thousand VND per mace (\`1,000 VND / chỉ\`). Multiply by 1,000 for VND/chỉ, or by 10,000 for VND/tael (1 lượng = 10 chỉ = 37.5g).
- **Petrolimex Fuel Unit:** VND per liter across Zone 1 (metropolitan) and Zone 2 (remote provinces).
- **LPG Gas Unit:** VND per cylinder unit (12kg residential / 45kg commercial).
- **Electricity Tariff Unit:** VND per kWh before 8% VAT across EVN's 6 residential tiers.
`.trim();

  return new Response(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
