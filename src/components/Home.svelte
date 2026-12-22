<script lang="ts">
  import { library, settings, saveSettings, recents, bookmarks, loadLibrary, toast } from '../lib/store.svelte';
  import { go, readHref } from '../lib/router.svelte';
  import { randomArticle, type Book } from '../lib/api';
  import EntryList from './EntryList.svelte';

  const colors = ['#7a2e2e', '#2f4a3a', '#8a6a2f', '#3d3a5c', '#5b3a29', '#2f4f5a'];
  const color = (n: string) => colors[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length];
  const size = (b: Book) => (b.size ? ` · ${(b.size / 1024 ** 3).toFixed(b.size > 10 * 1024 ** 3 ? 0 : 1)} GB` : '');
  const nf = new Intl.NumberFormat('en');

  function pick(b: Book) {
    settings.scope = settings.scope === b.name ? 'all' : b.name;
    saveSettings();
    toast(settings.scope === 'all' ? 'Searching all books' : `Searching ${b.title}`);
  }
  async function random() {
    try {
      const names = settings.scope === 'all' ? library.books.map((b) => b.name) : [settings.scope];
      const r = await randomArticle(names[Math.floor(Math.random() * names.length)]);
      go(readHref(r.book, r.path));
    } catch {
      toast('Random article is not available right now');
    }
  }
</script>

<h1 class="hero">What do you want to know?</h1>
<p class="sub">Your offline library. Search above, or pick a book.</p>
<div class="row">
  <button class="btn primary" onclick={random} disabled={!library.books.length}>🎲 Random article</button>
</div>

<h2 class="sec">Library</h2>
{#if library.loading}
  <div class="grid"><div class="skeleton"></div><div class="skeleton"></div></div>
{:else if library.error}
  <div class="state err" role="alert">
    <strong>Can’t reach the Kiwix server.</strong>
    <p class="meta">{library.error}</p>
    <button class="btn" onclick={loadLibrary}>Try again</button>
  </div>
{:else if !library.books.length}
  <div class="state">No books yet. Add a .zim file to Kiwix and reload.</div>
{:else}
  <div class="grid">
    {#each library.books as b}
      <button class="card book" onclick={() => pick(b)} aria-pressed={settings.scope === b.name}>
        <div class="bookicon" style:background={color(b.name)}>
          {#if b.icon}<img src={b.icon} alt="" />{:else}{b.title[0]}{/if}
        </div>
        <div>
          <b>{b.title}</b>
          {#if settings.scope === b.name}<span class="chip">Searching</span>{/if}
          <div class="meta">{b.summary}</div>
          <div class="meta">{nf.format(b.articleCount)} articles{size(b)} · {b.language}</div>
        </div>
      </button>
    {/each}
  </div>
{/if}

<div class="grid" style="margin-top:8px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start">
  <div>
    <h2 class="sec">Continue reading</h2>
    <EntryList entries={recents.list.slice(0, 8)} empty="Nothing yet. Articles you open show up here." />
  </div>
  <div>
    <h2 class="sec">Saved</h2>
    <EntryList entries={bookmarks.list.slice(0, 8)} empty="Tap Save on an article to keep it here." />
  </div>
</div>
