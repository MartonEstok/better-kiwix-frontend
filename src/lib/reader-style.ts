import latin from '@fontsource-variable/literata/files/literata-latin-wght-normal.woff2?url';
import latinExt from '@fontsource-variable/literata/files/literata-latin-ext-wght-normal.woff2?url';
import latinItalic from '@fontsource-variable/literata/files/literata-latin-wght-italic.woff2?url';
import latinExtItalic from '@fontsource-variable/literata/files/literata-latin-ext-wght-italic.woff2?url';

const face = (url: string, style: string, range: string) =>
  `@font-face{font-family:'Literata Variable';font-style:${style};font-weight:200 900;font-display:swap;src:url('${new URL(url, location.origin).href}') format('woff2');unicode-range:${range}}`;
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

// CSS injected into every article. It restyles Kiwix's HTML without changing its content.
export const readerCss = () => `
${face(latin, 'normal', LATIN)}${face(latinExt, 'normal', LATIN_EXT)}${face(latinItalic, 'italic', LATIN)}${face(latinExtItalic, 'italic', LATIN_EXT)}
:root { color-scheme: light dark; }
html, body { height: auto !important; overflow-y: hidden !important; background: var(--kr-paper) !important; color: var(--kr-ink) !important; }
/* vh/% based minimum heights would grow with the frame we size to the content */
*, *::before, *::after { min-height: 0 !important; }
body { font-family: var(--kr-serif) !important; font-size: var(--kr-size) !important; line-height: 1.65 !important; max-width: none !important;
  margin: 0 !important; padding: 8px 0 32px !important; overflow-wrap: break-word; -webkit-text-size-adjust: 100%; }
p, li, dd, blockquote { max-width: 72ch; }
h1, h2, h3, h4, h5 { font-family: var(--kr-serif) !important; line-height: 1.2 !important; color: var(--kr-ink) !important; letter-spacing: -0.01em; scroll-margin-top: 72px; font-weight: 600 !important; text-wrap: balance; }
h1 { font-size: 2.1em !important; margin: .2em 0 .3em !important; border: 0 !important; }
h2 { display: flow-root; font-size: 1.45em !important; margin: 1.8em 0 .45em !important; padding: 0 0 .15em !important; border-bottom: 1px solid var(--kr-rule) !important; }
h3 { font-size: 1.15em !important; margin: 1.5em 0 .2em !important; }
p { margin: .8em 0; }
a, a:visited { color: inherit !important; text-decoration: underline !important; text-decoration-color: var(--kr-red) !important; text-decoration-thickness: 1px !important; text-underline-offset: 3px; background: none !important; }
a:hover { background: color-mix(in srgb, var(--kr-red) 12%, transparent) !important; }
a.new, a.mw-redirect { color: inherit !important; }
img, video, svg, canvas { max-width: 100% !important; height: auto; }
.kr-scroll { overflow-x: auto; margin: 1.1em 0; max-width: 100%; }
.kr-scroll > table { margin: 0 !important; }
table { border-collapse: collapse; font-size: .9em; font-variant-numeric: tabular-nums; }
th, td { border-color: var(--kr-rule) !important; }
th { font-weight: 600; }
pre, code { font-size: .85em; background: var(--kr-paper2); border-radius: 4px; }
pre { padding: 12px; overflow-x: auto; }
blockquote { margin-left: 0; padding-left: 1em; border-left: 0; font-style: italic; color: var(--kr-muted); }
[class*="infobox"], .thumb, .thumbinner { background: transparent !important; }
[class*="infobox"] { border: 0 !important; border-top: 2px solid var(--kr-ink) !important; border-bottom: 1px solid var(--kr-rule) !important; border-radius: 0 !important; }
.hatnote, .dablink { color: var(--kr-muted) !important; font-style: italic; padding-left: 0 !important; margin-left: 0 !important; }
.mw-editsection, .noprint { display: none !important; }
@media (max-width: 640px) { [class*="infobox"] { float: none !important; width: 100% !important; margin: 1em 0 !important; } }
.kr-dark table, .kr-dark th, .kr-dark td, .kr-dark [class*="infobox"], .kr-dark .thumbinner, .kr-dark .navbox, .kr-dark [style*="background"] {
  background-color: transparent !important; color: inherit !important; }
.kr-dark img { filter: brightness(.9) contrast(1.05); }
`;
