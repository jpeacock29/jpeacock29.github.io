// Structured data (schema.org JSON-LD): tells search engines and AI tools who Jacob is and what each page is.
import type { CollectionEntry } from 'astro:content';
import { doiUrl, isMe, knownDate } from './format';

type Site = CollectionEntry<'site'>['data'];
const SITE = 'https://www.jacobpeacock.com';
const abs = (u: string) => new URL(u, SITE).href;

export const personId = `${SITE}/#person`;

export function person(site: Site) {
  return {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    alternateName: 'Jacob Robert Peacock',
    url: `${SITE}/`,
    ...(site.photo ? { image: abs(site.photo) } : {}),
    description: site.intro,
    email: `mailto:${site.email}`,
    sameAs: [...site.links.map((l) => l.url), site.substack].filter((u) => u.startsWith('http')),
  };
}

export const website = (site: Site) => ({
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  name: site.name,
  url: `${SITE}/`,
  author: { '@id': personId },
});

const author = (name: string) => (isMe(name) ? { '@id': personId } : { '@type': 'Person', name });

export function article(paper: CollectionEntry<'papers'>, description?: string) {
  const p = paper.data;
  return {
    '@type': p.type === 'Journal article' ? 'ScholarlyArticle' : 'Report',
    headline: p.title,
    name: p.title,
    author: p.authors.map(author),
    datePublished: knownDate(p.date),
    url: `${SITE}/papers/${paper.id}/`,
    ...(description ? { abstract: description } : {}),
    ...(p.venue ? (p.type === 'Journal article'
      ? { isPartOf: { '@type': 'Periodical', name: p.venue } }
      : { publisher: { '@type': 'Organization', name: p.venue } }) : {}),
    ...(p.doi ? { identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: p.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '') }, sameAs: doiUrl(p.doi) } : {}),
    ...(p.image ? { image: abs(p.image) } : {}),
    ...(p.pdf ? { encoding: { '@type': 'MediaObject', contentUrl: abs(p.pdf), encodingFormat: 'application/pdf' } } : {}),
  };
}

export function post(entry: CollectionEntry<'writing'>, site: Site) {
  const w = entry.data;
  return {
    '@type': 'BlogPosting',
    headline: w.title,
    ...(w.subtitle ? { description: w.subtitle } : {}),
    author: { '@id': personId },
    datePublished: knownDate(w.date),
    url: w.url ?? `${SITE}/writing/${entry.id}/`,
    mainEntityOfPage: w.url ?? `${SITE}/writing/${entry.id}/`,
    isPartOf: { '@type': 'Blog', name: w.publication, url: site.substack },
    ...(w.image ? { image: abs(w.image) } : {}),
  };
}

/** One JSON-LD block for a page: a graph of the given items. */
export const graph = (...items: object[]) => ({ '@context': 'https://schema.org', '@graph': items });
