import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { toTableItems, attachComparison } from '@libs/commonTransformer';

export const GET: APIRoute = async ({ site }) => {
  const siteOrigin = site ? site.origin : 'https://financial-news.ezerway.com';

  const goldItems = attachComparison(
    toTableItems(await getCollection('gold'), 'gold'),
    'masp',
    ['giamua', 'giaban']
  );
  const oilItems = attachComparison(
    toTableItems(await getCollection('oil'), 'oil'),
    'title',
    ['zone1_price', 'zone2_price']
  );
  const gasItems = attachComparison(
    toTableItems(await getCollection('gas'), 'gas'),
    'title',
    ['type_1_price', 'type_2_price']
  );

  const latestGold = goldItems.at(-1);
  const latestOil = oilItems.at(-1);
  const latestGas = gasItems.at(-1);

  const goldRows: any[] = latestGold?.data || [];
  const oilRows: any[] = latestOil?.data || [];
  const gasRows: any[] = latestGas?.data || [];

  const payload = {
    generated_at: new Date().toISOString(),
    source: siteOrigin,
    pages: {
      gold: `${siteOrigin}/gold/`,
      oil: `${siteOrigin}/oil/`,
      gas: `${siteOrigin}/gas/`,
      news: `${siteOrigin}/news/`,
    },
    widgets: {
      gold: `${siteOrigin}/gold/widget/`,
      oil: `${siteOrigin}/oil/widget/`,
      gas: `${siteOrigin}/gas/widget/`,
      gold_en: `${siteOrigin}/en/gold/widget/`,
      oil_en: `${siteOrigin}/en/oil/widget/`,
      gas_en: `${siteOrigin}/en/gas/widget/`,
    },
    gold: {
      date: latestGold?.date || null,
      unit: 'Nghìn VNĐ/chỉ',
      highlights: {
        sjc:
          goldRows.find((r) => String(r.masp || '').toUpperCase().includes('SJC')) ||
          goldRows[0] ||
          null,
        ring24k:
          goldRows.find((r) => String(r.masp || '').toUpperCase().includes('N24K')) || null,
        pnj:
          goldRows.find((r) => String(r.masp || '').toUpperCase().includes('PNJ')) || null,
      },
      items: goldRows,
    },
    oil: {
      date: latestOil?.date || null,
      unit: 'VNĐ/lít',
      highlights: {
        ron95:
          oilRows.find((r) => String(r.title || '').includes('95')) || oilRows[0] || null,
        e5ron92:
          oilRows.find((r) => String(r.title || '').includes('92')) || oilRows[1] || null,
        diesel:
          oilRows.find((r) => String(r.title || '').toUpperCase().includes('DO')) || null,
      },
      items: oilRows,
    },
    gas: {
      date: latestGas?.date || null,
      unit: 'VNĐ/bình',
      highlights: {
        hanoi:
          gasRows.find((r) => String(r.title || '').includes('Hà Nội')) || gasRows[0] || null,
        hcm:
          gasRows.find((r) => String(r.title || '').includes('Hồ Chí Minh')) || null,
      },
      items: gasRows,
    },
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
