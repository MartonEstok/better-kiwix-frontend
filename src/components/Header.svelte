<script lang="ts">
  import SearchBox from './SearchBox.svelte';
  import Settings from './Settings.svelte';
  import Icon from './Icon.svelte';
  import { link, go, readHref } from '../lib/router.svelte';
  import { randomArticle } from '../lib/api';
  import { library, settings, toast } from '../lib/store.svelte';
  let settingsOpen = $state(false);

  async function random() {
    const names = settings.scope === 'all' ? library.books.filter((b) => !/wiktionary|dictionary/i.test(b.name + b.title)).map((b) => b.name) : [settings.scope];
    const pool = names.length ? names : library.books.map((b) => b.name);
    if (!pool.length) return toast('No books available');
    try {
      const r = await randomArticle(pool[Math.floor(Math.random() * pool.length)]);
      go(readHref(r.book, r.path));
    } catch {
      toast('Random article is not available right now');
    }
  }
</script>

<header class="top">
  <div class="bar">
    <a class="mark" href="/" onclick={link}>Kiwix<span>.</span></a>
    <SearchBox />
    <div class="tools">
      <button class="ib" title="Random article" aria-label="Random article" onclick={random}><Icon name="dice" /></button>
      <a class="ib" href="/saved" onclick={link} title="Saved and history" aria-label="Saved and history"><Icon name="mark" /></a>
      <button class="ib set-btn" title="Reading settings" aria-label="Reading settings" onclick={() => (settingsOpen = !settingsOpen)}><Icon name="type" /></button>
    </div>
  </div>
</header>
{#if settingsOpen}<Settings onclose={() => (settingsOpen = false)} />{/if}
