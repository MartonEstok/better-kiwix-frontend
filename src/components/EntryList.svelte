<script lang="ts">
  import type { Entry } from '../lib/store.svelte';
  import { bookTitle } from '../lib/store.svelte';
  import { link, readHref } from '../lib/router.svelte';
  let { entries, empty }: { entries: Entry[]; empty: string } = $props();
</script>

<div>
  {#each entries as e (e.book + e.path)}
    <a class="row" href={readHref(e.book, e.path)} onclick={link}>
      <b>{e.title}</b><span class="meta r">{bookTitle(e.book)}</span>
    </a>
  {:else}
    <div class="empty">{empty}</div>
  {/each}
</div>
