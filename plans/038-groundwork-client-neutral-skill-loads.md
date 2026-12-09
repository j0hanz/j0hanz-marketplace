# Plan 038: Groundwork skills load each other on every client, not only where a Skill tool exists

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report. Do not improvise. When done, update the status row for this plan
> in `plans/README.md`, unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat 4d16882..HEAD -- plugins/groundwork/skills/grill-with-docs/SKILL.md plugins/groundwork/skills/grilling/SKILL.md plugins/groundwork/skills/improve-codebase-architecture/SKILL.md plugins/groundwork/skills/prototype/SKILL.md plugins/groundwork/skills/research/SKILL.md`
> If any of these files changed since this plan was written, compare the
> "Current state" excerpts against the live files before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: commit `4d16882`, 2026-12-09

## Why this matters

The `groundwork` plugin ships to three clients: Claude Code, GitHub Copilot CLI and Antigravity CLI (it carries `plugins/groundwork/.antigravity-plugin/plugin.json`). Its skills chain into each other with the sentence "Call Skill tool with `groundwork:<name>`", in 8 places. Antigravity has no Skill tool. A live probe recorded in `plans/014-antigravity-cli-support.md` (Phase 0, run 4) found: "There is no skill tool: the model read the SKILL.md with `read_file`". So on Antigravity, every chained step tells the model to call a tool that does not exist and gives it no file to read instead. The skill `grill-with-docs` consists of nothing but that instruction. After this plan, each chained step says "Load skill `groundwork:<name>`" and links the target `SKILL.md` by relative path. A client with a Skill tool uses the tool; a client without one reads the linked file. The same wording works on all three clients.

## Current state

All files are under `plugins/groundwork/skills/`. Each `SKILL.md` is a skill. Its body is terse, article-free prose; keep that style.

The 8 lines to change (line numbers as of `4d16882`):

`grill-with-docs/SKILL.md:7` (the whole body of the skill):

```text
Call Skill tool twice: `groundwork:grilling`, `groundwork:domain-modeling`.
```

`grilling/SKILL.md:30` (one long line; only the middle sentence changes):

```text
Finding _facts_ is your job, never user's: don't ask user for anything you could look up. Quick fact (one file, one search, one command)? Look it up yourself. Longer reading (docs, several sources, unfamiliar code)? Call Skill tool with `groundwork:research` so it reads in background. Don't block: running research = unsettled prerequisite, so only questions downstream of it wait for its report; ask rest of frontier now. _Decisions_ are user's: put each to them, wait.
```

`improve-codebase-architecture/SKILL.md:13`:

```text
- Call Skill tool with `groundwork:codebase-design` for architecture vocabulary (**module**, **interface**, **depth**, **seam**, **adapter**, **leverage**, **locality**) and principles (deletion test, "the interface is the test surface", "one adapter = hypothetical seam, two = real"). Use these terms exactly in every suggestion. No drift into "component," "service," "API," "boundary."
```

`improve-codebase-architecture/SKILL.md:64`:

```text
User picks candidate → call Skill tool with `groundwork:grilling` to walk decision tree together: constraints, dependencies, shape of deepened module, what sits behind seam, what tests survive.
```

`improve-codebase-architecture/SKILL.md:66`:

```text
Side effects happen inline as decisions crystallize. Call Skill tool with `groundwork:domain-modeling` to keep domain model current:
```

`improve-codebase-architecture/SKILL.md:71`:

```text
- **Want to explore alternative interfaces for the deepened module?** Call Skill tool with `groundwork:codebase-design`, use its design-it-twice parallel sub-agent pattern.
```

`prototype/SKILL.md:38`:

```text
3. Decision with load-bearing reason future readers would re-litigate? Call Skill tool with `groundwork:domain-modeling`, offer ADR. New domain terms surfaced? Same skill, update `GLOSSARY.md`.
```

`research/SKILL.md:18`:

```text
- New or sharpened term? Call Skill tool with `groundwork:domain-modeling`: update `GLOSSARY.md`.
```

Conventions that apply:

- A relative link from one skill folder to a sibling skill folder is already used in this repo and passes the linter: `plugins/css/skills/css-audit/SKILL.md:60` links `[`SKILL.md`](../motion-craft/SKILL.md)`. The linter (`scripts/skill-lint.mjs`, `lintPlugin`) resolves every Markdown link that is not inside inline code. It reports a link that does not resolve or that leaves the plugin folder.
- The linter also checks every `groundwork:<name>` token names a skill in this plugin. Keep the `groundwork:<name>` tokens; they must still resolve.
- Each plugin stands alone: a link must stay inside `plugins/groundwork/`.
- Releases are separate: do not change `version` in either manifest (`.claude-plugin/plugin.json`, `.antigravity-plugin/plugin.json`).

## Commands you will need

Run all commands from the repo root `C:\j0hanz-marketplace` in Git Bash.

| Purpose                       | Command                                                                                                                              | Expected on success             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------- |
| Old wording gone              | `grep -rn "Skill tool" plugins/groundwork`                                                                                           | no output, exit 1               |
| New wording count             | `grep -rn "oad skill .groundwork:" plugins/groundwork \| wc -l`                                                                      | `7`                             |
| Skill lint, warnings included | `node -e "import('./scripts/skill-lint.mjs').then(m=>console.log(JSON.stringify(m.lintPlugin('plugins/groundwork','groundwork'))))"` | `[]`                            |
| Plugin validate               | `claude plugin validate ./plugins/groundwork --strict`                                                                               | ends with `✔ Validation passed` |
| Pre-merge gate                | `npm run check`                                                                                                                      | exit 0                          |

## Scope

**In scope** (the only files you should modify):

- `plugins/groundwork/skills/grill-with-docs/SKILL.md`
- `plugins/groundwork/skills/grilling/SKILL.md`
- `plugins/groundwork/skills/improve-codebase-architecture/SKILL.md`
- `plugins/groundwork/skills/prototype/SKILL.md`
- `plugins/groundwork/skills/research/SKILL.md`
- `plans/README.md` (status row for 038 only)

**Out of scope** (do NOT touch, even though they look related):

- Any frontmatter (`name`, `description`, `disable-model-invocation`). This plan changes body text only.
- `grilling/SKILL.md:32`, "Offer to answer it with `groundwork:prototype`". That line names a skill but does not say "Skill tool", so it does not have the problem this plan fixes.
- `grilling/SKILL.md:10`, the `AskUserQuestion` / `ask_user` line. A different tool.
- Any other plugin, including `plugins/workbench/`, which has skills with the same names. Each plugin stands alone.
- Both manifests' `version`, `.claude-plugin/marketplace.json`, `README.md`.

## Git workflow

- Branch: `groundwork/plan-038-skill-loads`
- One commit. Message, conventional style as in `git log` (e.g. `fix(groundwork): keep architecture report diagrams readable`):
  `fix(groundwork): load chained skills on clients without a Skill tool`
- Do NOT push or open a PR unless the operator instructed it.

## Steps

### Step 1: Replace the 8 sentences

Make exactly these replacements. Change only the quoted text; leave the rest of each line as it is.

| File:line                                   | Replace                                                                                                    | With                                                                                                                                                                        |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grill-with-docs/SKILL.md:7`                | the whole line                                                                                             | ``Load two skills, follow both at once: `groundwork:grilling` ([SKILL.md](../grilling/SKILL.md)), `groundwork:domain-modeling` ([SKILL.md](../domain-modeling/SKILL.md)).`` |
| `grilling/SKILL.md:30`                      | ``Call Skill tool with `groundwork:research` so it reads in background.``                                  | ``Load skill `groundwork:research` ([SKILL.md](../research/SKILL.md)) so it reads in background.``                                                                          |
| `improve-codebase-architecture/SKILL.md:13` | ``- Call Skill tool with `groundwork:codebase-design` for``                                                | ``- Load skill `groundwork:codebase-design` ([SKILL.md](../codebase-design/SKILL.md)) for``                                                                                 |
| `improve-codebase-architecture/SKILL.md:64` | ``call Skill tool with `groundwork:grilling` to walk``                                                     | ``load skill `groundwork:grilling` ([SKILL.md](../grilling/SKILL.md)) to walk``                                                                                             |
| `improve-codebase-architecture/SKILL.md:66` | ``Call Skill tool with `groundwork:domain-modeling` to keep``                                              | ``Load skill `groundwork:domain-modeling` ([SKILL.md](../domain-modeling/SKILL.md)) to keep``                                                                               |
| `improve-codebase-architecture/SKILL.md:71` | ``Call Skill tool with `groundwork:codebase-design`, use its design-it-twice parallel sub-agent pattern.`` | ``Load skill `groundwork:codebase-design`, use its design-it-twice parallel sub-agent pattern ([DESIGN-IT-TWICE.md](../codebase-design/DESIGN-IT-TWICE.md)).``              |
| `prototype/SKILL.md:38`                     | ``Call Skill tool with `groundwork:domain-modeling`, offer ADR.``                                          | ``Load skill `groundwork:domain-modeling` ([SKILL.md](../domain-modeling/SKILL.md)), offer ADR.``                                                                           |
| `research/SKILL.md:18`                      | ``Call Skill tool with `groundwork:domain-modeling`: update``                                              | ``Load skill `groundwork:domain-modeling` ([SKILL.md](../domain-modeling/SKILL.md)): update``                                                                               |

The outer double backticks in the table are Markdown quoting for this plan only. Write the text between them. Each link must sit outside inline code: the linter skips links inside backticks, and an Antigravity model needs a real link to follow.

**Verify**:

- `grep -rn "Skill tool" plugins/groundwork` → no output (exit 1).
- `grep -rn "oad skill .groundwork:" plugins/groundwork | wc -l` → `7`: `grilling` 1, `improve-codebase-architecture` 4, `prototype` 1, `research` 1. `grill-with-docs` reads "Load two skills", so it is checked separately:
- `grep -c "](../grilling/SKILL.md)" plugins/groundwork/skills/grill-with-docs/SKILL.md` → `1`
- `grep -c "](../domain-modeling/SKILL.md)" plugins/groundwork/skills/grill-with-docs/SKILL.md` → `1`

### Step 2: Lint and validate

**Verify**:

- `node -e "import('./scripts/skill-lint.mjs').then(m=>console.log(JSON.stringify(m.lintPlugin('plugins/groundwork','groundwork'))))"` → `[]`. A `link` entry means a path is wrong; a `skill-name` entry means a `groundwork:<name>` token was mistyped.
- `claude plugin validate ./plugins/groundwork --strict` → last line `✔ Validation passed`.
- `npx prettier --check plugins/groundwork` → `All matched files use Prettier code style!`

### Step 3: Full gate and commit

**Verify**: `npm run check` → exit 0. Then `git status --short` lists only the 5 in-scope `SKILL.md` files (plus `plans/README.md` if you update the row now). Commit with the message under "Git workflow".

## Test plan

No automated test: these files are prose that a model reads. The linter run in Step 2 is the check. It proves every new link resolves inside the plugin and every `groundwork:<name>` token names a real skill.

Manual check, optional, only if the operator has Antigravity CLI (`agy`) installed and signed in: install the plugin from this branch, start a session, type "grill me on <any small plan>", and ask a question that needs reading. The model should open `research/SKILL.md` instead of looking for a Skill tool. Record the result in the status row. Skip this check if `agy` is not available. Do not install or sign in to anything to make it available.

## Done criteria

ALL must hold:

- [ ] `grep -rn "Skill tool" plugins/groundwork` prints nothing
- [ ] `grep -rn "oad skill .groundwork:" plugins/groundwork | wc -l` prints `7`
- [ ] `grill-with-docs/SKILL.md` links `../grilling/SKILL.md` and `../domain-modeling/SKILL.md`
- [ ] The skill-lint command prints `[]`
- [ ] `claude plugin validate ./plugins/groundwork --strict` passes
- [ ] `npm run check` exits 0
- [ ] `git diff --stat main` shows only the 5 in-scope `SKILL.md` files and `plans/README.md`
- [ ] No frontmatter line changed: `git diff main -- plugins/groundwork | grep -E "^[-+](name|description|disable-model-invocation):"` prints nothing
- [ ] `plans/README.md` status row for 038 updated

## STOP conditions

Stop and report back (do not improvise) if:

- Any of the 8 excerpts in "Current state" does not match the live line, or a ninth "Skill tool" sentence exists in `plugins/groundwork`.
- The skill-lint command reports a problem you cannot clear by correcting a path or a name typo.
- `npm run check` fails in a plugin other than groundwork. Report the failure; do not fix other plugins.
- You find that Claude Code or Copilot needs the exact words "Skill tool" to load a skill. Example: the operator's manual test shows the skill no longer loads on Claude Code. Report it; do not revert on your own.

## Maintenance notes

- The new convention for this plugin: a chained step reads "Load skill `groundwork:<name>` ([SKILL.md](../<name>/SKILL.md))". New skills that chain into others should follow it.
- On Claude Code the model may now read the linked file with its Read tool instead of calling the Skill tool. The content it gets is the same. A reviewer should accept either behaviour.
- `grilling/SKILL.md:32` ("Offer to answer it with `groundwork:prototype`") was left without a link on purpose: it is an offer, not a load. Add a link there if an Antigravity session shows the model cannot find the prototype skill.
- The premise comes from one probe in plan 014, run 4. It has not been tested against this exact wording on Antigravity. The manual check in "Test plan" is the cheapest confirmation.
