// Images on the page: their size, and a resized WebP copy of each uploaded photo.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from 'image-size';
import { youtubeId } from './format';

type Size = { width?: number; height?: number };
const cache = new Map<string, Size>();

/** Width and height of an image, so the browser can reserve its space before it loads. */
export function imgSize(src?: string, video?: string): Size {
  if (!src) return video && youtubeId(video) ? { width: 480, height: 360 } : {};
  if (cache.has(src)) return cache.get(src)!;
  let size: Size = {};
  if (src.startsWith('/')) {
    try {
      const { width, height } = imageSize(readFileSync(publicFile(src)));
      size = { width, height };
    } catch { /* missing or unreadable: leave it to CSS */ }
  } else if (/i\.ytimg\.com\/vi\/[^/]+\/hqdefault/.test(src)) {
    size = { width: 480, height: 360 };
  } else {
    const m = src.match(/_(\d{2,5})x(\d{2,5})\.(?:jpe?g|png|webp|gif)/i); // Substack images carry their size in the name
    if (m) size = { width: +m[1], height: +m[2] };
  }
  cache.set(src, size);
  return size;
}

const publicFile = (src: string) => join(process.cwd(), 'public', decodeURI(src));

/**
 * An uploaded photo, ready for the page: a WebP copy at most `width` pixels wide, whatever size was uploaded.
 * The copy is made after the build by integrations/site-images.mjs, which finds these /resized/ addresses in the pages.
 * A photo that is not in public/ stops the build, so a broken image never goes live.
 */
export function photo(src: string | undefined, width: number): { src?: string; width?: number; height?: number } {
  if (!src) return {};
  if (!src.startsWith('/')) return { src, ...imgSize(src) }; // from another site (Substack, YouTube): as it is
  if (!existsSync(publicFile(src))) {
    throw new Error(`Image not found: ${src}. Upload it again in Pages CMS, or choose another image where it is used.`);
  }
  const size = imgSize(src);
  if (/\.(svg|gif)$/i.test(src) || !size.width || !size.height) return { src, ...size }; // drawings and animations stay as they are
  const w = Math.min(width, size.width);
  const h = Math.round((size.height * w) / size.width);
  if (import.meta.env.DEV) return { src, width: w, height: h }; // the dev server shows the original
  return { src: `/resized/w${w}${src}.webp`, width: w, height: h };
}
