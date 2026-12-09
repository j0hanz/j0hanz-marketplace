# Plan 039: A test keeps the architecture report guide and its template in step

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report. Do not improvise. When done, update the status row for this plan
> in `plans/README.md`, unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 4d16882..HEAD -- plugins/groundwork/skills/improve-codebase-architecture/ plugins/groundwork/test/`
> If anything listed changed since this plan was written, run the test from
> Step 1 before anything else. If it fails on the live files, treat that as a
> STOP condition: the guide and template have drifted and a person must decide
> which one is right.

## Status

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: tests
- **Planned at**: commit `4d16882`, 2026-12-09

## Why this matters

The groundwork plugin's `improve-codebase-architecture` skill has an agent write an HTML report. The agent copies the template `report.html` and fills it by following the guide `HTML-REPORT.md`. The guide lists every class and `data-` value the template's stylesheet styles, and the agent is told to "use no others". The two files have drifted apart before. Plan 030 (`9a1a6b1`) had to remove a `.caps` selector the guide never listed, and to fix a band scale the guide gave as `0.75rem` while the CSS used `0.7rem`. The template keeps changing: 3 of the last 4 groundwork commits rewrote it. Nothing checks the two files against each other, so the next drift ships silently. After this plan, `npm test` fails when the guide and the stylesheet disagree on classes, `data-kind` values, `data-strength` values, or the core-sample scale.

## Current state

Files (under `plugins/groundwork/skills/improve-codebase-architecture/`):

- `HTML-REPORT.md`: the guide. Do not change it.
- `report.html`: the template. Its `<style>` block is the stylesheet. Do not change it.

The guide's vocabulary tables, `HTML-REPORT.md:23-43`:

```text
| Markup                    | Means                            |
| :------------------------ | :------------------------------- |
| `class="label"`           | Muted section label              |
| `class="row"`             | Items in wrapping line           |
| `class="files"`           | File path chip list              |
| `class="cores"`           | Holds core samples               |
| `class="core"`            | One core sample                  |
| `class="box"`             | One module in collapse diagram   |
| `class="mermaid"`         | Mermaid source, on `<pre>`       |
| `data-strength`           | `strong`, `worth`, `speculative` |
| `data-kind`               | Mark; see next table             |
| `id="top-recommendation"` | Title block's start-here cell    |

| `data-kind` | Valid on                                                    |
| :---------- | :---------------------------------------------------------- |
| `deep`      | Key item, core, box, cross-section band                     |
| `internal`  | Box                                                         |
| `leak`      | Key item, box                                               |
| `module`    | Key item only (unmarked core, box or band already = module) |
| `interface` | Key item only                                               |
| `seam`      | Key item only                                               |
```

The guide's scale rule, `HTML-REPORT.md:160`:

```text
  Each band scales at `0.7rem` per count, capped at 14. If any module in figure passes 14, ...
```

The matching CSS, `report.html:364` and `report.html:373`:

```text
        block-size: max(0.375rem, calc(min(var(--iface), 14) * 0.7rem));
        block-size: max(0.375rem, calc(min(var(--impl), 14) * 0.7rem));
```

The stylesheet's opening comment, `report.html:8`, contains the text `HTML-REPORT.md`. A naive scan for `.name` selectors would read `.md` from it, so the test strips CSS comments first. The stylesheet also styles `[data-mermaid='loading']` (`report.html:338`). The page's own script sets that attribute; authors never write it. The test does not look for it.

Repo test conventions:

- Root `npm test` runs `node --test "scripts/*.test.mjs" "plugins/*/test/**/*.test.mjs"`. A new file at `plugins/groundwork/test/report-vocabulary.test.mjs` is picked up with no config change.
- Plugin tests use `node:test` and `node:assert/strict`, and locate files with `new URL(path, import.meta.url)`. Exemplar: `plugins/filesystem-mcp/test/config.test.mjs:1-5`:

  ```js
  import assert from 'node:assert/strict';
  import { readFileSync } from 'node:fs';
  import test from 'node:test';

  const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  ```

- Prettier config (`.prettierrc`): single quotes, trailing commas, print width 100, LF line endings. ESLint runs over the whole repo (`eslint .`).
- Each plugin stands alone: the test reads only files inside `plugins/groundwork/`.

## Commands you will need

Run from the repo root `C:\j0hanz-marketplace` in Git Bash.

| Purpose      | Command                                                          | Expected on success    |
| ------------ | ---------------------------------------------------------------- | ---------------------- |
| New test     | `node --test plugins/groundwork/test/report-vocabulary.test.mjs` | `ℹ pass 5`, `ℹ fail 0` |
| All tests    | `npm test`                                                       | exit 0                 |
| Lint         | `npx eslint plugins/groundwork/test`                             | exit 0, no output      |
| Format       | `npx prettier --check plugins/groundwork/test`                   | all files pass         |
| Plugin check | `claude plugin validate ./plugins/groundwork --strict`           | `✔ Validation passed`  |
| Gate         | `npm run check`                                                  | exit 0                 |

## Scope

**In scope** (the only files you should modify):

- `plugins/groundwork/test/report-vocabulary.test.mjs` (create; the `test/` folder is new)
- `plans/README.md` (status row for 039 only)

**Out of scope** (do NOT touch, even though they look related):

- `HTML-REPORT.md` and `report.html`. This plan adds a check; it does not change what it checks. If the test fails on the live files, STOP (see below).
- `package.json`. The existing `test` glob already covers the new file.
- `scripts/skill-lint.mjs`. That linter is for every plugin; this check is specific to one skill's files.
- Both groundwork manifests' `version`.

## Git workflow

- Branch: `groundwork/plan-039-report-vocabulary-test`
- One commit. Conventional style, as in `git log` (e.g. `test(telltale): test the session log at its own interface`):
  `test(groundwork): keep the report guide and template vocabulary in step`
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Create the test

Create `plugins/groundwork/test/report-vocabulary.test.mjs` with exactly this content (LF line endings):

````js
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
````

What each part checks:

- `tableKinds` reads the first cell of any table row that is a single backticked lowercase word. In this guide, only the `data-kind` table has such rows. The first table's cells start with `class=` or `data-` and do not match.
- `cssClasses` reads every `.name` in the comment-free stylesheet. Numbers such as `0.7rem` do not match, because a letter must follow the dot.
- The last test reads the unit and cap from the guide's sentence and requires the same `min(var(--iface), 14) * 0.7rem` shape in the CSS for both bands.

**Verify**: `node --test plugins/groundwork/test/report-vocabulary.test.mjs` → 5 tests, `ℹ pass 5`, `ℹ fail 0`.

### Step 2: Prove the test catches drift

Run the test against a broken copy of the two files. This recreates the two drifts plan 030 fixed. It touches only a temp folder:

```bash
T=$(mktemp -d)
mkdir -p "$T/test" "$T/skills/improve-codebase-architecture"
cp plugins/groundwork/test/report-vocabulary.test.mjs "$T/test/"
cp plugins/groundwork/skills/improve-codebase-architecture/{HTML-REPORT.md,report.html} "$T/skills/improve-codebase-architecture/"
sed -i 's/      \.label,/      .label,\n      .caps,/' "$T/skills/improve-codebase-architecture/report.html"
sed -i 's/scales at `0.7rem`/scales at `0.75rem`/' "$T/skills/improve-codebase-architecture/HTML-REPORT.md"
node --test "$T/test/report-vocabulary.test.mjs" 2>&1 | grep -E "^ℹ (pass|fail)"
rm -rf "$T"
```

**Verify**: the output is `ℹ pass 3` and `ℹ fail 2`. The failing tests are "every class the guide lists…" and "the core-sample scale…". If it prints `ℹ fail 0`, a `sed` did not match. Check that `grep -n "caps" "$T/skills/improve-codebase-architecture/report.html"` finds a line before you `rm -rf`.

### Step 3: Lint, format, gate

**Verify**:

- `npx eslint plugins/groundwork/test` → exit 0, no output.
- `npx prettier --check plugins/groundwork/test` → passes. If it fails only on line endings, convert the file to LF. Do not change its code.
- `claude plugin validate ./plugins/groundwork --strict` → `✔ Validation passed`. The new `test/` folder must not upset the validator; `plugins/frontend/test/` is the precedent.
- `npm run check` → exit 0. `npm test`'s summary pass count is 5 higher than on `main`.

Then commit with the message under "Git workflow". `git status --short` before the commit lists only `plugins/groundwork/test/report-vocabulary.test.mjs` (and `plans/README.md` if you update the row now).

## Test plan

This plan is the test. Its 5 cases:

1. Stylesheet classes equal the guide's listed classes. This catches a dead selector like `.caps`, or a listed class with no style.
2. Stylesheet `data-kind` values equal the guide's `data-kind` table.
3. Stylesheet `data-strength` values equal the guide's listed strengths.
4. Every class, kind and strength used in the guide's ` ```html ` examples is listed.
5. The guide's band unit and cap match both core-sample bands in the CSS. This catches `0.75rem` vs `0.7rem`.

Step 2 shows cases 1 and 5 fail on the drift plan 030 fixed. Cases 2-4 pass on today's files; they guard future edits.

## Done criteria

ALL must hold:

- [ ] `plugins/groundwork/test/report-vocabulary.test.mjs` exists, matching Step 1
- [ ] `node --test plugins/groundwork/test/report-vocabulary.test.mjs` → `ℹ pass 5`, `ℹ fail 0`
- [ ] Step 2's broken copy → `ℹ pass 3`, `ℹ fail 2`
- [ ] `npx eslint plugins/groundwork/test` exits 0
- [ ] `npx prettier --check plugins/groundwork/test` passes
- [ ] `npm run check` exits 0
- [ ] `git diff --stat main` shows only the new test file and `plans/README.md`
- [ ] `plans/README.md` status row for 039 updated

## STOP conditions

Stop and report back (do not improvise) if:

- The test fails on the live, unmodified `HTML-REPORT.md` and `report.html`. That is real drift. A person must decide whether the guide or the template is right. Do not edit either file, and do not loosen the test.
- The excerpts in "Current state" do not match the live files, e.g. the guide's tables moved into another format the regexes cannot read.
- `npm run check` fails in a plugin other than groundwork. Report it; do not fix other plugins.
- `claude plugin validate --strict` rejects the new `test/` folder.

## Maintenance notes

- Whoever edits `report.html` or `HTML-REPORT.md` next: a new class or `data-kind` must go into both files in the same commit, or `npm test` fails. That is the point of the test.
- The test depends on the guide's table shape (rows starting with `|`, values in backticks) and on the exact sentence "scales at `<n>rem` per count, capped at <n>". Rewording that sentence breaks test 5 with a `TypeError` on destructuring `null`. Update the regex in the same commit.
- Not covered: `id="top-recommendation"`, and Mermaid `classDef` tokens such as `var(--surface-deep)` in the guide's flowchart example. Both were judged low drift risk. Extend the test if either drifts.
- `[data-mermaid='loading']` is deliberately ignored: the template's script sets it, not authors.
