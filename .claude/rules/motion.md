---
paths:
  - "src/components/**"
  - "src/lib/**"
  - "src/app/**/*.css"
---

# Motion, WebGL and UI rules

- One loop only: everything animates from `gsap.ticker` (Lenis is driven by it in `MotionProvider`). Never add another `requestAnimationFrame` loop; read scroll velocity from `motion.v`.
- In components, animate inside `useGSAP(() => { ... }, { scope })` and wrap motion in `gsap.matchMedia()` with `NO_REDUCE` so it reverts cleanly and respects reduced motion.
- ScrollTriggers must be created top-to-bottom in page order (pins change positions below them). After layout changes call `ScrollTrigger.refresh()` rather than hard-coding offsets.
- Reuse helpers: `wipeLines` for heading/caption reveals (render lines with `<Lines>`), `countUp` for numbers, `data-mb` to opt an element into the motion blur.
- Initial hidden states must not hide content for no-JS or reduced-motion users (see the `.m:not(.ready)` pattern in `globals.css`).
- Page colours come from `zone(bg, fg)` on each section; don't hard-code section backgrounds elsewhere.
- WebGL (`ExtractionLens`): client-only via `next/dynamic` with `ssr: false`, started after idle; it renders only over the portrait box. The portrait `<Image priority>` (CSS grayscale matching the shader grade) stays the LCP element. Dispose GPU resources on unmount. Ask before changing shaders.
- Hover effects must not delay reading: scramble resolves in ~0.35 s; give every hover a keyboard `:focus-visible` twin and a sensible `(hover: none)` state.
- Performance budget: keep the home page JS lean; lazy-load heavy code; images through `next/image` with `sizes`. Check Lighthouse on mobile after visual changes.
- Accessibility: visible focus states, 44px touch targets, real text (not images of text), `aria-hidden` on decorative duplicates (marquees, split letters).
