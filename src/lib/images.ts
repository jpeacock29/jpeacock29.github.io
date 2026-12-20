// Width and height of an image, so the browser can reserve its space before it loads.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from 'image-size';
import { youtubeId } from './format';

const cache = new Map<string, { width?: number; height?: number }>();

export function imgSize(src?: string, video?: string): { width?: number; height?: number } {
  if (!src) return video && youtubeId(video) ? { width: 480, height: 360 } : {};
  if (cache.has(src)) return cache.get(src)!;
  let size: { width?: number; height?: number } = {};
  if (src.startsWith('/')) {
    try {
      const { width, height } = imageSize(readFileSync(join(process.cwd(), 'public', decodeURI(src))));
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
