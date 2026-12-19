// Small helpers shared by the pages.
const ME = /^Jacob (R\.|Robert) Peacock$/;

export const isMe = (name: string) => ME.test(name.trim());

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const byDateDesc = <T extends { data: { date: Date } }>(a: T, b: T) =>
  b.data.date.getTime() - a.data.date.getTime();

/** Group already-sorted entries by year, newest first. */
export function byYear<T extends { data: { date: Date } }>(items: T[]) {
  const groups = new Map<number, T[]>();
  for (const item of items) {
    const y = item.data.date.getUTCFullYear();
    groups.set(y, [...(groups.get(y) ?? []), item]);
  }
  return [...groups.entries()];
}

export const doiUrl = (doi: string) => (doi.startsWith('http') ? doi : `https://doi.org/${doi}`);

/** YouTube watch/short links → privacy-friendly embed URL. */
export function embedUrl(url: string) {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : undefined;
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
