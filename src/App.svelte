<script lang="ts">
  import { onMount } from 'svelte';
  import Header from './components/Header.svelte';
  import Home from './components/Home.svelte';
  import Results from './components/Results.svelte';
  import Reader from './components/Reader.svelte';
  import Saved from './components/Saved.svelte';
  import { router, initRouter, link, go, readHref } from './lib/router.svelte';
  import { applyTheme, loadLibrary, settings, toastState, library, toast } from './lib/store.svelte';
  import { randomArticle } from './lib/api';

  let tocOpen = $state(false);
  initRouter();
  onMount(() => {
    applyTheme();
    loadLibrary();
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  });
  $effect(() => { void settings.theme; void settings.size; applyTheme(); });
  $effect(() => { void router.key; tocOpen = false; });

  async function random() {
    const names = settings.scope === 'all' ? library.books.map((b) => b.name) : [settings.scope];
    if (!names.length) return toast('No books available');
    try {
      const r = await randomArticle(names[Math.floor(Math.random() * names.length)]);
      go(readHref(r.book, r.path));
    } catch {
      toast('Random article is not available right now');
    }
  }
  const r = $derived(router.route);
</script>

<div class="app">
  <Header onToc={() => (tocOpen = !tocOpen)} />
  <main>
    {#key router.key}
      {#if r.name === 'home'}<Home />
      {:else if r.name === 'saved'}<Saved />
      {:else if r.name === 'search'}<Results q={r.q} page={r.page} book={r.book} />
      {:else if r.name === 'read'}<Reader book={r.book} path={r.path} bind:tocOpen />
      {/if}
    {/key}
  </main>
  <nav class="nav" aria-label="Main">
    <a href="/" onclick={link} class:on={r.name === 'home'}><span>🏠</span>Home</a>
    <a href="/" onclick={(e) => { e.preventDefault(); random(); }}><span>🎲</span>Random</a>
    <a href="/saved" onclick={link} class:on={r.name === 'saved'}><span>🔖</span>Saved</a>
  </nav>
</div>
{#if toastState.msg}<div class="toast" role="status">{toastState.msg}</div>{/if}
