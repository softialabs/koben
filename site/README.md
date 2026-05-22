# KOBEN landing page

`index.html` is the entire site — one self-contained file, dark and
terminal-styled, no framework, no build step. It loads instantly.

## Preview

```bash
# any static server works
npx serve site
# or just open the file
open site/index.html
```

## Deploy

Drop `site/` on any static host (GitHub Pages, Cloudflare Pages, Netlify) and
point `koben.dev` at it. No CI, no bundler.

## Notes

- The only JavaScript is one click-to-copy handler for the install buttons.
- Code samples mirror the real `examples/` — keep them in sync when examples change.
- GIF placeholders correspond to the tapes in [`assets/`](../assets).
