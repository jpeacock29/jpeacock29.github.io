// A plain-text summary of the site for AI tools (the proposed llms.txt convention: https://llmstxt.org).
import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { byDateDesc, listNames } from '../lib/format';

export const GET: APIRoute = async ({ site: base }) => {
  const site = (await getEntry('site', 'site'))!.data;
  const about = (await getEntry('pages', 'about'))!;
  const url = (path: string) => new URL(path, base).href;
  const papers = (await getCollection('papers')).sort(byDateDesc);
  const talks = (await getCollection('talks')).sort(byDateDesc);
  const writing = (await getCollection('writing')).sort(byDateDesc);
  const year = (d: Date) => d.getUTCFullYear();
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.intro}`,
    '',
    about.body?.trim().replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') ?? '',
    '',
    `Contact: ${site.email}. Newsletter: ${site.substack}. CV: ${site.cv ? url(site.cv) : 'on request'}.`,
    '',
    '## Papers',
    ...papers.map((p) => `- [${p.data.title}](${url(`/papers/${p.id}/`)}): ${listNames(p.data.authors)}. ${p.data.venue ? `${p.data.venue}, ` : ''}${p.data.type}, ${year(p.data.date)}.`),
    '',
    '## Writing',
    ...writing.map((w) => `- [${w.data.title}](${w.data.url ?? url(`/writing/${w.id}/`)}): ${w.data.publication}, ${year(w.data.date)}.${w.data.subtitle ? ` ${w.data.subtitle}` : ''}`),
    '',
    '## Talks',
    ...talks.map((t) => `- [${t.data.title}](${url(`/talks/${t.id}/`)}): ${t.data.kind}, ${t.data.event}, ${year(t.data.date)}.`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
