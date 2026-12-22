<script lang="ts">
  import { onMount } from 'svelte';
  import Header from './components/Header.svelte';
  import Home from './components/Home.svelte';
  import Results from './components/Results.svelte';
  import Reader from './components/Reader.svelte';
  import Saved from './components/Saved.svelte';
  import { router, initRouter } from './lib/router.svelte';
  import { applyTheme, loadLibrary, settings, toastState } from './lib/store.svelte';

  initRouter();
  onMount(() => {
    applyTheme();
    loadLibrary();
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  });
  $effect(() => { void settings.theme; void settings.size; applyTheme(); });

  const r = $derived(router.route);
</script>

<div class="app">
  <Header />
  <main>
    {#key router.key}
      {#if r.name === 'home'}<Home />
      {:else if r.name === 'saved'}<Saved />
      {:else if r.name === 'search'}<Results q={r.q} page={r.page} book={r.book} />
      {:else if r.name === 'read'}<Reader book={r.book} path={r.path} />
      {/if}
    {/key}
  </main>
</div>
{#if toastState.msg}<div class="toast" role="status">{toastState.msg}</div>{/if}
