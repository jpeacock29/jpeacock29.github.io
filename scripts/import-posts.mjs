// Copies Substack posts into src/content/writing/ from the Alternative Perspective project folder.
//
// The posts themselves are archived from Substack by `substack-sync`, a separate script on
// Jacob's Mac, which saves each one as Published/<post folder>/<post-address>.md (see the
// Claude-IT wiki, substack-sync.md). This copies those files in, tidied for the site.
// scripts/mac-publish-posts.sh runs it daily, right after substack-sync, and pushes the result. By hand:
//   npm run import-posts                       # from the usual folder
//   npm run import-posts -- path/to/Published  # from another folder
//
// A post is kept up to date while its file here says `sync: true`. Untick "Keep in sync with
// Substack" in the dashboard (or set `sync: false`) to keep your own edits. Posts are never deleted.

import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'node-html-parser';

const PUBLISHED = process.argv[2]
  ?? join(homedir(), 'MEGA/Personal/Active/Projects/Alternative-Perspective/Published');
const OUT = new URL('../src/content/writing/', import.meta.url);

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

if (!existsSync(PUBLISHED)) throw new Error(`Missing folder: ${PUBLISHED}`);
await mkdir(OUT, { recursive: true });
let found = 0;
let written = 0;
for (const folder of await readdir(PUBLISHED, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  for (const name of await readdir(join(PUBLISHED, folder.name))) {
    if (!name.endsWith('.md')) continue;
    const text = await readFile(join(PUBLISHED, folder.name, name), 'utf8');
    // Only substack-sync's copies: a header whose url is this post on Substack.
    const match = text.match(/^---\n([\s\S]*?)\n---\n\n([\s\S]*)$/);
    const url = match && /^url: "(.*)"$/m.exec(match[1])?.[1];
    const slug = name.slice(0, -3);
    if (!url || !url.endsWith(`/p/${slug}`)) continue;
    found++;
    const file = new URL(`${slug}.md`, OUT);
    const prev = existsSync(file) ? await readFile(file, 'utf8') : '';
    if (/^sync:\s*false\s*$/m.test(prev)) continue; // edited by hand; leave alone
    const header = match[1].replace(/^sync:.*$/m, 'sync: true');
    const next = `---\n${header}\n---\n\n${cleanHtml(match[2].trim(), url)}\n`;
    if (prev !== next) { await writeFile(file, next); written++; console.log(`Saved ${slug}.md`); }
  }
}
console.log(`Import: ${found} posts in ${PUBLISHED}, ${written} files written.`);
