import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseCatalog, parseSearch, parseSuggest, splitHighlight, parseContentUrl } from './api';

const fx = (n: string) => readFileSync(`${process.cwd()}/src/lib/fixtures/${n}`, 'utf8');

describe('catalog', () => {
  it('lists books with counts and icon', () => {
    const [b] = parseCatalog(fx('catalog.xml'));
    expect(b.name).toBe('test_wiki');
    expect(b.title).toBe('Test Wikipedia');
    expect(b.articleCount).toBe(8);
    expect(b.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(b.icon).toBe('/kiwix/catalog/v2/illustration/' + b.id + '/?size=48');
  });
  it('addresses a book by its /content/ id, not the catalog name', () => {
    const xml = fx('catalog.xml').replace('<name>test_wiki</name>', '<name>test_wiki_maxi</name>').replace('href="/content/test_wiki"', 'href="/content/test_wiki_maxi_2026-08"');
    expect(parseCatalog(xml)[0].name).toBe('test_wiki_maxi_2026-08');
  });
  it('rejects non-XML', () => {
    expect(() => parseCatalog('<html')).toThrow();
  });
});

describe('suggest', () => {
  it('keeps article hits, drops the "containing" pattern row, marks matches', () => {
    const s = parseSuggest(fx('suggest.json'), 'test_wiki');
    expect(s.map((x) => x.path)).toEqual(['alan-turing', 'turing-machine']);
    expect(s[0].parts).toEqual([
      { text: 'Alan ', match: false },
      { text: 'Turing', match: true },
    ]);
  });
});

describe('search', () => {
  it('parses totals, hits and highlighted snippets', () => {
    const p = parseSearch(fx('search.xml'));
    expect(p.total).toBe(2);
    expect(p.hits[0]).toMatchObject({ title: 'Enigma machine', book: 'test_wiki', path: 'enigma-machine', bookTitle: 'Test Wikipedia' });
    expect(p.hits[0].snippet[0]).toEqual({ text: 'Enigma', match: true });
  });
  it('handles no results', () => {
    expect(parseSearch(fx('search-empty.xml'))).toMatchObject({ total: 0, hits: [] });
  });
});

describe('helpers', () => {
  it('drops unknown markup from snippets', () => {
    expect(splitHighlight('a <script>x</script><b>b</b> &amp; c').map((p) => p.text).join('')).toBe('a xb & c');
  });
  it('reads content URLs and refuses others', () => {
    expect(parseContentUrl('/kiwix/content/wiki/A/Foo#Bar', 'http://h')).toEqual({ book: 'wiki', path: 'A/Foo#Bar' });
    expect(parseContentUrl('https://example.com/x', 'http://h')).toBeNull();
    expect(parseContentUrl('/other', 'http://h')).toBeNull();
  });
});
