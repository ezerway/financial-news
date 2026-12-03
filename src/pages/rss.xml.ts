import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const siteOrigin = site ? site.origin : 'https://financial-news.ezerway.com';
  const rawNews = await getCollection('news');
  const articles = rawNews
    .map((e) => e.data)
    .sort((a, b) => (b.published_at > a.published_at ? 1 : -1))
    .slice(0, 50);

  const nowRfc = new Date().toUTCString();

  const newsItemsXml = articles
    .map((art) => {
      const link =
        art.language === 'en'
          ? `${siteOrigin}/en/news/${art.slug}/`
          : `${siteOrigin}/news/${art.slug}/`;
      const pubDate = Number.isNaN(new Date(art.published_at).getTime())
        ? nowRfc
        : new Date(art.published_at).toUTCString();
      return `    <item>
      <title>${escapeXml(art.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(art.category || 'finance')}</category>
      <description>${escapeXml(art.summary)}</description>
    </item>`;
    })
    .join('\n');

  const commodityFallbackXml = `    <item>
      <title>Bảng Giá Vàng SJC, PNJ, 24K Hôm Nay</title>
      <link>${siteOrigin}/gold/</link>
      <guid isPermaLink="false">${siteOrigin}/gold/#${new Date().toISOString().slice(0, 10)}</guid>
      <pubDate>${nowRfc}</pubDate>
      <category>gold</category>
      <description>Cập nhật bảng giá vàng SJC, PNJ, vàng nhẫn 24K và biểu đồ 30 ngày mới nhất.</description>
    </item>
    <item>
      <title>Giá Xăng Dầu Petrolimex Vùng 1 &amp; Vùng 2 Hôm Nay</title>
      <link>${siteOrigin}/oil/</link>
      <guid isPermaLink="false">${siteOrigin}/oil/#${new Date().toISOString().slice(0, 10)}</guid>
      <pubDate>${nowRfc}</pubDate>
      <category>oil</category>
      <description>Cập nhật giá xăng RON 95-V, RON 95-III, E5 RON 92 và dầu Diesel Petrolimex mới nhất.</description>
    </item>`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Financial News - Giá Vàng, Xăng Dầu &amp; Tin Tức Tài Chính</title>
    <link>${siteOrigin}/</link>
    <description>Cập nhật tin tức tài chính, xu hướng thị trường, giá vàng SJC, giá xăng dầu Petrolimex và giá gas hàng ngày tại Việt Nam.</description>
    <language>vi-VN</language>
    <lastBuildDate>${nowRfc}</lastBuildDate>
    <atom:link href="${siteOrigin}/rss.xml" rel="self" type="application/rss+xml" />
${newsItemsXml ? newsItemsXml + '\n' : ''}${commodityFallbackXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
