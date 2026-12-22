<script lang="ts">
  import type { Entry } from '../lib/store.svelte';
  import { bookTitle } from '../lib/store.svelte';
  import { link, readHref } from '../lib/router.svelte';
  let { entries, empty }: { entries: Entry[]; empty: string } = $props();
</script>

<div class="list">
  {#each entries as e (e.book + e.path)}
    <a class="item" href={readHref(e.book, e.path)} onclick={link}>
      <span><b>{e.title}</b><br /><small>{bookTitle(e.book)}</small></span>
    </a>
  {:else}
    <div class="empty">{empty}</div>
  {/each}
</div>
