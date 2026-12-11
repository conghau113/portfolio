# Share card (og:image)

`og.html` draws the 1200x627 card used for LinkedIn and other link previews: the name, role, stack, URL, the cut-out portrait, and an ink blob with a lime halftone of the portrait inside it, the same idea as the hero.

To rebuild `public/og-en.jpg` and `public/og-vi.jpg`:

1. Copy `public/portrait-cut.webp`, `node_modules/@fontsource-variable/mona-sans/standard.css` and its `files/` folder next to `og.html`.
2. Serve that folder (`python3 -m http.server 8765`).
3. Open `og.html?lang=en` and `og.html?lang=vi` at 1200x627, device scale 2, wait for `body[data-ready="1"]`, screenshot, then downscale to 1200x627 JPG (quality 90).

Blob position can be tuned with `&cx=770&cy=385&r=165&seed=1.3` (these are the values used).
