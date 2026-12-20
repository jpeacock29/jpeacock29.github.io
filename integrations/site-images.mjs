// Runs after every build:
// 1. makes the resized WebP copies of uploaded photos that the pages ask for (see photo() in src/lib/images.ts);
// 2. draws the share card (/images/share.jpg) from the current home page portrait;
// 3. stops the build if any page links to a file on this site that does not exist, so nothing broken goes live.
import { readFile, readdir, mkdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = process.cwd();
const publicDir = join(root, 'public');

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(path)));
    else if (entry.name.endsWith('.html')) out.push(path);
  }
  return out;
}

const exists = (path) => access(path).then(() => true, () => false);

/** The resized copies: /resized/w900/images/about/headshot.png.webp is headshot.png, 900 pixels wide. */
async function makeCopies(dist, pages) {
  const wanted = new Set();
  for (const html of pages) {
    for (const m of html.matchAll(/\/resized\/w(\d+)(\/[^"'\s?#)]+)\.webp(?=["'\s?#),])/g)) wanted.add(`${m[1]} ${m[2]}`);
  }
  for (const item of wanted) {
    const [width, src] = item.split(' ');
    const out = join(dist, 'resized', `w${width}`, `${decodeURI(src)}.webp`);
    await mkdir(dirname(out), { recursive: true });
    await sharp(join(publicDir, decodeURI(src))).resize({ width: Number(width), withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  }
  return wanted.size;
}

/** The share card: navy gradient, name and headline (src/assets/share/text.png), and the portrait on the right. */
async function makeShareCard(dist) {
  const site = JSON.parse(await readFile(join(root, 'src/data/site.json'), 'utf8'));
  const W = 1200, H = 630;
  const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1c3040"/><stop offset="0.45" stop-color="#263f51"/><stop offset="1" stop-color="#3f6380"/>
    </linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`);
  const layers = [{ input: join(root, 'src/assets/share/text.png'), left: 0, top: 0 }];
  if (site.photo?.startsWith('/') && (await exists(join(publicDir, site.photo)))) {
    const portrait = await sharp(join(publicDir, site.photo)).resize({ height: 600 }).png().toBuffer();
    const { width } = await sharp(portrait).metadata();
    layers.push({ input: portrait, left: Math.max(0, W - 40 - width), top: H - 600 });
  }
  const out = join(dist, 'images/share.jpg');
  await mkdir(dirname(out), { recursive: true });
  await sharp(background).composite(layers).jpeg({ quality: 86 }).toFile(out);
}

/** Every link or image on this site that points to a file the build did not produce. */
async function missingFiles(dist, pages) {
  const missing = new Map();
  for (const [file, html] of pages) {
    for (const m of html.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
      const path = decodeURI(m[1]);
      const candidates = path.endsWith('/') ? [join(dist, path, 'index.html')] : [join(dist, path), join(dist, path, 'index.html')];
      let found = false;
      for (const c of candidates) if (await exists(c)) { found = true; break; }
      if (!found) missing.set(path, file.slice(dist.length) || '/');
    }
  }
  return missing;
}

export default function siteImages() {
  return {
    name: 'site-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const dist = fileURLToPath(dir).replace(/\/$/, '');
        const pages = await Promise.all((await htmlFiles(dist)).map(async (f) => [f, await readFile(f, 'utf8')]));
        const copies = await makeCopies(dist, pages.map(([, html]) => html));
        await makeShareCard(dist);
        logger.info(`Made ${copies} resized image${copies === 1 ? '' : 's'} and the share card.`);
        const missing = await missingFiles(dist, pages);
        if (missing.size) {
          const list = [...missing].map(([path, page]) => `  ${path}  (linked from ${page})`).join('\n');
          throw new Error(`These files are linked from the site but do not exist:\n${list}\nUpload them again in Pages CMS, or remove the links.`);
        }
      },
    },
  };
}
