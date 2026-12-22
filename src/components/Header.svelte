<script lang="ts">
  import SearchBox from './SearchBox.svelte';
  import Settings from './Settings.svelte';
  import { link, router } from '../lib/router.svelte';
  let { onToc }: { onToc: () => void } = $props();
  let settingsOpen = $state(false);
</script>

<header class="top">
  <div class="bar">
    <a class="logo" href="/" onclick={link}><i>K</i><b>Kiwix Reader</b></a>
    <SearchBox />
    {#if router.route.name === 'read'}
      <button class="icon toc-btn" title="Contents" aria-label="Contents" onclick={onToc}>☰</button>
    {/if}
    <button class="icon set-btn" class:on={settingsOpen} title="Reading settings" aria-label="Reading settings" onclick={() => (settingsOpen = !settingsOpen)}>Aa</button>
  </div>
</header>
{#if settingsOpen}<Settings onclose={() => (settingsOpen = false)} />{/if}
