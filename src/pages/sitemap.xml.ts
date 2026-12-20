// The list of pages for search engines (linked from robots.txt). Posts copied from Substack are left out:
// their originals on Substack are the ones search engines should list.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const day = (d: Date) => d.toISOString().slice(0, 10);
  const papers = await getCollection('papers');
  const talks = await getCollection('talks');
  const posts = await getCollection('writing', (p) => !p.data.external && !p.data.url);
  const pages: { path: string; date?: Date }[] = [
    { path: '/' }, { path: '/writing/' }, { path: '/papers/' }, { path: '/talks/' }, { path: '/about/' },
    ...papers.map((p) => ({ path: `/papers/${p.id}/`, date: p.data.date })),
    ...talks.map((t) => ({ path: `/talks/${t.id}/`, date: t.data.date })),
    ...posts.map((w) => ({ path: `/writing/${w.id}/`, date: w.data.date })),
  ];
  const urls = pages.map(({ path, date }) =>
    `  <url><loc>${new URL(path, site)}</loc>${date ? `<lastmod>${day(date)}</lastmod>` : ''}</url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
