## 1. Verify Kiwix on the NAS (needs SSH)

- [x] 1.1 Read the kiwix-serve version and test `/catalog/v2/entries`, `/suggest`, `/search` (XML output), `/random` and `/content` with curl
- [x] 1.2 Save sample responses as test fixtures and note any differences from the design

## 2. Project setup

- [x] 2.1 Scaffold SvelteKit (static) + TypeScript, lint, format, Vitest, Playwright
- [x] 2.2 Add design tokens (brand colours, light and dark) and base layout shell
- [x] 2.3 Add GitHub Actions for lint, unit and build

## 3. Kiwix API module

- [x] 3.1 Catalog parser (OPDS) with unit tests
- [x] 3.2 Suggest, search and random clients with cancellation, tests against fixtures
- [x] 3.3 Error handling and "Kiwix unreachable" state

## 4. Library and search

- [x] 4.1 Home page with book cards and scope picker (library-browsing)
- [x] 4.2 Search box with typeahead, keyboard support and "/" shortcut
- [x] 4.3 Full-text results page with paging and shareable URL

## 5. Reading

- [x] 5.1 Article route with same-origin iframe, injected reading CSS and link interception
- [x] 5.2 Back/forward and scroll restoration, external links in new tab
- [x] 5.3 Table of contents (side panel and sheet), random article, not-found state

## 6. Personalization

- [x] 6.1 Theme (light/dark/system) applied to articles, text size
- [x] 6.2 Recent reads and bookmarks, clear data in settings

## 7. Polish

- [ ] 7.1 Responsive pass at 360 px, iPad portrait/landscape and desktop; WCAG AA contrast check
- [x] 7.2 PWA manifest, icons and service worker for the app shell only

## 8. Deployment

- [x] 8.1 Dockerfile and Caddyfile with environment variables, README
- [ ] 8.2 Deploy to the NAS as /volume1/docker/claude/kiwix-ui through the guarded Docker connector (after Marton's go-ahead)
- [ ] 8.3 Check on iPad over Tailscale and hand over

## 9. Across libraries and dictionaries

- [x] 9.1 Book filter chips on results, query URL carries the book
- [x] 9.2 Dictionary lookup (direct page, then suggest), definition extraction with tests
- [x] 9.3 Define bubble and sheet in the reader, definition card on single-word searches
