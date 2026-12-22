import { BASE, contentUrl } from './api';

export interface Sense {
  pos: string; // part of speech or section heading
  lines: string[];
}
export interface Definition {
  language: string;
  senses: Sense[];
}
export interface Entry {
  book: string;
  title: string;
  path: string;
  definitions: Definition[];
}

const clean = (s: string) => s.replace(/\[\s*(edit|szerkesztés)\s*\]/gi, '').replace(/\s+/g, ' ').trim();

/** Pulls the numbered definitions out of a Wiktionary article, grouped by language and part of speech. */
export function extractDefinitions(html: string, maxLanguages = 3, maxLines = 6): Definition[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, sup.reference, .mw-editsection').forEach((e) => e.remove());
  const result: Definition[] = [];
  const byLang = new Map<string, Definition>();
  let language = '';
  let pos = '';
  const walk = (root: Element) => {
    for (const el of Array.from(root.children)) {
      const tag = el.tagName;
      if (tag === 'H2') {
        language = clean(el.textContent ?? '');
        pos = '';
      } else if (/^H[3-4]$/.test(tag)) {
        pos = clean(el.textContent ?? '');
      } else if (tag === 'OL') {
        const lines = Array.from(el.children)
          .filter((li) => li.tagName === 'LI')
          .map((li) => {
            const c = li.cloneNode(true) as Element;
            c.querySelectorAll('ul, ol, dl, .HQToggle, .nyms').forEach((n) => n.remove());
            return clean(c.textContent ?? '');
          })
          .filter(Boolean)
          .slice(0, maxLines);
        if (lines.length && language) {
          let d = byLang.get(language);
          if (!d) {
            d = { language, senses: [] };
            byLang.set(language, d);
            result.push(d);
          }
          if (d.senses.length < 3) d.senses.push({ pos, lines });
        }
      } else if (el.children.length && tag !== 'TABLE') {
        walk(el); // sections are often wrapped in <section> or <div>
      }
    }
  };
  walk(doc.body);
  return result.slice(0, maxLanguages);
}

/** Looks a word up in one dictionary book. Returns null when there is no entry. */
export async function lookup(book: string, word: string, signal?: AbortSignal): Promise<Entry | null> {
  const w = word.trim();
  if (!w) return null;
  const tries = [...new Set([w, w.toLowerCase()])];
  for (const term of tries) {
    // Wiktionary paths are the words themselves, so try the page directly first.
    const direct = await fetch(contentUrl(book, encodeURIComponent(term)), { signal }).catch(() => null);
    if (direct?.ok && /html/i.test(direct.headers.get('content-type') ?? '')) {
      const definitions = extractDefinitions(await direct.text());
      if (definitions.length) return { book, title: term, path: encodeURIComponent(term), definitions };
    }
    const res = await fetch(`${BASE}/suggest?content=${encodeURIComponent(book)}&term=${encodeURIComponent(term)}&count=5`, { signal });
    if (!res.ok) continue;
    const items = (await res.json()) as { value: string; path?: string; kind?: string }[];
    const hit = items.find((i) => i.path && i.value.toLowerCase() === term.toLowerCase());
    if (!hit?.path) continue;
    const page = await fetch(contentUrl(book, hit.path), { signal });
    if (!page.ok) continue;
    const definitions = extractDefinitions(await page.text());
    return { book, title: hit.value, path: hit.path, definitions };
  }
  return null;
}

/** A single word, as opposed to a phrase or a sentence. */
export const isSingleWord = (s: string) => /^[\p{L}][\p{L}'’-]{1,39}$/u.test(s.trim());
