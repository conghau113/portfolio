import type { ProjectMeta } from '@/content/projects';

/** "2026", "2025–2026", "2026–now" */
export function years(p: Pick<ProjectMeta, 'from' | 'to'>, now: string) {
  const f = p.from.slice(0, 4);
  const t = p.to ? p.to.slice(0, 4) : now;
  return f === t ? f : `${f}–${t}`;
}
