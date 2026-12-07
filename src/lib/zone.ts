import type { CSSProperties } from 'react';

/** Props for a section that takes part in the page-wide colour flow. */
export const zone = (bg: string, fg: string) => ({
  'data-bg': bg,
  'data-fg': fg,
  style: { '--sb': bg, '--sf': fg } as CSSProperties,
});
