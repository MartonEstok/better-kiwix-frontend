## Why

The built-in kiwix-serve web page is hard to use: the home page only filters books, article search is buried inside each book, and the layout is dated and poor on touch screens. Marton reads the 127 GB English Wikipedia on the NAS from iPad, phone and desktop, and wants a modern reading and search experience without touching the data or the Kiwix engine.

## What Changes

- New web app ("better-kiwix-frontend") that sits in front of an unmodified kiwix-serve and talks only to its public HTTP endpoints.
- Search-as-you-type across the chosen library, with a full-text results page.
- A reading view with good typography, in-app link navigation, a table of contents and dark mode.
- A library home that lists every ZIM book (Wikipedia now, others later) and lets the reader pick a scope for search.
- Random article, recent reads and bookmarks, stored on the device.
- Responsive layout for phone, iPad and desktop, in the project brand colours, installable as a PWA.
- One container deployed on the NAS, reachable at home and over Tailscale only.
- Out of scope: changing kiwix-serve or the ZIM files, user accounts, public internet exposure, offline caching of articles, editing.

## Capabilities

### New Capabilities
- `library-browsing`: listing the available books and choosing which one(s) to search and read.
- `search`: typeahead suggestions and full-text results.
- `article-reading`: rendering an article, navigating links, table of contents, random article.
- `reader-personalization`: theme, text size, recent reads and bookmarks kept on the device.
- `dictionary-lookup`: search across all books and tap-to-define from dictionary books.
- `deployment`: packaging, proxying to kiwix-serve, network exposure and responsive/installable behaviour.

### Modified Capabilities
<!-- none: the repository has no existing specs -->

## Impact

- New repository content only; nothing on the NAS changes until deployment is approved.
- Depends on the running kiwix-serve (port 8090 on the NAS) and its catalog, suggest, search, random and content endpoints.
- Needs one new Docker setup on the NAS under /volume1/docker/claude/, created through the guarded Docker connector, and SSH enabled on the NAS during deployment.
