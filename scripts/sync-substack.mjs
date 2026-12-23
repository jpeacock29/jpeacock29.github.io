// Copies posts from the Substack newsletter into src/content/writing/ as Markdown files.
//
// Runs daily on Jacob's Mac (scripts/mac-substack-sync.sh, which also pushes the result;
// Substack refuses its feed to GitHub's servers) and can be run by hand:
//   npm run sync-substack                     # read the live feed
//   npm run sync-substack -- path/to/feed.xml # read a saved copy of the feed
//
// A post is written once and then kept up to date with Substack while its file says
// `sync: true`. Untick "Keep in sync with Substack" in the dashboard (or set `sync: false`)
// to keep your own edits. Posts that drop out of the feed are never deleted.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { XMLParser } from 'fast-xml-parser';
import { parse } from 'node-html-parser';

const site = JSON.parse(await readFile(new URL('../src/data/site.json', import.meta.url), 'utf8'));
const FEED = `${site.substack.replace(/\/$/, '')}/feed`;
const OUT = new URL('../src/content/writing/', import.meta.url);

const source = process.argv[2];
const xml = source
  ? await readFile(source, 'utf8')
  : await fetch(FEED, {
      headers: {
        // The usual form for automated readers.
        'user-agent': 'Mozilla/5.0 (compatible; jacobpeacock.com-sync/1.0; +https://www.jacobpeacock.com/)',
        accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.8',
      },
    }).then((r) => {
      if (!r.ok) throw new Error(`Feed request failed: ${r.status} ${r.statusText}`);
      return r.text();
    });

const feed = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' }).parse(xml);
const channel = feed.rss.channel;
const items = [].concat(channel.item ?? []);
const publication = String(channel.title ?? 'Alternative Perspective');

/** Strip Substack's sign-up boxes, share buttons and image-expand icons; keep the writing. */
function cleanHtml(html, postUrl) {
  const root = parse(html);
  const drop = ['.subscription-widget-wrap-editor', '.subscription-widget-wrap', '.button-wrapper',
    '.image-link-expand', 'form', '.share-dialog', '.paywall-jump'];
  for (const sel of drop) root.querySelectorAll(sel).forEach((el) => el.remove());
  // Footnote links should jump within this page, not back to Substack.
  root.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (href.startsWith(`${postUrl}#`)) a.setAttribute('href', href.slice(postUrl.length));
  });
  // The page title is the only h1, so Substack's section headings move down a level (h1 → h2 …).
  for (let level = 5; level >= 1; level--) {
    root.querySelectorAll(`h${level}`).forEach((h) => { h.tagName = `H${level + 1}`; });
  }
  // Lazy-load images.
  root.querySelectorAll('img').forEach((img) => img.setAttribute('loading', 'lazy'));
  return root.toString().trim();
}

const yamlString = (s) => JSON.stringify(String(s)); // JSON strings are valid YAML

await mkdir(OUT, { recursive: true });
let written = 0;
for (const item of items) {
  const url = String(item.link).replace(/\/$/, '');
  const slug = url.split('/p/')[1];
  if (!slug) continue;
  const file = new URL(`${slug}.md`, OUT);
  if (existsSync(file)) {
    const current = await readFile(file, 'utf8');
    if (/^sync:\s*false\s*$/m.test(current)) continue; // edited by hand; leave alone
  }
  const html = cleanHtml(String(item['content:encoded'] ?? ''), url);
  const date = new Date(item.pubDate).toISOString().slice(0, 10);
  const frontmatter = [
    '---',
    `title: ${yamlString(item.title)}`,
    item.description ? `subtitle: ${yamlString(item.description)}` : null,
    `date: ${date}`,
    `publication: ${yamlString(publication)}`,
    `url: ${yamlString(url)}`,
    item.enclosure?.url ? `image: ${yamlString(item.enclosure.url)}` : null,
    'sync: true',
    '---',
  ].filter(Boolean).join('\n');
  const next = `${frontmatter}\n\n${html}\n`;
  const prev = existsSync(file) ? await readFile(file, 'utf8') : '';
  if (prev !== next) { await writeFile(file, next); written++; console.log(`Saved ${slug}.md`); }
}
console.log(`Substack sync: ${items.length} posts in feed, ${written} files written.`);
