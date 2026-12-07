import data from './projects.json';

/**
 * Project metadata that does not change with the language.
 * Text for each project lives in messages/<locale>.json under projects.<id>.
 * Order in projects.json = order on the page (newest first).
 */
export type ProjectMeta = {
  id: string;
  /** 'YYYY-MM' or 'YYYY' */
  from: string;
  /** 'YYYY-MM', 'YYYY', or null while ongoing */
  to: string | null;
  kind: 'personal' | 'client' | 'internal';
  featured?: boolean;
  /** key in VISUALS; falls back to a generic illustration */
  visual?: string;
  /** optional screenshot in /public, used instead of the illustration */
  image?: string;
  stack: string[];
  repo?: string;
  live?: string;
  /** set false to keep a project out of the experience timeline */
  inPath?: boolean;
};

export type ProjectText = { title: string; field: string; role: string; lede: string; bullets: string[] };

export const projects = data as ProjectMeta[];

const fmt = (d: string) => (d.length === 7 ? `${d.slice(5, 7)}/${d.slice(0, 4)}` : d);

/** "01/2026 – 06/2026", "10/2026 – now", "2022 – 2026" */
export function formatPeriod(p: Pick<ProjectMeta, 'from' | 'to'>, nowLabel: string) {
  return `${fmt(p.from)} – ${p.to ? fmt(p.to) : nowLabel}`;
}
