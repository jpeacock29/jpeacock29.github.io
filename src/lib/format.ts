// Small helpers shared by the pages.
const ME = /^Jacob (R\.|Robert) Peacock$/;

export const isMe = (name: string) => ME.test(name.trim());

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const byDateDesc = <T extends { data: { date: Date } }>(a: T, b: T) =>
  b.data.date.getTime() - a.data.date.getTime();

export const doiUrl = (doi: string) => (doi.startsWith('http') ? doi : `https://doi.org/${doi}`);

/** The video ID in a YouTube watch or short link. */
export const youtubeId = (url?: string) => url?.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/)?.[1];

/** YouTube link → privacy-friendly embed URL. */
export function embedUrl(url: string) {
  const id = youtubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Title Case (Chicago style), the same rules used for paper and talk titles.
// Applied to post titles when the site is built, so Substack's sentence-case titles match the rest of the site
// (the daily sync would undo any edit to the post files themselves).
const SMALL = new Set('a an the and but or nor for so yet as at by in of on to up via vs vs. from into onto with over per than between versus'.split(' '));
const KEEP = new Set(['tRNA', 'US', 'U.S.', 'NYC', 'PTC', 'AGO2', 'EAGxVirtual', 'MAHA', 'AI', 'AVA', 'CARE', 'DNA']);
const cap = (w: string) => (w && /\p{L}/u.test(w[0]) && !KEEP.has(w) ? w[0].toUpperCase() + w.slice(1) : w);
function tcWord(w: string, force: boolean): string {
  const core = w.replace(/^\W+|\W+$/g, '');
  if (KEEP.has(core) || /[^\x00-\x7F]/.test(core)) return w;
  const lead = w.match(/^['"“‘(\[]*/)![0];
  const rest = w.slice(lead.length);
  if (rest.includes('-')) {
    return lead + rest.split('-').map((p, i) =>
      KEEP.has(p) ? p : i === 0 || !SMALL.has(p.toLowerCase()) ? cap(p.toLowerCase()) : p.toLowerCase()).join('-');
  }
  const lw = rest.toLowerCase();
  if (!force && SMALL.has(lw.replace(/\W+$/, ''))) return lead + lw;
  return lead + cap(/[A-Z]/.test(rest.slice(1)) ? rest : lw);
}
export const titleCase = (t: string) => {
  const words = t.split(' ');
  return words.map((w, i) => tcWord(w, i === 0 || i === words.length - 1 || /[:?—–]$/.test(words[i - 1] ?? ''))).join(' ');
};

/** Plain text from Markdown or HTML, cut at a word boundary: for search snippets and share cards. */
export function summarize(text: string | undefined, max = 160) {
  if (!text) return undefined;
  const plain = text
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/&[#\w]+;/g, (e) => ({ '&amp;': '&', '&#8217;': '’', '&#8220;': '“', '&#8221;': '”', '&#8212;': '—', '&nbsp;': ' ' })[e] ?? ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return undefined;
  if (plain.length <= max) return plain;
  return plain.slice(0, plain.lastIndexOf(' ', max - 1)).replace(/[,;:.\s]+$/, '') + '…';
}

/** "A, B and C" */
export const listNames = (names: string[]) =>
  names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/** A date as precisely as it is known: dates stored as the 1st of a month usually stand for a month or year only,
 * so for those only the year is given (Google Scholar and schema.org both accept a bare year). */
export const knownDate = (d: Date, sep = '-') =>
  d.getUTCDate() === 1 ? String(d.getUTCFullYear()) : d.toISOString().slice(0, 10).replaceAll('-', sep);
