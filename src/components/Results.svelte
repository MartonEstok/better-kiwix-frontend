<script lang="ts">
  import { search, suggest, type SearchPage, type Suggestion } from '../lib/api';
  import { scopeBooks, library, bookTitle } from '../lib/store.svelte';
  import { link, readHref, searchHref } from '../lib/router.svelte';
  import Parts from './Parts.svelte';
  import Define from './Define.svelte';
  import { isSingleWord } from '../lib/define';

  let { q, page, book = '' }: { q: string; page: number; book?: string } = $props();
  const SIZE = 20;
  let data = $state<SearchPage | null>(null);
  let err = $state<string | null>(null);
  let loading = $state(true);
  let retry = $state(0);
  let titles = $state<Suggestion[]>([]);

  $effect(() => {
    const query = q, p = page, _r = retry, books = book ? [book] : scopeBooks(), ready = !library.loading;
    if (!ready) return;
    const ctl = new AbortController();
    loading = true;
    err = null;
    search(books, query, (p - 1) * SIZE + 1, SIZE, ctl.signal)
      .then(async (d) => {
        data = d;
        loading = false;
        // Full-text ranking can bury the article itself, so title matches are listed first.
        titles = p === 1 ? await suggest(books, query, ctl.signal).catch(() => []) : [];
      })
      .catch((e) => { if (e.name !== 'AbortError') { err = e.message; loading = false; } });
    return () => ctl.abort();
  });
  // Some Kiwix versions report a wrong total; fall back to what we can see.
  const total = $derived(data ? Math.max(data.total, (page - 1) * SIZE + data.hits.length) : 0);
  const hasNext = $derived(data ? data.total > page * SIZE || (data.total < data.hits.length + (page - 1) * SIZE && data.hits.length === SIZE) : false);
  const hits = $derived(data ? data.hits.filter((h) => !titles.some((s) => s.book === h.book && s.path === h.path)) : []);
</script>

<h1 class="hero" style="font-size:28px">Results for “{q}”</h1>
{#if library.books.length > 1}
  <div class="chips" role="group" aria-label="Search in">
    <a href={searchHref(q)} onclick={link} class:on={!book}>All books</a>
    {#each library.books as b}<a href={searchHref(q, 1, b.name)} onclick={link} class:on={book === b.name}>{b.title}</a>{/each}
  </div>
{/if}
{#if page === 1 && isSingleWord(q)}<Define word={q} compact />{/if}
{#if loading}
  <p class="sub">Searching…</p>
  {#each [1, 2, 3, 4] as i}<div class="skeleton"></div>{/each}
{:else if err}
  <div class="state err" role="alert"><strong>The search failed.</strong><p class="meta">{err}</p><button class="btn" onclick={() => retry++}>Try again</button></div>
{:else if data}
  <p class="sub">{hasNext && data.total < data.hits.length ? 'More than ' : ''}{total.toLocaleString('en')} full-text {total === 1 ? 'match' : 'matches'}</p>
  {#if titles.length && page === 1}
    <h2 class="sec" style="margin-top:8px">Articles</h2>
    <div class="results">
      {#each titles as s}
        <a class="res" href={readHref(s.book, s.path)} onclick={link}><h3><Parts parts={s.parts} /></h3><p style="font-size:12px">{bookTitle(s.book)}</p></a>
      {/each}
    </div>
    <h2 class="sec">In the text</h2>
  {/if}
  <div class="results">
    {#each hits as h}
      <a class="res" href={readHref(h.book, h.path)} onclick={link}>
        <h3>{h.title}</h3>
        <p><Parts parts={h.snippet} /></p>
        <p style="font-size:12px;margin-top:4px">{h.bookTitle || bookTitle(h.book)}</p>
      </a>
    {:else}
      {#if titles.length && page === 1}
        <div class="empty">Nothing else in the article text.</div>
      {:else}<div class="empty">No matches. Check the spelling, or try fewer words{#if library.books.length > 1}, or search all books in Settings{/if}.</div>{/if}
    {/each}
  </div>
  {#if page > 1 || hasNext}
    <div class="pager">
      <a class="btn" href={searchHref(q, page - 1, book)} onclick={link} aria-disabled={page <= 1} style:visibility={page <= 1 ? 'hidden' : 'visible'}>← Previous</a>
      <span class="meta">Page {page}</span>
      <a class="btn" href={searchHref(q, page + 1, book)} onclick={link} style:visibility={hasNext ? 'visible' : 'hidden'}>Next →</a>
    </div>
  {/if}
{/if}
