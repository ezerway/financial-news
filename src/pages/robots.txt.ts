import type { APIRoute } from 'astro';

const getRobotsTxt = (sitemapURL: URL, llmsURL: URL) => `
User-agent: *
Disallow: /go/
Disallow: /en/go/
Allow: /

# AI Crawlers & LLM Search Agents
User-agent: GPTBot
Disallow: /go/
Disallow: /en/go/
Allow: /

User-agent: ChatGPT-User
Disallow: /go/
Disallow: /en/go/
Allow: /

User-agent: ClaudeBot
Disallow: /go/
Disallow: /en/go/
Allow: /

User-agent: PerplexityBot
Disallow: /go/
Disallow: /en/go/
Allow: /

User-agent: Google-Extended
Disallow: /go/
Disallow: /en/go/
Allow: /

User-agent: Applebot-Extended
Disallow: /go/
Disallow: /en/go/
Allow: /

Sitemap: ${sitemapURL.href}
# LLM Index: ${llmsURL.href}
`.trim();

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL('sitemap-index.xml', site);
  const llmsURL = new URL('llms.txt', site);
  return new Response(getRobotsTxt(sitemapURL, llmsURL), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
