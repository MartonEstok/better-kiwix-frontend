<script lang="ts">
  import { searchMany, suggest, type SearchPage, type Suggestion } from '../lib/api';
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
    searchMany(books, query, p, SIZE, ctl.signal)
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
  const hasNext = $derived(data ? data.more ?? (data.total > page * SIZE || (data.total < data.hits.length + (page - 1) * SIZE && data.hits.length === SIZE)) : false);
  const hits = $derived(data ? data.hits.filter((h) => !titles.some((s) => s.book === h.book && s.path === h.path)) : []);
</script>

<div class="results">
  <h1>{q}</h1>
  {#if library.books.length > 1}
    <nav class="chips" aria-label="Search in">
      <a href={searchHref(q)} onclick={link} aria-current={!book}>All books</a>
      {#each library.books as b}<a href={searchHref(q, 1, b.name)} onclick={link} aria-current={book === b.name}>{b.title}</a>{/each}
    </nav>
  {/if}
  {#if page === 1 && isSingleWord(q)}<div class="defbox"><Define word={q} {book} /></div>{/if}
  {#if loading}
    {#each [1, 2, 3, 4] as i}<div class="skeleton"></div>{/each}
  {:else if err}
    <div class="state" role="alert"><strong>The search failed.</strong><p class="meta">{err}</p><button class="btn" onclick={() => retry++}>Try again</button></div>
  {:else if data}
    {#if page === 1}
      {#each titles as s}
        <a class="hit" href={readHref(s.book, s.path)} onclick={link}><h3><Parts parts={s.parts} /></h3><i>{bookTitle(s.book)}</i></a>
      {/each}
    {/if}
    {#each hits as h}
      <a class="hit" href={readHref(h.book, h.path)} onclick={link}>
        <h3>{h.title}</h3>
        <p><Parts parts={h.snippet} /></p>
        <i>{h.bookTitle || bookTitle(h.book)}</i>
      </a>
    {:else}
      {#if !titles.length || page > 1}<div class="empty">No matches. Check the spelling, or try fewer words.</div>{/if}
    {/each}
    {#if page > 1 || hasNext}
      <div class="pager">
        {#if page > 1}<a href={searchHref(q, page - 1, book)} onclick={link}>Previous</a>{:else}<span></span>{/if}
        <span class="meta">Page {page}</span>
        {#if hasNext}<a href={searchHref(q, page + 1, book)} onclick={link}>Next</a>{:else}<span></span>{/if}
      </div>
    {/if}
  {/if}
</div>
