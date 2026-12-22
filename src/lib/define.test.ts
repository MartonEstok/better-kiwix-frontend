import { describe, expect, it } from 'vitest';
import { extractDefinitions, isSingleWord } from './define';

const html = `<html><body><section><h2>English</h2><h3>Noun</h3>
<p><b>garden</b></p>
<ol><li>A piece of land used for growing plants.<ul><li>quote, ignore me</li></ul></li><li>A <a>yard</a>. <span class="nyms">Synonyms: yard</span></li></ol>
<h3>Verb</h3><ol><li>To tend a garden.</li></ol></section>
<section><h2>Hungarian</h2><h3>Noun</h3><ol><li>kert (garden)</li></ol></section>
<h2>References</h2><p>none</p></body></html>`;

describe('extractDefinitions', () => {
  it('groups numbered senses by language and part of speech', () => {
    const d = extractDefinitions(html);
    expect(d.map((x) => x.language)).toEqual(['English', 'Hungarian']);
    expect(d[0].senses[0]).toEqual({ pos: 'Noun', lines: ['A piece of land used for growing plants.', 'A yard.'] });
    expect(d[0].senses[1].pos).toBe('Verb');
  });
  it('returns nothing for a page without definitions', () => {
    expect(extractDefinitions('<body><h2>English</h2><p>No list</p></body>')).toEqual([]);
  });
});

describe('isSingleWord', () => {
  it('accepts words with accents and hyphens, rejects phrases', () => {
    expect(isSingleWord('kert')).toBe(true);
    expect(isSingleWord('árvíztűrő')).toBe(true);
    expect(isSingleWord('well-known')).toBe(true);
    expect(isSingleWord('two words')).toBe(false);
    expect(isSingleWord('a')).toBe(false);
  });
});
