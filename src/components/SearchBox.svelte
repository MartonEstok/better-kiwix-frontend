<script lang="ts">
  import { suggest, type Suggestion } from '../lib/api';
  import { go, readHref, searchHref, router } from '../lib/router.svelte';
  import { scopeBooks, library } from '../lib/store.svelte';
  import Parts from './Parts.svelte';

  let value = $state(router.route.name === 'search' ? router.route.q : '');
  let items = $state<Suggestion[]>([]);
  let open = $state(false);
  let sel = $state(-1);
  let input: HTMLInputElement;
  let timer: ReturnType<typeof setTimeout>;
  let ctl: AbortController | undefined;

  $effect(() => {
    // keep the box in sync with the results page URL
    if (router.route.name === 'search') value = router.route.q;
  });

  function onInput() {
    clearTimeout(timer);
    sel = -1;
    const term = value.trim();
    if (!term) {
      open = false;
      items = [];
      return;
    }
    timer = setTimeout(async () => {
      ctl?.abort();
      ctl = new AbortController();
      try {
        items = await suggest(scopeBooks(), term, ctl.signal);
        open = true;
      } catch (e) {
        if ((e as Error).name !== 'AbortError') items = [];
      }
    }, 120);
  }

  function openItem(s: Suggestion) {
    close();
    value = '';
    go(readHref(s.book, s.path));
  }
  function close() {
    open = false;
    ctl?.abort();
    clearTimeout(timer);
  }
  function submit() {
    const q = value.trim();
    if (!q) return;
    close();
    go(searchHref(q));
    input.blur();
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (sel >= 0 && items[sel]) openItem(items[sel]);
      else submit();
    } else if (e.key === 'Escape') {
      close();
      input.blur();
    }
  }
  function global(e: KeyboardEvent) {
    const t = e.target as HTMLElement;
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) {
      e.preventDefault();
      input.focus();
    }
  }
  const bookName = (n: string) => library.books.find((b) => b.name === n)?.title ?? n;
</script>

<svelte:window onkeydown={global} onclick={(e) => { if (!(e.target as HTMLElement).closest('.searchwrap')) close(); }} />

<div class="searchwrap">
  <div class="search" role="search">
    <span aria-hidden="true">🔍</span>
    <input
      bind:this={input}
      bind:value
      oninput={onInput}
      onkeydown={onKey}
      onfocus={() => items.length && (open = true)}
      placeholder="Search the library…"
      aria-label="Search"
      role="combobox"
      aria-expanded={open}
      aria-controls="suggest-list"
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      enterkeyhint="search"
    />
    <span class="kbd" aria-hidden="true">/</span>
  </div>
  {#if open && value.trim()}
    <div class="drop" id="suggest-list" role="listbox">
      {#each items as s, i}
        <a class="sug" class:sel={i === sel} role="option" aria-selected={i === sel} href={readHref(s.book, s.path)} onclick={(e) => { e.preventDefault(); openItem(s); }}>
          <span>
            <b style="color:inherit;font-weight:600"><Parts parts={s.parts} /></b>
            <small>{bookName(s.book)}</small>
          </span>
        </a>
      {/each}
      <div class="dropfoot">Press Enter to search the full text for “{value.trim()}”</div>
    </div>
  {/if}
</div>
