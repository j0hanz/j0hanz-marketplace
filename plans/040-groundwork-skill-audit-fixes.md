# Plan 040: Groundwork skills keep one source per rule and say when each step is done

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Executor instructions**: Follow this plan task by task. Run every verification command and confirm the expected result before moving on. If anything in "STOP conditions" occurs, stop and report. Do not improvise. When done, update the status row for this plan in `plans/README.md`, unless a reviewer dispatched you and told you they maintain the index.
>
> **Drift check (run first)**: `git diff --stat 0818269..HEAD -- plugins/groundwork`
> If any file changed since this plan was written, check every "Replace" text below still occurs exactly once in the live file before editing; a miss is a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: docs (skill content)
- **Planned at**: commit `0818269`, 2026-12-09

**Goal:** Apply the 13 findings of the 2026-12-09 `writing-for-agents` audit of `plugins/groundwork/skills/`: remove duplicated rules that already drifted, fix two contradictions, and give two open-ended steps a completion criterion.

**Architecture:** Prose edits only, one task per skill folder, one commit per task. Every edit is an exact replace or a delete of a named block. Every "Replace" text below was dry-run against `0818269` and matches exactly once.

**Spec:** the audit findings, restated in "Findings" below.

## Findings (the spec)

Paths under `plugins/groundwork/skills/`. Line numbers as of `0818269`.

| #   | Finding                                                                                                                                                                          | Task    |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1   | `improve-codebase-architecture/SKILL.md:43-52` restates the card spec in `HTML-REPORT.md:92-100`, and the two disagree (Benefits vs Wins, no dependency badge, different order). | 2       |
| 2   | `prototype/UI.md:73` hard-codes `/prototype/<name>`, contradicting `UI.md:28` and `prototype/SKILL.md:27` ("no new top-level structure").                                        | 4       |
| 3   | `improve-codebase-architecture/SKILL.md:23-35`: "good stretch" of history is unbounded; sub-agent return shape and Explore's completion criterion are missing.                   | 2       |
| 4   | `research/SKILL.md:8-12`: no brief for the cold background agent, no completion criterion, "somewhere sensible" is fuzzy.                                                        | 5       |
| 5   | ADR gate written twice (`domain-modeling/SKILL.md:68-74`, `ADR-FORMAT.md:29-37`); "create lazily" written 4 times.                                                               | 3, 2    |
| 6   | Single vs multi-context layout written twice (`domain-modeling/SKILL.md:10-40`, `GLOSSARY-FORMAT.md:32-60`).                                                                     | 3       |
| 7   | `codebase-design/SKILL.md:67-109` is generic testability advice plus restatements of the glossary; `DEEPENING.md:29-30,35` restates `SKILL.md:62-65`.                            | 1       |
| 8   | Banned-term list written 3 times; `HTML-REPORT.md:7` calls "layer" glossary vocabulary while `:229` bans it; "leak" is used everywhere but not defined.                          | 1, 2    |
| 9   | `LOGIC.md:60-67` and `UI.md:107-110` anti-patterns restate positive rules as prohibitions.                                                                                       | 4       |
| 10  | `LOGIC.md:7-14`, `UI.md:5-12` re-run the branch choice `prototype/SKILL.md:12-17` already made; `UI.md` says "prefer A" 4 times.                                                 | 4       |
| 11  | Dead description triggers: `codebase-design` "when another skill needs…", `grilling` "any 'grill' trigger phrase"; `prototype` description lacks the word "prototype".           | 1, 6, 4 |
| 12  | `improve-codebase-architecture/SKILL.md:20` misapplies "YAGNI"; `:39` caches temp-dir and open commands per OS.                                                                  | 2       |
| 13  | `prototype/SKILL.md:27` "file or route name" does not fit sub-shape A, which reuses the real route.                                                                              | 4       |

## Global Constraints

- Edit only `plugins/groundwork/skills/**` and `plans/README.md`.
- Do not change `version` in `.claude-plugin/plugin.json` or `.antigravity-plugin/plugin.json`. Releases are separate (`/version-bump`).
- Frontmatter: only the 3 `description` lines named in Tasks 1, 4, 6 change. `name` and `disable-model-invocation` stay.
- A `description` containing `:` must be quoted (strict YAML). None of the new ones contains `:`.
- Model-invoked descriptions stay at or under 40 words (`BUDGET` in `scripts/skill-lint.mjs`).
- Keep the house style: terse, article-free prose, as in the surrounding lines.
- Links stay inside `plugins/groundwork/`. Keep every `groundwork:<name>` token; the linter checks each names a real skill.
- Leave `plugins/workbench/` alone even where it ships skills with the same names. Each plugin stands alone.
- Apply edits by matching the quoted text, not by line number: earlier edits in a file shift later lines.

## Review Focus

1. **Dangling references after a delete.** `improve-codebase-architecture/SKILL.md:13` names three principles ("deletion test", "the interface is the test surface", "one adapter = hypothetical seam"). They must still exist in `codebase-design/SKILL.md`. Check in Task 1, Step 3.
2. **Report guide test.** `test/report-vocabulary.test.mjs` parses `HTML-REPORT.md` tables, `html` fences and the "scales at … capped at" sentence. Task 2 must not touch those. Check in Task 2, Step 3.
3. **Prettier reflow.** Deleting a block can leave a double blank line or a list without a trailing blank line; `format:check` fails on it. Every task runs `npx prettier --check`.
4. **Lost unique content.** Three deleted blocks hold one unique rule each, which this plan moves, not drops: GLOSSARY-FORMAT's "Unclear → ask" (to `domain-modeling/SKILL.md`), UI's shared-layout and stub-mutation rules (to `UI.md` step 2), the Ousterhout ratio (to the **Depth** entry). Each task greps for its moved line.
5. **Description triggers.** A shorter description must still fire on its remaining branches. Manual check only (Test plan).

## Commands you will need

Run from repo root `C:\j0hanz-marketplace` in Git Bash.

| Purpose        | Command                                                                                                                              | Expected on success                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| Skill lint     | `node -e "import('./scripts/skill-lint.mjs').then(m=>console.log(JSON.stringify(m.lintPlugin('plugins/groundwork','groundwork'))))"` | `[]`                                         |
| Format         | `npx prettier --check plugins/groundwork`                                                                                            | `All matched files use Prettier code style!` |
| Plugin tests   | `node --test plugins/groundwork/test/report-vocabulary.test.mjs`                                                                     | `# fail 0`                                   |
| Validate       | `claude plugin validate ./plugins/groundwork --strict`                                                                               | ends with `✔ Validation passed`              |
| Pre-merge gate | `npm run check`                                                                                                                      | exit 0                                       |

Call the first three together "the task gate" below.

## Git workflow

- Branch: `groundwork/plan-040-skill-audit-fixes`
- One commit per task, messages given in each task. Do NOT push or open a PR unless the operator says so.

---

### Task 1: codebase-design glossary owns the vocabulary

**Files:**

- Modify: `plugins/groundwork/skills/codebase-design/SKILL.md`
- Modify: `plugins/groundwork/skills/codebase-design/DEEPENING.md`

**Interfaces:**

- Produces: glossary entry `**Leak**` and `wrapper` in Module's _Avoid_. Task 2 relies on both.

- [ ] **Step 1: Replace in `SKILL.md`**

| Replace                                                                                               | With                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `making code more testable or AI-navigable, or when another skill needs the deep-module vocabulary.`  | `or making code more testable or AI-navigable.`                                                                                                                           |
| `Use terms exactly: no "component," "service," "API," "boundary." Consistent language = whole point.` | `Use terms exactly; each term's _Avoid_ names words it replaces. Consistent language = whole point.`                                                                      |
| `_Avoid_: unit, component, service.`                                                                  | `_Avoid_: unit, component, service, wrapper.`                                                                                                                             |
| `**shallow** when interface nearly as complex as implementation.`                                     | `**shallow** when interface nearly as complex as implementation. Not ratio of implementation-lines to interface-lines (Ousterhout): that rewards padding implementation.` |

After the **Locality** paragraph (ends `Fix once, fixed everywhere.`), add a blank line and:

```text
**Leak**: implementation detail or dependency crossing seam that interface should hide, so callers must know module's inside to use it.
```

Delete from the heading `## Designing for testability` through the line `- **"Boundary"**: overloaded with DDD's bounded context. Say **seam** or **interface**.` and the blank line after it. `## Going deeper` and its two bullets stay.

- [ ] **Step 2: Edit `DEEPENING.md`**

Replace the two bullets under `## Seam discipline` (they start `- **One adapter = hypothetical seam.` and `- **Internal seams vs external seams.**`) with:

```text
Apply seam principles in [SKILL.md](SKILL.md): port only where two adapters justified (typically production + test). Keep internal seams private even when own tests use them.
```

Replace `- Write new tests at deepened module's interface. **Interface is test surface**.` with `- Write new tests at deepened module's interface.`

- [ ] **Step 3: Verify**

- `grep -cE "## (Designing for testability|Relationships|Rejected framings)" plugins/groundwork/skills/codebase-design/SKILL.md` → `0`
- `grep -c "^\*\*Leak\*\*:" plugins/groundwork/skills/codebase-design/SKILL.md` → `1`
- `grep -c "Ousterhout" plugins/groundwork/skills/codebase-design/SKILL.md` → `1`
- `grep -cE "The deletion test|The interface is the test surface|One adapter means a hypothetical seam" plugins/groundwork/skills/codebase-design/SKILL.md` → `3`
- The task gate passes.

- [ ] **Step 4: Commit**

```bash
git add plugins/groundwork/skills/codebase-design
git commit -m "refactor(groundwork): keep codebase-design vocabulary in its glossary alone"
```

---

### Task 2: architecture review defers to its report guide and bounds Explore

**Files:**

- Modify: `plugins/groundwork/skills/improve-codebase-architecture/SKILL.md`
- Modify: `plugins/groundwork/skills/improve-codebase-architecture/HTML-REPORT.md`

**Interfaces:**

- Consumes: `**Leak**` glossary entry and Module's `wrapper` _Avoid_ from Task 1.
- Produces: the explorer's four fields (files, friction, deletion-test result, dependency category). The badge row in `HTML-REPORT.md` needs the dependency category.

- [ ] **Step 1: Replace in `SKILL.md`**

| Replace                                                                                                                                                                                                              | With                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ` Use these terms exactly in every suggestion. No drift into "component," "service," "API," "boundary."`                                                                                                             | ` Use these terms exactly in every suggestion.`                                                                                                                                                                                             |
| `**Scope before scan: YAGNI.**`                                                                                                                                                                                      | `**Scope before scan.**`                                                                                                                                                                                                                    |
| ``- Else walk back good stretch of commit history (`git log --oneline`) to find hot spots: files/areas that keep coming up. Let those paths pull attention first. Changes scattered, no clear hot spot? Widen net.`` | ``- Else list files touched by last 100 commits (`git log -n 100 --name-only --format=`): files that keep coming up = **hot spots**. Let those paths pull attention first. Changes scattered, no clear hot spot? Widen net to whole repo.`` |
| `Then spawn sub-agent to walk codebase.`                                                                                                                                                                             | `Then spawn sub-agent to walk every hot-spot path (or named direction).`                                                                                                                                                                    |
| ` Create file lazily if missing.`                                                                                                                                                                                    | (empty: delete)                                                                                                                                                                                                                             |

The outer double backticks are quoting for this plan only.

After the deletion-test paragraph (ends `"Yes, concentrates" = wanted signal.`), add a blank line and:

```text
Sub-agent returns one entry per candidate: files, friction in one sentence, deletion-test result, dependency category ([DEEPENING.md](../codebase-design/DEEPENING.md)). Keep candidates whose deletion test concentrates complexity. Explore done when every hot-spot path walked and each kept candidate carries all four fields.
```

In `### 2. Present candidates as an HTML report`, replace everything from `Write self-contained HTML file to OS temp dir` through `Open report with **Top recommendation** in title block: which candidate to tackle first and why.` with:

```text
Build report per [HTML-REPORT.md](HTML-REPORT.md): copy of [report.html](report.html) in OS temp dir, so nothing lands in repo; one card per kept candidate, top recommendation first. Open it for user, give absolute path.
```

Delete the line `See [HTML-REPORT.md](HTML-REPORT.md) for filling template, markup vocabulary, diagram patterns.` and the blank line after it. The `**Use GLOSSARY.md vocabulary…**`, `**ADR conflicts**` and `Do NOT propose interfaces yet.` paragraphs stay.

- [ ] **Step 2: Replace in `HTML-REPORT.md`**

| Replace                                                            | With                                       |
| ------------------------------------------------------------------ | ------------------------------------------ |
| `**depth**, **seam**, **layer**, **leak**.`                        | `**depth**, **seam**, **leak**.`           |
| `seam, adapter, leverage, locality.` (the `**Use exactly:**` line) | `seam, adapter, leverage, locality, leak.` |

Delete the line starting `**Never substitute:**` and the blank line after it.

- [ ] **Step 3: Verify**

- `grep -cE "Benefits|Recommendation strength|YAGNI|good stretch|xdg-open" plugins/groundwork/skills/improve-codebase-architecture/SKILL.md` → `0`
- `grep -c "Explore done when" plugins/groundwork/skills/improve-codebase-architecture/SKILL.md` → `1`
- `grep -c "Never substitute" plugins/groundwork/skills/improve-codebase-architecture/HTML-REPORT.md` → `0`
- `grep -rn "lazily" plugins/groundwork/skills` → only `domain-modeling/` lines (Task 3 trims those to one).
- The task gate passes; the plugin test reports `# pass 5`, `# fail 0`.

- [ ] **Step 4: Commit**

```bash
git add plugins/groundwork/skills/improve-codebase-architecture
git commit -m "fix(groundwork): let the report guide alone define the architecture card"
```

---

### Task 3: domain-modeling states each rule once

**Files:**

- Modify: `plugins/groundwork/skills/domain-modeling/SKILL.md`
- Modify: `plugins/groundwork/skills/domain-modeling/ADR-FORMAT.md`
- Modify: `plugins/groundwork/skills/domain-modeling/GLOSSARY-FORMAT.md`

- [ ] **Step 1: Edit `SKILL.md`**

After the closing fence of the multi-context tree (the fence after `│       └── docs/adr/`), add a blank line and:

```text
Multiple contexts → infer which one current topic relates to. Unclear → ask.
```

Replace `Any of three missing → skip ADR. Use format in [ADR-FORMAT.md](./ADR-FORMAT.md).` with `Any of three missing → skip ADR. Format and examples of what qualifies: [ADR-FORMAT.md](./ADR-FORMAT.md).`

- [ ] **Step 2: Edit `ADR-FORMAT.md`**

- Delete the line ``Create `docs/adr/` lazily: only when first ADR needed.`` and the blank line after it.
- Delete from `## When to offer an ADR` through the line starting `Easy to reverse → skip` and the blank line after it.
- Replace `### What qualifies` with `## What qualifies`.

- [ ] **Step 3: Edit `GLOSSARY-FORMAT.md`**

Replace the block from `## Single vs multi-context repos` through ``**Multiple contexts:** `GLOSSARY-MAP.md` at repo root lists contexts, where they live, how they relate:`` with:

```text
## GLOSSARY-MAP.md

Multi-context repos: `GLOSSARY-MAP.md` at repo root lists contexts, where they live, how they relate:
```

Delete everything after the map template's closing fence, from `Skill infers which structure applies:` to end of file. The file ends with the closing fence and one newline.

- [ ] **Step 4: Verify**

- `grep -rc "Hard to reverse" plugins/groundwork/skills/domain-modeling` → `SKILL.md:1`, other files `:0`
- `grep -rn "lazily" plugins/groundwork/skills` → exactly one line, `domain-modeling/SKILL.md` (`Create files lazily: …`)
- `grep -c "Unclear → ask" plugins/groundwork/skills/domain-modeling/SKILL.md` → `1`
- The task gate passes.

- [ ] **Step 5: Commit**

```bash
git add plugins/groundwork/skills/domain-modeling
git commit -m "refactor(groundwork): state the ADR gate and context layout once"
```

---

### Task 4: prototype keeps branch choice in SKILL.md and rules in positive form

**Files:**

- Modify: `plugins/groundwork/skills/prototype/SKILL.md`
- Modify: `plugins/groundwork/skills/prototype/LOGIC.md`
- Modify: `plugins/groundwork/skills/prototype/UI.md`

- [ ] **Step 1: Replace in `SKILL.md`**

| Replace                                                                                                                                   | With                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `description: Use when the user wants to sanity-check whether a state model or logic feels right, or explore what a UI should look like.` | `description: Use when the user wants a throwaway prototype to sanity-check whether a state model or logic feels right, or to explore what a UI should look like.` |
| ``put `prototype` in file or route name.``                                                                                                | ``put `prototype` in every new file's name.``                                                                                                                      |

- [ ] **Step 2: Delete in `LOGIC.md`**

- From `## When this is the right shape` through `If question is "what should this look like," wrong branch. Use [UI.md](UI.md).` and the blank line after it.
- From `## Anti-patterns` to end of file, plus the blank line before the heading. The file ends with the `### 5. Capture the answer` paragraph and one newline.

- [ ] **Step 3: Edit `UI.md`**

- Delete from `Question about logic/state, not looks? Wrong branch. Use [LOGIC.md](LOGIC.md).` through `- Any time user would otherwise spend day picking between three vague mockups in head.` and the blank line after it (the whole `## When this is the right shape` section goes).
- Delete the sentence ` Default; pick unless specific reason not to.` (sub-shape A paragraph).
- Delete the paragraph `Before committing to B, sanity-check: really no existing page to embed in? Empty route hides design problems populated one exposes.` and the blank line after it.
- After the step 2 paragraph ending `Redo one with explicit "do not use a card grid" guidance.`, add a blank line and:

  ```text
  Variants may share small pieces (a `<Header>`); each owns its layout. Variant that needs to mutate points at a stub: question is look, not backend.
  ```

- Replace ``throwaway route under `/prototype/<name>` mounts same switcher.`` with `throwaway route from sub-shape B mounts same switcher.`
- Delete from `## Anti-patterns` to end of file, plus the blank line before the heading. The file ends with `Leftover variant components and switcher rot fast, confuse next reader.` and one newline.

- [ ] **Step 4: Verify**

- `grep -rcE "Anti-patterns|When this is the right shape|/prototype/<name>" plugins/groundwork/skills/prototype` → every file `:0`
- `grep -c "each owns its layout" plugins/groundwork/skills/prototype/UI.md` → `1`
- The task gate passes (the linter would flag a link left dangling by the deletes).

- [ ] **Step 5: Commit**

```bash
git add plugins/groundwork/skills/prototype
git commit -m "fix(groundwork): keep prototype routes inside the project's routing convention"
```

---

### Task 5: research briefs its agent and knows when it is done

**Files:**

- Modify: `plugins/groundwork/skills/research/SKILL.md`

- [ ] **Step 1: Replace the body above `## After the report lands`**

Replace everything from `Spin up **background agent**` through `3. Save where repo already keeps such notes; match existing convention. If none, put somewhere sensible, say where.` with:

```text
Spin up **background agent** for research, so you keep working while it reads.

Brief it with: question, what is already known, decision it unblocks, where to write. Its job:

1. Investigate question against **primary sources** (official docs, source code, specs, first-party APIs), not secondary write-up. Trace every claim to source that owns it.
2. Write findings to single Markdown file, cite each claim's source. Claim with no primary source → mark `unresolved`.
3. Save where repo already keeps such notes; match existing convention. None? Save to OS temp dir. Say where.

Research done when every part of question has cited primary-source answer or `unresolved` mark.
```

The `## After the report lands` section stays as it is.

- [ ] **Step 2: Verify**

- `grep -c "somewhere sensible" plugins/groundwork/skills/research/SKILL.md` → `0`
- `grep -c "Research done when" plugins/groundwork/skills/research/SKILL.md` → `1`
- The task gate passes.

- [ ] **Step 3: Commit**

```bash
git add plugins/groundwork/skills/research
git commit -m "fix(groundwork): give research a brief and a finish line"
```

---

### Task 6: grilling description drops a repeated trigger

**Files:**

- Modify: `plugins/groundwork/skills/grilling/SKILL.md:3`

- [ ] **Step 1: Replace** `stress-tested, asks to be grilled or interviewed about it, or uses any 'grill' trigger phrase.` with `stress-tested, or asks to be grilled or interviewed about it.`

- [ ] **Step 2: Verify** `grep -c "trigger phrase" plugins/groundwork/skills/grilling/SKILL.md` → `0`; the task gate passes.

- [ ] **Step 3: Commit**

```bash
git add plugins/groundwork/skills/grilling
git commit -m "refactor(groundwork): drop the repeated grill trigger"
```

---

### Task 7: full gate and status row

- [ ] **Step 1:** `claude plugin validate ./plugins/groundwork --strict` → `✔ Validation passed`.
- [ ] **Step 2:** `npm run check` → exit 0.
- [ ] **Step 3:** `git diff --stat main` lists only files under `plugins/groundwork/skills/` (12 files) and `plans/README.md`.
- [ ] **Step 4:** `git diff main -- plugins/groundwork | grep -E "^[-+](name|disable-model-invocation):"` prints nothing; `grep -E "^[-+]description:"` shows exactly 3 removed and 3 added lines (codebase-design, prototype, grilling).
- [ ] **Step 5:** Update plan 040's row in `plans/README.md`, then commit: `docs(plans): record plan 040 status`.

## Test plan

No automated test reads skill prose for meaning. The checks are: the linter (links resolve, `groundwork:` names exist, description budget), `report-vocabulary.test.mjs` (report guide vs template), prettier, and the per-task greps that prove each moved rule landed once.

Manual check, optional: in a Claude Code session with this branch loaded via `--plugin-dir ./plugins/groundwork`, type "grill me on <small plan>" and "prototype a layout for <page>". Each should load `grilling` and `prototype`. Record the result in the status row. Skip if the operator does not ask for it.

## Done criteria

ALL must hold:

- [ ] Every task's Verify step passes.
- [ ] Skill lint prints `[]`.
- [ ] `npm run check` exits 0.
- [ ] Only the 3 named `description` lines changed in frontmatter.
- [ ] No manifest `version` changed.
- [ ] `plans/README.md` row for 040 updated.

## STOP conditions

Stop and report back (do not improvise) if:

- A "Replace" text does not occur exactly once in the live file.
- The linter reports a problem you cannot clear by fixing a path you edited.
- `report-vocabulary.test.mjs` fails after Task 2. The guide and template have drifted; a person decides which is right.
- `npm run check` fails in a plugin other than groundwork. Report it; do not fix other plugins.

## Maintenance notes

- `codebase-design/SKILL.md` glossary is now the only home for banned synonyms (each entry's _Avoid_). Add a new banned word there, not in the report guide.
- `HTML-REPORT.md` is now the only home for the candidate card. Change the card there; `improve-codebase-architecture/SKILL.md` only points to it.
- The research save location (repo convention, else OS temp dir) matches the architecture report, which also keeps the repo clean.
- Not changed on purpose: `prototype/SKILL.md:28` still lists open commands per OS (not in the audit); `domain-modeling/SKILL.md:64` glossary prohibition (not in the audit).
- No subagent pressure test was run for these wording changes. They remove duplicates and add criteria; they add no new behaviour rule.
