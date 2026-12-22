<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { contentUrl, parseContentUrl, randomArticle } from '../lib/api';
  import { go, readHref, link } from '../lib/router.svelte';
  import { readerCss } from '../lib/reader-style';
  import Icon from './Icon.svelte';
  import { isDictionary } from '../lib/api';
  import { isSingleWord } from '../lib/define';
  import Define from './Define.svelte';
  import { addRecent, bookmarks, isBookmarked, toggleBookmark, settings, library, toast, bookTitle, isDark } from '../lib/store.svelte';

  let { book, path }: { book: string; path: string } = $props();

  interface Heading { id: string; text: string; level: number }
  let frame = $state<HTMLIFrameElement>();
  let status = $state<'checking' | 'loading' | 'ready' | 'missing' | 'error'>('checking');
  let toc = $state<Heading[]>([]);
  let active = $state('');
  let title = $state('');
  let wide = $state(true);
  let sheet = $state(false);
  let bubble = $state<{ word: string; x: number; y: number } | null>(null);
  let defWord = $state('');
  const hasDict = $derived(library.books.some(isDictionary));
  let selTimer: ReturnType<typeof setTimeout>;

  const articlePath = $derived(path.split('#')[0]);
  const hash = $derived(path.includes('#') ? path.split('#')[1] : '');
  const saved = $derived(bookmarks.list && isBookmarked(book, path));
  let src = $state('');

  // Check the article exists before showing it, so a bad link gets a proper page.
  $effect(() => {
    const url = contentUrl(book, articlePath);
    status = 'checking';
    toc = [];
    active = '';
    const ctl = new AbortController();
    fetch(url, { method: 'HEAD', signal: ctl.signal })
      .then((r) => {
        if (r.status === 404) status = 'missing';
        else if (!r.ok) status = 'error';
        else { status = 'loading'; src = url; }
      })
      .catch((e) => { if (e.name !== 'AbortError') status = 'error'; });
    return () => ctl.abort();
  });

  function style() {
    const doc = frame?.contentDocument;
    if (!doc) return;
    const cs = getComputedStyle(document.documentElement);
    const v = (n: string) => cs.getPropertyValue(n).trim();
    const root = doc.documentElement;
    const map: Record<string, string> = {
      '--kr-paper': v('--paper'), '--kr-paper2': v('--paper2'), '--kr-ink': v('--ink'), '--kr-muted': v('--muted'),
      '--kr-rule': v('--rule'), '--kr-red': v('--red'), '--kr-serif': v('--serif'), '--kr-size': settings.size + 'px',
    };
    for (const [k, val] of Object.entries(map)) root.style.setProperty(k, val);
    root.classList.toggle('kr-dark', isDark());
  }

  $effect(() => {
    // restyle when theme or size change
    void settings.theme; void settings.size;
    tick().then(style);
  });

  function onload() {
    const doc = frame?.contentDocument;
    if (!doc || !doc.body) return;
    if (!doc.getElementById('kr-style')) {
      const s = doc.createElement('style');
      s.id = 'kr-style';
      s.textContent = readerCss();
      doc.head.appendChild(s);
    }
    style();
    // wrap tables so wide ones scroll inside themselves
    doc.querySelectorAll('table').forEach((t) => {
      if (t.parentElement?.classList.contains('kr-scroll') || t.closest('[class*="infobox"]')) return;
      const w = doc.createElement('div');
      w.className = 'kr-scroll';
      t.replaceWith(w);
      w.appendChild(t);
    });
    // keep navigation inside the app
    doc.addEventListener('click', (e) => {
      const a = (e.target as Element).closest('a');
      if (!a || !a.getAttribute('href') || e.defaultPrevented) return;
      const href = a.getAttribute('href')!;
      if (href.startsWith('#')) return;
      const target = parseContentUrl(a.href);
      if (target) {
        e.preventDefault();
        go(readHref(target.book, target.path));
      } else {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    });
    // select a word to look it up in the dictionaries
    doc.addEventListener('selectionchange', () => {
      clearTimeout(selTimer);
      selTimer = setTimeout(() => {
        const sel = doc.getSelection();
        const word = sel?.toString().trim() ?? '';
        if (!hasDict || !sel || sel.rangeCount === 0 || !isSingleWord(word) || !frame) {
          bubble = null;
          return;
        }
        const r = sel.getRangeAt(0).getBoundingClientRect();
        const f = frame.getBoundingClientRect();
        bubble = { word, x: Math.min(Math.max(f.left + r.left + r.width / 2, 60), innerWidth - 60), y: Math.max(f.top + r.top - 48, 70) };
      }, 250);
    });
    // headings for the table of contents
    toc = [...doc.querySelectorAll('h2, h3')]
      .map((h, i) => {
        if (!h.id) h.id = 'kr-h' + i;
        return { id: h.id, text: (h.textContent ?? '').replace(/\[edit\]/g, '').trim(), level: h.tagName === 'H2' ? 2 : 3 };
      })
      .filter((h) => h.text);
    title = doc.title || doc.querySelector('h1')?.textContent?.trim() || articlePath;
    // The frame grows with the article so the page itself scrolls. Measure the content box, not the
    // frame viewport, otherwise pages that use vh/% heights would grow the frame forever.
    let fitRaf = 0;
    let fits = 0;
    const fitStart = Date.now();
    const fit = () => {
      cancelAnimationFrame(fitRaf);
      fitRaf = requestAnimationFrame(() => {
        if (!frame) return;
        // safety net: a page that keeps growing its own frame gets frozen instead of fighting the reader
        const h = Math.ceil(doc.documentElement.getBoundingClientRect().height);
        if (Math.abs(h - frame.offsetHeight) <= 1) return;
        if (Date.now() - fitStart < 8000 && ++fits > 400) return;
        frame.style.height = h + 'px';
      });
    };
    fit();
    new ResizeObserver(fit).observe(doc.body);
    doc.querySelectorAll('img').forEach((i) => i.addEventListener('load', fit));
    status = 'ready';
    addRecent({ book, path: articlePath, title });
    tick().then(() => {
      const saved = history.state?.scroll;
      if (hash) jump(decodeURIComponent(hash));
      else if (typeof saved === 'number') window.scrollTo(0, saved);
    });
  }

  function headingTop(id: string): number | null {
    const doc = frame?.contentDocument;
    const el = doc?.getElementById(id);
    if (!el || !frame) return null;
    return frame.getBoundingClientRect().top + window.scrollY + el.getBoundingClientRect().top;
  }
  function jump(id: string) {
    const top = headingTop(id);
    if (top !== null) window.scrollTo({ top: top - 76, behavior: 'smooth' });
    sheet = false;
  }

  let raf = 0;
  function onscroll() {
    bubble = null;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      let cur = '';
      for (const h of toc) {
        const t = headingTop(h.id);
        if (t !== null && t - window.scrollY <= 110) cur = h.id;
      }
      active = cur;
    });
  }

  async function random() {
    try {
      const r = await randomArticle(book);
      go(readHref(r.book, r.path));
    } catch {
      toast('Random article is not available right now');
    }
  }
  function bookmark() {
    toast(toggleBookmark({ book, path: articlePath, title: title || articlePath }) ? 'Saved' : 'Removed from saved');
  }
  $effect(() => {
    const mq = matchMedia('(min-width: 960px)');
    wide = mq.matches;
    const f = () => (wide = mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  });
</script>

<svelte:window onscroll={onscroll} />
{#if bubble}
  <button class="bubble" style:left="{bubble.x}px" style:top="{bubble.y}px" onclick={() => { defWord = bubble!.word; bubble = null; frame?.contentDocument?.getSelection()?.removeAllRanges(); }}><Icon name="book" />Define</button>
{/if}
{#if defWord}
  <div class="defsheet" role="dialog" aria-label="Definition">
    <div class="head"><h3>{defWord}</h3><button class="ib" aria-label="Close" onclick={() => (defWord = '')}><Icon name="x" /></button></div>
    <Define word={defWord} />
  </div>
{/if}
<svelte:head><title>{title ? title + ' · ' : ''}Kiwix Reader</title></svelte:head>

{#if status === 'missing'}
  <div class="notfound">
    <h1>Not found</h1>
    <p class="lede">That article isn’t in {bookTitle(book)}. Try searching for it.</p>
    <a class="btn" href="/" onclick={link}>Back to the library</a>
  </div>
{:else if status === 'error'}
  <div class="state" role="alert"><strong>Couldn’t load this article.</strong><p class="meta">The Kiwix server did not answer.</p><button class="btn" onclick={() => location.reload()}>Try again</button></div>
{:else}
  <div class="reader">
    <nav class="toc" class:sheet aria-label="Contents">
      {#if toc.length}
        <h4>Contents</h4>
        {#each toc as h}
          <button class:act={active === h.id} class:l3={h.level === 3} onclick={() => jump(h.id)}>{h.text}</button>
        {/each}
      {/if}
    </nav>
    <div class="art">
      <div class="artbar">
        <a href="/" onclick={link}>{bookTitle(book)}</a>
        <span class="tools">
          <button class="ib quiet" onclick={() => history.back()} title="Back" aria-label="Back"><Icon name="back" /></button>
          <button class="ib quiet" onclick={bookmark} aria-pressed={saved} title={saved ? 'Remove from saved' : 'Save'} aria-label={saved ? 'Remove from saved' : 'Save'}><Icon name="mark" /></button>
          {#if toc.length}<button class="ib quiet toc-btn" onclick={() => (sheet = !sheet)} title="Contents" aria-label="Contents"><Icon name="list" /></button>{/if}
          <a class="ib quiet" href={contentUrl(book, articlePath)} target="_blank" rel="noopener" title="Open the plain Kiwix page" aria-label="Open the plain Kiwix page"><Icon name="ext" /></a>
        </span>
      </div>
      <div class="frame">
        {#if status !== 'ready'}<div class="loading"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>{/if}
        {#if src}
          <iframe bind:this={frame} {src} scrolling="no" title={title || 'Article'} {onload} style:visibility={status === 'ready' ? 'visible' : 'hidden'}></iframe>
        {/if}
      </div>
    </div>
  </div>
{/if}
