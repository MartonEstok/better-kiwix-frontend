// The only module that knows how kiwix-serve formats its responses.
// All requests are GET and go through the same-origin /kiwix proxy.

export const BASE = '/kiwix';

export interface Book {
  id: string; // uuid
  name: string; // used as ?content= and in /content/<name>/
  title: string;
  summary: string;
  language: string;
  articleCount: number;
  mediaCount: number;
  size?: number;
  icon?: string;
  tags: string;
}

export interface Suggestion {
  book: string;
  title: string;
  path: string;
  /** title split into plain and matched parts */
  parts: Part[];
}

export interface Part {
  text: string;
  match: boolean;
}

export interface SearchHit {
  title: string;
  book: string;
  bookTitle: string;
  path: string;
  snippet: Part[];
  wordCount?: number;
}

export interface SearchPage {
  total: number;
  start: number;
  pageSize: number;
  hits: SearchHit[];
  /** Set when the result merges several books and knows whether another page exists. */
  more?: boolean;
}

const decodeEntities = (s: string) => {
  const d = new DOMParser().parseFromString(`<!doctype html><body>${s}`, 'text/html');
  return d.body.textContent ?? '';
};

/** Split text that contains <b>…</b> into plain and highlighted parts. Any other markup is dropped. */
export function splitHighlight(html: string): Part[] {
  const parts: Part[] = [];
  const re = /<b>(.*?)<\/b>/gis;
  let last = 0;
  let m: RegExpExecArray | null;
  const plain = (s: string) => decodeEntities(s.replace(/<[^>]+>/g, ''));
  while ((m = re.exec(html))) {
    if (m.index > last) parts.push({ text: plain(html.slice(last, m.index)), match: false });
    parts.push({ text: plain(m[1]), match: true });
    last = m.index + m[0].length;
  }
  if (last < html.length) parts.push({ text: plain(html.slice(last)), match: false });
  return parts.filter((p) => p.text);
}

export function parseCatalog(xml: string): Book[] {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Catalog is not valid XML');
  const text = (e: Element, tag: string) => e.getElementsByTagName(tag)[0]?.textContent?.trim() ?? '';
  return [...doc.getElementsByTagName('entry')].map((e) => {
    const links = [...e.getElementsByTagName('link')];
    const icon = links.find((l) => l.getAttribute('rel')?.endsWith('/image/thumbnail'))?.getAttribute('href') ?? undefined;
    const zim = links.find((l) => l.getAttribute('type') === 'application/x-zim');
    const size = Number(zim?.getAttribute('length'));
    // kiwix-serve addresses a book by the last part of its /content/<id> link, which is the file name
    // (for example wikipedia_en_all_maxi_2026-08), not by the catalog <name> (wikipedia_en_all_maxi).
    const href = links.find((l) => l.getAttribute('type') === 'text/html')?.getAttribute('href') ?? '';
    const key = href.match(/\/content\/([^/?#]+)/)?.[1];
    return {
      id: text(e, 'id').replace(/^urn:uuid:/, ''),
      name: key ? decodeURIComponent(key) : text(e, 'name'),
      title: text(e, 'title'),
      summary: text(e, 'summary'),
      language: text(e, 'language'),
      articleCount: Number(text(e, 'articleCount')) || 0,
      mediaCount: Number(text(e, 'mediaCount')) || 0,
      size: size > 0 ? size : undefined,
      tags: text(e, 'tags'),
      icon: icon ? BASE + icon : undefined,
    };
  });
}

export function parseSuggest(json: string, book: string): Suggestion[] {
  const items = JSON.parse(json) as { value: string; label: string; kind?: string; path?: string }[];
  return items
    .filter((i) => i.path && i.kind !== 'pattern')
    .map((i) => ({ book, title: i.value, path: i.path as string, parts: splitHighlight(i.label.replace(/&lt;/g, '<').replace(/&gt;/g, '>')) }));
}

export function parseSearch(xml: string): SearchPage {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Search response is not valid XML');
  const num = (tag: string) => Number(doc.getElementsByTagName(tag)[0]?.textContent) || 0;
  const hits = [...doc.getElementsByTagName('item')].map((it) => {
    const link = it.getElementsByTagName('link')[0]?.textContent ?? '';
    const m = link.match(/\/content\/([^/]+)\/(.*)$/);
    const dEl = it.getElementsByTagName('description')[0];
    // Kiwix puts <b> markup straight into the XML; serialise children so it survives.
    const desc = !dEl ? '' : dEl.children.length ? [...dEl.childNodes].map((n) => new XMLSerializer().serializeToString(n)).join('') : (dEl.textContent ?? '');
    return {
      title: it.getElementsByTagName('title')[0]?.textContent ?? '',
      book: m?.[1] ?? '',
      bookTitle: it.getElementsByTagName('book')[0]?.getElementsByTagName('title')[0]?.textContent ?? '',
      path: m?.[2] ?? '',
      snippet: splitHighlight(desc),
      wordCount: Number(it.getElementsByTagName('wordCount')[0]?.textContent) || undefined,
    } as SearchHit;
  });
  return { total: num('opensearch:totalResults'), start: num('opensearch:startIndex'), pageSize: num('opensearch:itemsPerPage'), hits };
}

async function get(url: string, signal?: AbortSignal): Promise<string> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    const body = (await res.text().catch(() => '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
    throw new Error(`Kiwix answered ${res.status}${body ? ': ' + body : ''}`);
  }
  return res.text();
}

export async function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
  return parseCatalog(await get(`${BASE}/catalog/v2/entries?count=200`, signal));
}

export async function suggest(books: string[], term: string, signal?: AbortSignal): Promise<Suggestion[]> {
  const lists = await Promise.all(
    books.map(async (b) =>
      parseSuggest(await get(`${BASE}/suggest?content=${encodeURIComponent(b)}&term=${encodeURIComponent(term)}&count=8`, signal), b),
    ),
  );
  return lists.flat().slice(0, 10);
}

export async function search(books: string[], q: string, start = 1, pageSize = 20, signal?: AbortSignal): Promise<SearchPage> {
  const b = books.map((n) => `books.name=${encodeURIComponent(n)}`).join('&');
  const url = `${BASE}/search?${b}&pattern=${encodeURIComponent(q)}&format=xml&start=${start}&pageLength=${pageSize}`;
  return parseSearch(await get(url, signal));
}

/**
 * Kiwix rejects some multi-book searches (e.g. books in different languages), so each book is
 * searched on its own and the hits are interleaved.
 */
export async function searchMany(books: string[], q: string, page = 1, pageSize = 20, signal?: AbortSignal): Promise<SearchPage> {
  if (books.length <= 1) return search(books, q, (page - 1) * pageSize + 1, pageSize, signal);
  const per = Math.ceil(pageSize / books.length);
  const start = (page - 1) * per + 1;
  const res = await Promise.allSettled(books.map((b) => search([b], q, start, per, signal)));
  const ok = res.filter((r): r is PromiseFulfilledResult<SearchPage> => r.status === 'fulfilled').map((r) => r.value);
  if (!ok.length) throw (res[0] as PromiseRejectedResult).reason;
  const hits: SearchHit[] = [];
  for (let i = 0; i < per; i++) for (const r of ok) if (r.hits[i]) hits.push(r.hits[i]);
  const more = ok.some((r) => r.total > page * per || r.hits.length === per && r.total < r.hits.length);
  return { total: hits.length, start, pageSize, hits, more };
}

/** Follows /random and reports the article it ended on. */
export async function randomArticle(book: string): Promise<{ book: string; path: string }> {
  const ctl = new AbortController();
  const res = await fetch(`${BASE}/random?content=${encodeURIComponent(book)}`, { signal: ctl.signal });
  ctl.abort();
  const loc = parseContentUrl(res.url);
  if (!loc) throw new Error('Random article not available');
  return loc;
}

export function contentUrl(book: string, path: string): string {
  return `${BASE}/content/${book}/${path}`;
}

/** Turns a /kiwix/content/<book>/<path> URL into its parts, or null for anything else. */
export function parseContentUrl(href: string, origin = location.origin): { book: string; path: string } | null {
  let u: URL;
  try {
    u = new URL(href, origin);
  } catch {
    return null;
  }
  if (u.origin !== origin) return null;
  const m = u.pathname.match(/^\/kiwix\/content\/([^/]+)\/(.+)$/);
  return m ? { book: m[1], path: m[2] + u.hash } : null;
}

/** Wiktionary-style books are used for tap-to-define. */
export const isDictionary = (b: Pick<Book, 'name' | 'title' | 'tags'>) => /wiktionary|dictionary/i.test(`${b.name} ${b.title} ${b.tags}`);
