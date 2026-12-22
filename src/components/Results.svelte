<script lang="ts">
  import { search, suggest, type SearchPage, type Suggestion } from '../lib/api';
  import { scopeBooks, library, bookTitle } from '../lib/store.svelte';
  import { link, readHref, searchHref } from '../lib/router.svelte';
  import Parts from './Parts.svelte';

  let { q, page }: { q: string; page: number } = $props();
  const SIZE = 20;
  let data = $state<SearchPage | null>(null);
  let err = $state<string | null>(null);
  let loading = $state(true);
  let retry = $state(0);
  let titles = $state<Suggestion[]>([]);

  $effect(() => {
    const query = q, p = page, _r = retry, books = scopeBooks(), ready = !library.loading;
    if (!ready) return;
    const ctl = new AbortController();
    loading = true;
    err = null;
    search(books, query, (p - 1) * SIZE + 1, SIZE, ctl.signal)
      .then(async (d) => {
        data = d;
        loading = false;
        // Full-text search matches whole words, so offer title matches when nothing was found.
        titles = d.total === 0 ? await suggest(books, query, ctl.signal).catch(() => []) : [];
      })
      .catch((e) => { if (e.name !== 'AbortError') { err = e.message; loading = false; } });
    return () => ctl.abort();
  });
  const last = $derived(data ? Math.ceil(data.total / SIZE) : 1);
</script>

<h1 class="hero" style="font-size:28px">Results for “{q}”</h1>
{#if loading}
  <p class="sub">Searching…</p>
  {#each [1, 2, 3, 4] as i}<div class="skeleton"></div>{/each}
{:else if err}
  <div class="state err" role="alert"><strong>The search failed.</strong><p class="meta">{err}</p><button class="btn" onclick={() => retry++}>Try again</button></div>
{:else if data}
  <p class="sub">{data.total.toLocaleString('en')} {data.total === 1 ? 'match' : 'matches'}</p>
  <div class="results">
    {#each data.hits as h}
      <a class="res" href={readHref(h.book, h.path)} onclick={link}>
        <h3>{h.title}</h3>
        <p><Parts parts={h.snippet} /></p>
        <p style="font-size:12px;margin-top:4px">{h.bookTitle || bookTitle(h.book)}</p>
      </a>
    {:else}
      {#if titles.length}
        <div class="empty">No full-text matches, but these titles start the same way:</div>
        {#each titles as s}
          <a class="res" href={readHref(s.book, s.path)} onclick={link}><h3><Parts parts={s.parts} /></h3><p style="font-size:12px">{bookTitle(s.book)}</p></a>
        {/each}
      {:else}<div class="empty">No matches. Check the spelling, or try fewer words{#if library.books.length > 1}, or search all books in Settings{/if}.</div>{/if}
    {/each}
  </div>
  {#if last > 1}
    <div class="pager">
      <a class="btn" href={searchHref(q, page - 1)} onclick={link} aria-disabled={page <= 1} style:visibility={page <= 1 ? 'hidden' : 'visible'}>← Previous</a>
      <span class="meta">Page {page} of {last.toLocaleString('en')}</span>
      <a class="btn" href={searchHref(q, page + 1)} onclick={link} style:visibility={page >= last ? 'hidden' : 'visible'}>Next →</a>
    </div>
  {/if}
{/if}
