<script lang="ts">
  import { isDictionary } from '../lib/api';
  import { lookup, type Entry } from '../lib/define';
  import { library } from '../lib/store.svelte';
  import { link, readHref } from '../lib/router.svelte';

  let { word, book = '' }: { word: string; book?: string } = $props();
  // A book chip narrows the dictionaries too; a non-dictionary book shows none.
  const dicts = $derived(library.books.filter((b) => isDictionary(b) && (!book || b.name === book)));
  // Only the languages this reader cares about; the rest stays behind "Full entry".
  const KEEP = /^(english|hungarian|angol|magyar)$/i;
  let entries = $state<Entry[]>([]);
  let loading = $state(true);

  $effect(() => {
    const w = word, books = dicts.map((b) => b.name);
    const ctl = new AbortController();
    entries = [];
    loading = books.length > 0;
    Promise.all(books.map((b) => lookup(b, w, ctl.signal).catch(() => null))).then((r) => {
      if (ctl.signal.aborted) return;
      entries = r.filter((e): e is Entry => !!e).map((e) => {
        const kept = e.definitions.filter((d) => KEEP.test(d.language));
        return { ...e, definitions: kept.length ? kept : e.definitions.slice(0, 1) };
      }).filter((e) => e.definitions.length > 0);
      loading = false;
    });
    return () => ctl.abort();
  });
  const title = (name: string) => library.books.find((b) => b.name === name)?.title ?? name;
</script>

{#if dicts.length}
  <div class="define">
    {#if loading}
      <div class="skeleton"></div>
    {:else if !entries.length}
      <p class="meta">No dictionary entry for “{word}”.</p>
    {/if}
    {#each entries as e}
      <section class="dict">
        <div class="src"><span>{title(e.book)}</span><a href={readHref(e.book, e.path)} onclick={link}>Full entry</a></div>
        {#each e.definitions as d}
          <h4>{d.language}</h4>
          {#each d.senses as s}
            {#if s.pos}<div class="pos">{s.pos}</div>{/if}
            <ol>{#each s.lines as l}<li>{l}</li>{/each}</ol>
          {/each}
        {/each}
      </section>
    {/each}
  </div>
{/if}
