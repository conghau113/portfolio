#!/usr/bin/env node
/**
 * Content checks for the portfolio. Runs:
 *   - by hand:            pnpm check:content
 *   - before every build: "prebuild" in package.json (so Vercel fails on broken content)
 *   - as a Claude Code hook after edits to messages/ or src/content/ (pass --hook)
 *
 * Checks: en.json and vi.json have the same shape; every project in
 * src/content/projects.json has text in both languages and the reverse;
 * dates are well formed; ids are unique.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hook = process.argv.includes('--hook');

async function editedPath() {
  if (!hook) return null;
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  try {
    const input = JSON.parse(raw || '{}');
    return String(input?.tool_input?.file_path ?? '').replace(/\\/g, '/');
  } catch {
    return '';
  }
}

const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const errors = [];

function sameShape(a, b, path) {
  if (Array.isArray(a) !== Array.isArray(b) || typeof a !== typeof b) {
    errors.push(`${path}: type differs between en and vi`);
    return;
  }
  if (Array.isArray(a)) {
    if (a.length !== b.length) errors.push(`${path}: en has ${a.length} items, vi has ${b.length}`);
    a.forEach((x, i) => b[i] !== undefined && sameShape(x, b[i], `${path}[${i}]`));
    return;
  }
  if (a && typeof a === 'object') {
    for (const k of Object.keys(a)) {
      if (!(k in b)) errors.push(`${path}.${k}: missing in vi`);
      else sameShape(a[k], b[k], `${path}.${k}`);
    }
    for (const k of Object.keys(b)) if (!(k in a)) errors.push(`${path}.${k}: missing in en`);
    return;
  }
  if (typeof a === 'string' && (!a.trim() || !b.trim())) errors.push(`${path}: empty text`);
}

const file = await editedPath();
if (hook && file && !/(^|\/)(messages\/|src\/content\/)/.test(file)) process.exit(0);

let en, vi, projects;
try {
  en = read('messages/en.json');
  vi = read('messages/vi.json');
  projects = read('src/content/projects.json');
} catch (e) {
  errors.push(`Cannot parse content JSON: ${e.message}`);
}

if (!errors.length) {
  sameShape(en, vi, 'messages');

  const date = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
  const seen = new Set();
  for (const p of projects) {
    if (!p.id) { errors.push('projects.json: a project has no id'); continue; }
    if (seen.has(p.id)) errors.push(`projects.json: duplicate id "${p.id}"`);
    seen.add(p.id);
    if (!date.test(p.from)) errors.push(`projects.json ${p.id}: "from" must be YYYY or YYYY-MM`);
    if (p.to !== null && p.to !== undefined && !date.test(p.to)) errors.push(`projects.json ${p.id}: "to" must be YYYY, YYYY-MM or null`);
    if (!Array.isArray(p.stack) || !p.stack.length) errors.push(`projects.json ${p.id}: "stack" needs at least one item`);
    for (const [loc, m] of [['en', en], ['vi', vi]]) {
      const t = m.projects?.[p.id];
      if (!t) { errors.push(`messages/${loc}.json: projects.${p.id} is missing`); continue; }
      for (const k of ['title', 'field', 'role', 'lede']) if (!t[k]) errors.push(`messages/${loc}.json: projects.${p.id}.${k} is empty`);
      if (!Array.isArray(t.bullets) || !t.bullets.length) errors.push(`messages/${loc}.json: projects.${p.id}.bullets needs at least one item`);
    }
  }
  for (const id of Object.keys(en.projects ?? {})) {
    if (!seen.has(id)) errors.push(`messages: projects.${id} has text but no entry in src/content/projects.json`);
  }
}

if (errors.length) {
  const msg = `Content check failed (${errors.length}):\n- ${errors.join('\n- ')}`;
  console.error(msg);
  process.exit(hook ? 2 : 1);
}
if (!hook) console.log(`Content OK: ${projects.length} projects, en/vi in sync.`);
