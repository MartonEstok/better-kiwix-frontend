// CSS injected into every article. It restyles Kiwix's HTML without changing its content.
export const READER_CSS = `
:root { color-scheme: light dark; }
html, body { height: auto !important; overflow-y: hidden !important; }
/* vh/% based minimum heights would grow with the frame we size to the content */
*, *::before, *::after { min-height: 0 !important; }
html, body { background: var(--kr-surface) !important; color: var(--kr-text) !important; }
body { font-family: var(--kr-serif) !important; font-size: var(--kr-size) !important; line-height: 1.7 !important;
  max-width: 46rem; margin: 0 auto !important; padding: clamp(18px, 4vw, 44px) !important; overflow-wrap: break-word; -webkit-text-size-adjust: 100%; }
h1, h2, h3, h4, h5 { font-family: var(--kr-serif) !important; line-height: 1.2 !important; color: var(--kr-text) !important; letter-spacing: -0.01em; scroll-margin-top: 80px; }
h1 { font-size: 1.9em !important; margin: 0 0 .4em !important; font-weight: 600 !important; }
h2 { font-size: 1.4em !important; margin: 1.8em 0 .5em !important; padding-bottom: .2em; border-bottom: 1px solid var(--kr-line) !important; }
p { margin: .8em 0; }
a { color: var(--kr-accent) !important; text-decoration-color: color-mix(in srgb, var(--kr-accent) 40%, transparent); }
img, video, svg, canvas { max-width: 100% !important; height: auto; }
.kr-scroll { overflow-x: auto; margin: 1em 0; border: 1px solid var(--kr-line); border-radius: 12px; max-width: 100%; }
.kr-scroll > table { margin: 0 !important; }
table { border-collapse: collapse; font-size: .85em; }
th, td { border-color: var(--kr-line) !important; }
pre, code { font-size: .85em; background: var(--kr-bg); border-radius: 6px; }
pre { padding: 12px; overflow-x: auto; }
blockquote { margin-left: 0; padding-left: 1em; border-left: 3px solid var(--kr-line); color: var(--kr-muted); }
@media (max-width: 600px) { .infobox, .infobox_v2, .infobox_v3, [class*="infobox"] { float: none !important; width: 100% !important; margin: 1em 0 !important; } }
.kr-dark table, .kr-dark th, .kr-dark td, .kr-dark [class*="infobox"], .kr-dark .thumbinner, .kr-dark .navbox, .kr-dark [style*="background"] {
  background-color: transparent !important; color: inherit !important; }
.kr-dark img { filter: brightness(.9) contrast(1.05); }
`;
