## Context

kiwix-serve already stores and indexes the ZIM files and exposes HTTP endpoints. Verified endpoints must be re-checked against the running version on the NAS (a task below): the OPDS catalog (`/catalog/v2/entries`), title suggestions (`/suggest`), full-text search (`/search`, with an XML/RSS output option), random article (`/random`), and article content (`/content/<book>/<path>`). Users are one person on iPad, phone and desktop, over Tailscale.

## Goals / Non-Goals

**Goals:** modern, fast, touch-first reading and search; easy to throw away; no change to Kiwix or data.
**Non-Goals:** replacing the engine, accounts, public hosting, offline article storage.

## Decisions

1. **Static single-page app plus a small reverse proxy in one container.** The proxy serves the built UI and forwards `/kiwix/*` to kiwix-serve. Same origin means no CORS and the article view can be touched from the app. Alternative: call Kiwix directly from the browser, rejected because of CORS, mixed addresses and no single URL.
2. **Svelte 5 with TypeScript, built with Vite, as a plain single-page app** (no SvelteKit; the app has five screens and a small History-API router). Small bundle, simple state, good on iPad.
3. **Articles in a same-origin iframe, with reading CSS and link handling injected after load.** Keeps Kiwix's HTML intact (images, math, tables) while letting the app restyle it, apply dark mode and intercept links. Alternative: fetch and inject HTML into the page, rejected because Wikipedia CSS and scripts would clash with the app.
4. **Parse Kiwix responses in a thin API module** (OPDS XML, suggest JSON, search XML). The only place that knows Kiwix formats, so a Kiwix upgrade touches one file.
5. **Device-local state in localStorage/IndexedDB** for settings, recents and bookmarks. No server state.
6. **Brand tokens as CSS variables:** main #1a3bdd, red #dc1f4d, green #0f7c66, bright green #34e4c0, yellow #ffe353, purple #7030a0; dark theme derived from them.
7. **Proxy:** Caddy (already used on the NAS) as the runtime image, with a Caddyfile templated from environment variables.
8. **Delivery:** GitHub Actions builds and tests; the image is built on the NAS (or pulled from ghcr.io) and started through the guarded Docker connector as `/volume1/docker/claude/kiwix-ui`.
9. **Tests:** Vitest for the API parsers, using fixtures captured from a real kiwix-serve; the UI is checked by driving headless Chrome against a local kiwix-serve with a small test ZIM.

## Risks / Trade-offs

- [Kiwix output formats differ by version] → check the NAS version first, keep parsing in one module, cover with fixture tests.
- [Injected CSS breaks on unusual pages] → keep the injection minimal and add a "show original" escape hatch.
- [127 GB search latency] → debounce, cancel stale requests, cap result page size.
- [Connector instability seen on the public address] → deployment goes over Tailscale, not Funnel.

## Migration Plan

Run the new container on a new port beside Kiwix (8090 stays untouched). Roll back by stopping the container.

## Open Questions

- Which port and Tailscale name should it use?
- Should the Kiwix home on :8090 stay open once this works?
