# Kiwix Reader (better-kiwix-frontend)

A modern, book-like web front end for [kiwix-serve](https://github.com/kiwix/kiwix-tools). Search as you type, a reading view with a table of contents, dark mode, saved articles and recent reads, a library page for every ZIM book, random article, and a layout that works on phone, iPad and desktop. Kiwix keeps doing storage and search; this app only reads from it.

## How it works

One container serves the built app and forwards `/kiwix/*` to kiwix-serve (Caddy). Everything the app stores (settings, history, bookmarks) stays in the browser.

## Run

```sh
# development, against any running kiwix-serve
KIWIX_URL=http://127.0.0.1:8090 npm run dev

# production image
docker build -t kiwix-ui .
docker run -p 8091:8080 -e KIWIX_URL=http://host.docker.internal:8090 --add-host host.docker.internal:host-gateway kiwix-ui
```

| Variable | Default | Meaning |
| --- | --- | --- |
| `KIWIX_URL` | `http://host.docker.internal:8090` | kiwix-serve address as seen from the container |
| `PORT` | `8080` | port the container listens on |

## Develop

`npm run check` (types), `npm test` (parser tests against real kiwix-serve output in `src/lib/fixtures`), `npm run build`.
All Kiwix-specific parsing lives in `src/lib/api.ts`.

Planning is in `openspec/` (OpenSpec). Current change: `openspec/changes/build-kiwix-frontend`.
