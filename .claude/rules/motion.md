---
paths:
  - "src/components/**"
  - "src/lib/**"
  - "src/app/**/*.css"
---

# Motion, WebGL and UI rules

- Animation library: **Motion for React** (`motion/react`). Scroll: Lenis, driven by Motion's `frame` loop in `SmoothScroll.tsx` (off for reduced motion and touch). Don't add GSAP or another rAF loop for UI; the WebGL ink keeps its own loop and sleeps when idle.
- One easing everywhere: `EASE` / `--ease` = `cubic-bezier(.65,.05,0,1)`. Scroll reveals use `reveal(delay)` from `src/lib/ease.ts` (it adds `data-reveal`, which `globals.css` un-hides when JS is off).
- The hero intro is CSS keyframes (runs before hydration, `.js` class set in `<head>`), not Motion, so the first paint is never blank.
- Prefer transforms and opacity. No `filter: blur`, no `mix-blend-mode` on large text, no scroll-linked effects on many nodes: they were the cause of janky scrolling in v1.
- Scroll-linked values: use page `scrollY` with function transforms (`useTransform(scrollY, v => ...)`). Target-based `useScroll({ target })` driving opacity gave wrong values with the overlapping sheets; check in the browser if you use it.
- WebGL (`LiquidInk`): client-only, loaded on idle, covers the whole hero and paints only the ink layer; inside the ink the portrait is a halftone and text marked `[data-ink-text]` (anywhere in the page, e.g. the fixed wordmark, which therefore sits under the ink at z-index 3) is redrawn in lime from the live DOM; pills and buttons sit above the canvas (z-index 6) so the ink flows under them. Keep hero text static (no parallax/transform on it) or the copy will drift. The `<Image priority>` stays the LCP element and is never distorted. Dispose GPU resources on unmount. Ask before changing shaders.
- Hover effects need a `(hover: none)` state and a keyboard twin. Touch targets ≥ 44px. Decorative duplicates get `aria-hidden`.
- Performance: lazy-load heavy code, images via `next/image` with `sizes`, check Lighthouse on mobile after visual changes.
