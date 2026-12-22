import { fetchBooks, type Book } from './api';

export type Theme = 'light' | 'dark' | 'auto';
export interface Settings {
  theme: Theme;
  size: number;
  scope: string; // 'all' or a book name
}
export interface Entry {
  book: string;
  path: string;
  title: string;
  at: number;
}

const read = <T>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? { ...(Array.isArray(fallback) ? [] : (fallback as object)), ...JSON.parse(v) } : fallback;
  } catch {
    return fallback;
  }
};
const readList = (key: string): Entry[] => {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const write = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage may be unavailable; the app still works without it */
  }
};

export const settings = $state<Settings>(read<Settings>('kr:settings', { theme: 'auto', size: 18, scope: 'all' }));
export const recents = $state<{ list: Entry[] }>({ list: readList('kr:recents') });
export const bookmarks = $state<{ list: Entry[] }>({ list: readList('kr:bookmarks') });
export const library = $state<{ books: Book[]; loading: boolean; error: string | null }>({ books: [], loading: true, error: null });
export const toastState = $state<{ msg: string }>({ msg: '' });

export const saveSettings = () => write('kr:settings', { ...settings });

let toastTimer: ReturnType<typeof setTimeout>;
export function toast(msg: string) {
  toastState.msg = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastState.msg = ''), 2200);
}

export function isDark(): boolean {
  return settings.theme === 'dark' || (settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
}

export function applyTheme() {
  document.documentElement.dataset.theme = isDark() ? 'dark' : 'light';
  document.documentElement.style.setProperty('--reader-size', settings.size + 'px');
}

const same = (a: Entry, b: Pick<Entry, 'book' | 'path'>) => a.book === b.book && a.path === b.path;
const stripHash = (p: string) => p.split('#')[0];

export function addRecent(e: Omit<Entry, 'at'>) {
  const entry = { ...e, path: stripHash(e.path), at: Date.now() };
  recents.list = [entry, ...recents.list.filter((r) => !same(r, entry))].slice(0, 100);
  write('kr:recents', recents.list);
}
export const isBookmarked = (book: string, path: string) => bookmarks.list.some((b) => same(b, { book, path: stripHash(path) }));
export function toggleBookmark(e: Omit<Entry, 'at'>): boolean {
  const entry = { ...e, path: stripHash(e.path), at: Date.now() };
  const had = isBookmarked(entry.book, entry.path);
  bookmarks.list = had ? bookmarks.list.filter((b) => !same(b, entry)) : [entry, ...bookmarks.list];
  write('kr:bookmarks', bookmarks.list);
  return !had;
}
export function clearAll() {
  recents.list = [];
  bookmarks.list = [];
  for (const k of ['kr:recents', 'kr:bookmarks', 'kr:settings']) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  }
  settings.theme = 'auto';
  settings.size = 18;
  settings.scope = 'all';
}

export async function loadLibrary() {
  library.loading = true;
  library.error = null;
  try {
    library.books = await fetchBooks();
    if (settings.scope !== 'all' && !library.books.some((b) => b.name === settings.scope)) settings.scope = 'all';
  } catch (e) {
    library.error = e instanceof Error ? e.message : 'Could not reach Kiwix';
  } finally {
    library.loading = false;
  }
}

/** Book names the current search scope covers. */
export const scopeBooks = (): string[] => (settings.scope === 'all' ? library.books.map((b) => b.name) : [settings.scope]);
export const bookTitle = (name: string) => library.books.find((b) => b.name === name)?.title ?? name;
