<script lang="ts">
  import { library, settings, saveSettings, recents, bookmarks, loadLibrary, toast } from '../lib/store.svelte';
  import type { Book } from '../lib/api';
  import EntryList from './EntryList.svelte';

  const nf = new Intl.NumberFormat('en');
  const size = (b: Book) => (b.size ? ` · ${(b.size / 1024 ** 3).toFixed(b.size > 10 * 1024 ** 3 ? 0 : 1)} GB` : '');
  function pick(b: Book) {
    settings.scope = settings.scope === b.name ? 'all' : b.name;
    saveSettings();
    toast(settings.scope === 'all' ? 'Searching all books' : `Searching ${b.title}`);
  }
</script>

<div class="page">
  <h1>Library</h1>
  <p class="lede">Search all books at once, or pick one to search only that.</p>
  <div class="books narrow" style="margin-top:8px">
    {#if library.loading}
      <div class="skeleton"></div><div class="skeleton"></div>
    {:else if library.error}
      <div class="state" role="alert">
        <strong>Can’t reach the Kiwix server.</strong>
        <p class="meta">{library.error}</p>
        <button class="btn" onclick={loadLibrary}>Try again</button>
      </div>
    {:else if !library.books.length}
      <div class="empty">No books yet. Add a .zim file to Kiwix and reload.</div>
    {:else}
      {#each library.books as b}
        <button class="row" onclick={() => pick(b)} aria-pressed={settings.scope === b.name}>
          <span><b>{b.title}</b><br /><small>{b.summary}</small></span>
          <span class="meta r">{nf.format(b.articleCount)} articles{size(b)}</span>
        </button>
      {/each}
    {/if}
  </div>
  <div class="lists">
    <div>
      <h2 class="sec">Continue reading</h2>
      <EntryList entries={recents.list.slice(0, 8)} empty="Articles you open show up here." />
    </div>
    <div>
      <h2 class="sec">Saved</h2>
      <EntryList entries={bookmarks.list.slice(0, 8)} empty="Use the bookmark on an article to keep it here." />
    </div>
  </div>
</div>
