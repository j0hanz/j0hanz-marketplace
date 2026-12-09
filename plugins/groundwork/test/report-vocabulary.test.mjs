import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const skill = new URL('../skills/improve-codebase-architecture/', import.meta.url);
const read = (name) => readFileSync(new URL(name, skill), 'utf8');

const guide = read('HTML-REPORT.md');
const template = read('report.html');
// The stylesheet alone, comments stripped: a comment like "HTML-REPORT.md" is not a selector.
const css = /<style>([\s\S]*?)<\/style>/.exec(template)[1].replace(/\/\*[\s\S]*?\*\//g, '');
const tableRows = guide.split(/\r?\n/).filter((line) => line.startsWith('|'));
const all = (re, text) => new Set([...text.matchAll(re)].map((m) => m[1]));
const html = [...guide.matchAll(/```html\r?\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n');
const sorted = (set) => [...set].sort();

const tableClasses = all(/`class="([\w-]+)"`/g, tableRows.join('\n'));
const cssClasses = all(/\.([a-z][\w-]*)/g, css);
const tableKinds = all(/^\|\s*`([a-z]+)`\s*\|/gm, tableRows.join('\n'));
const cssKinds = all(/data-kind='([a-z]+)'/g, css);
const strengthRow = tableRows.find((line) => line.includes('`data-strength`'));
const tableStrengths = all(/`([a-z]+)`/g, strengthRow.split('|')[2]);
const cssStrengths = all(/data-strength='([a-z]+)'/g, css);

test('every class the guide lists is styled, and the stylesheet styles no other', () => {
  assert.deepEqual(sorted(cssClasses), sorted(tableClasses));
});

test('every data-kind the guide lists is styled, and the stylesheet styles no other', () => {
  assert.deepEqual(sorted(cssKinds), sorted(tableKinds));
});

test('every strength the guide lists is styled, and the stylesheet styles no other', () => {
  assert.deepEqual(sorted(cssStrengths), sorted(tableStrengths));
});

test('the guide examples use only listed classes, kinds and strengths', () => {
  for (const name of all(/class="([\w-]+)"/g, html)) assert.ok(tableClasses.has(name), name);
  for (const kind of all(/data-kind="([a-z]+)"/g, html)) assert.ok(tableKinds.has(kind), kind);
  for (const s of all(/data-strength="([a-z]+)"/g, html)) assert.ok(tableStrengths.has(s), s);
});

test('the core-sample scale in the guide matches the stylesheet', () => {
  const [, unit, cap] = /scales at `([\d.]+rem)` per count, capped at (\d+)/.exec(guide);
  for (const band of ['--iface', '--impl']) {
    assert.ok(css.includes(`min(var(${band}), ${cap}) * ${unit}`), band);
  }
});
