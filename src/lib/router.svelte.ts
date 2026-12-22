export type Route =
  | { name: 'home' }
  | { name: 'saved' }
  | { name: 'search'; q: string; page: number; book: string }
  | { name: 'read'; book: string; path: string };

const parse = (): Route => {
  const { pathname, search, hash } = location;
  const params = new URLSearchParams(search);
  if (pathname === '/search') return { name: 'search', q: params.get('q') ?? '', page: Math.max(1, Number(params.get('p')) || 1), book: params.get('b') ?? '' };
  if (pathname === '/saved') return { name: 'saved' };
  const m = pathname.match(/^\/read\/([^/]+)\/(.+)$/);
  if (m) return { name: 'read', book: decodeURIComponent(m[1]), path: m[2].split('/').map(decodeURIComponent).join('/') + hash };
  return { name: 'home' };
};

export const router = $state<{ route: Route; key: number }>({ route: parse(), key: 0 });

export const readHref = (book: string, path: string) => {
  const [p, h] = path.split('#');
  return `/read/${encodeURIComponent(book)}/${p.split('/').map(encodeURIComponent).join('/')}${h ? '#' + h : ''}`;
};
export const searchHref = (q: string, page = 1, book = '') =>
  `/search?q=${encodeURIComponent(q)}${book ? `&b=${encodeURIComponent(book)}` : ''}${page > 1 ? `&p=${page}` : ''}`;

export function go(href: string, replace = false) {
  // remember where we were so Back can restore the scroll position
  history.replaceState({ ...history.state, scroll: window.scrollY }, '');
  if (replace) history.replaceState({}, '', href);
  else history.pushState({}, '', href);
  router.route = parse();
  router.key++;
  window.scrollTo(0, 0);
}

export function initRouter() {
  history.scrollRestoration = 'manual';
  addEventListener('popstate', () => {
    router.route = parse();
    router.key++;
  });
}

/** Click handler for plain <a href="/…"> links so they stay inside the app. */
export function link(e: MouseEvent) {
  const a = (e.currentTarget as HTMLAnchorElement) ?? null;
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  go(a.getAttribute('href')!);
}
