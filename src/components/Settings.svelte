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
  const sizes: [number, string][] = [[16, 'Small'], [18, 'Medium'], [21, 'Large'], [24, 'Largest']];
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} onclick={(e) => { if (!(e.target as HTMLElement).closest('.panel, .set-btn')) onclose(); }} />

<div class="panel" role="dialog" aria-label="Reading settings">
  <h4>Reading</h4>
  <span class="lab">Theme</span>
  <div class="seg">
    {#each themes as [v, l]}<button aria-pressed={settings.theme === v} onclick={() => set('theme', v)}>{l}</button>{/each}
  </div>
  <span class="lab">Text size</span>
  <div class="seg">
    {#each sizes as [v, l]}<button aria-pressed={settings.size === v} onclick={() => set('size', v)}>{l}</button>{/each}
  </div>
  <label class="lab" for="z">Search in</label>
  <select id="z" value={settings.scope} onchange={(e) => set('scope', e.currentTarget.value)}>
    <option value="all">All books</option>
    {#each library.books as b}<option value={b.name}>{b.title}</option>{/each}
  </select>
  {#if confirming}
    <button class="danger" onclick={() => { clearAll(); applyTheme(); confirming = false; toast('Data cleared'); }}>Yes, clear history, saved and settings</button>
  {:else}
    <button class="danger" onclick={() => (confirming = true)}>Clear data on this device</button>
  {/if}
</div>
