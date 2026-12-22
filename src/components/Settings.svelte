<script lang="ts">
  import { settings, saveSettings, applyTheme, library, clearAll, toast, type Theme } from '../lib/store.svelte';
  let { onclose }: { onclose: () => void } = $props();
  let confirming = $state(false);

  const set = <K extends keyof typeof settings>(k: K, v: (typeof settings)[K]) => {
    settings[k] = v;
    saveSettings();
    applyTheme();
  };
  const themes: [Theme, string][] = [['light', 'Light'], ['dark', 'Dark'], ['auto', 'System']];
  const sizes: [number, string][] = [[16, 'A−'], [18, 'A'], [21, 'A+'], [24, 'A++']];
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} onclick={(e) => { if (!(e.target as HTMLElement).closest('.panel, .set-btn')) onclose(); }} />

<div class="panel" role="dialog" aria-label="Reading settings">
  <strong>Reading settings</strong>
  <label for="x">Theme</label>
  <div class="seg" id="x">
    {#each themes as [v, l]}<button class:on={settings.theme === v} onclick={() => set('theme', v)}>{l}</button>{/each}
  </div>
  <label for="y">Text size</label>
  <div class="seg" id="y">
    {#each sizes as [v, l]}<button class:on={settings.size === v} onclick={() => set('size', v)} aria-label={'Text size ' + v}>{l}</button>{/each}
  </div>
  <label for="z">Search in</label>
  <select id="z" value={settings.scope} onchange={(e) => set('scope', e.currentTarget.value)}>
    <option value="all">All books</option>
    {#each library.books as b}<option value={b.name}>{b.title}</option>{/each}
  </select>
  {#if confirming}
    <button class="btn danger" onclick={() => { clearAll(); applyTheme(); confirming = false; toast('Data cleared'); }}>Yes, clear history, saved and settings</button>
  {:else}
    <button class="btn danger" onclick={() => (confirming = true)}>Clear data on this device</button>
  {/if}
</div>
