<script lang="ts">
  import { isDictionary } from '../lib/api';
  import { lookup, type Entry } from '../lib/define';
  import { library } from '../lib/store.svelte';
  import { link, readHref } from '../lib/router.svelte';

  let { word, compact = false }: { word: string; compact?: boolean } = $props();
  const dicts = $derived(library.books.filter(isDictionary));
  let entries = $state<Entry[]>([]);
  let loading = $state(true);

  $effect(() => {
    const w = word, books = dicts.map((b) => b.name);
    const ctl = new AbortController();
    entries = [];
    loading = books.length > 0;
    Promise.all(books.map((b) => lookup(b, w, ctl.signal).catch(() => null))).then((r) => {
      if (ctl.signal.aborted) return;
      entries = r.filter((e): e is Entry => !!e && e.definitions.length > 0);
      loading = false;
    });
    return () => ctl.abort();
  });
  const title = (name: string) => library.books.find((b) => b.name === name)?.title ?? name;
</script>

{#if dicts.length}
  <div class="define" class:compact>
    {#if loading}
      <div class="skeleton" style="height:56px"></div>
    {:else if !entries.length}
      <p class="meta">No dictionary entry for “{word}”.</p>
    {/if}
    {#each entries as e}
      <section class="defcard">
        <header><span class="chip">{title(e.book)}</span> <a href={readHref(e.book, e.path)} onclick={link}>Open full entry →</a></header>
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
