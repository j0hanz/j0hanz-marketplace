---
name: improve-codebase-architecture
description: Scan a codebase for deepening opportunities, present them as a visual HTML report, then grill through whichever one you pick.
disable-model-invocation: true
---

# Improve Codebase Architecture

Surface architectural friction, propose **deepening opportunities**: refactors turning shallow modules into deep ones. Aim: testability and AI-navigability.

Command _informed_ by project domain model, built on shared design vocabulary:

- Load skill `groundwork:codebase-design` ([SKILL.md](../codebase-design/SKILL.md)) for architecture vocabulary (**module**, **interface**, **depth**, **seam**, **adapter**, **leverage**, **locality**) and principles (deletion test, "the interface is the test surface", "one adapter = hypothetical seam, two = real"). Use these terms exactly in every suggestion.
- Domain language in `GLOSSARY.md` names good seams. ADRs in `docs/adr/` record decisions this command must not re-litigate.

## Process

### 1. Explore

**Scope before scan.** Deepening module pays off by easing future changes, so weight recently changed parts extra. Decide _where_ to look before looking:

- User named direction (module, subsystem, pain point)? Take it, skip inference below.
- Else list files touched by last 100 commits (`git log -n 100 --name-only --format=`): files that keep coming up = **hot spots**. Let those paths pull attention first. Changes scattered, no clear hot spot? Widen net to whole repo.

Read domain glossary (`GLOSSARY.md`) and any ADRs in touched area first.

Then spawn sub-agent to walk every path in scope: hot spots, named direction, or whole repo when net widened. No rigid heuristics; explore organically, note where friction felt:

- Where does understanding one concept require bouncing between many small modules?
- Where are modules **shallow**, interface nearly as complex as implementation?
- Where were pure functions extracted just for testability, but real bugs hide in how they're called (no **locality**)?
- Where do tightly-coupled modules leak across seams?
- Which parts untested, or hard to test through current interface?

Apply **deletion test** to suspected shallow things: would deleting concentrate complexity, or just move it? "Yes, concentrates" = wanted signal.

Sub-agent returns one entry per candidate: files, friction in one sentence, deletion-test result, dependency category ([DEEPENING.md](../codebase-design/DEEPENING.md)). Keep candidates whose deletion test concentrates complexity. Explore done when every path in scope walked and each kept candidate carries all four fields.

### 2. Present candidates as an HTML report

Build report per [HTML-REPORT.md](HTML-REPORT.md): copy of [report.html](report.html) in OS temp dir, so nothing lands in repo; one card per kept candidate, top recommendation first. Open it for user, give absolute path.

**Use GLOSSARY.md vocabulary for the domain, and the `groundwork:codebase-design` vocabulary for the architecture.** If `GLOSSARY.md` defines "Order," say "the Order intake module," not "the FooBarHandler," not "the Order service."

**ADR conflicts**: candidate contradicts existing ADR? Surface only when friction real enough to warrant revisiting ADR. Mark clearly in card (e.g. warning callout: _"contradicts ADR-0007, but worth reopening because…"_). Don't list every theoretical refactor ADR forbids.

Do NOT propose interfaces yet. After file written, ask user: "Which of these would you like to explore?"

### 3. Grilling loop

User picks candidate → load skill `groundwork:grilling` ([SKILL.md](../grilling/SKILL.md)) to walk decision tree together: constraints, dependencies, shape of deepened module, what sits behind seam, what tests survive.

Side effects happen inline as decisions crystallize. Load skill `groundwork:domain-modeling` ([SKILL.md](../domain-modeling/SKILL.md)) to keep domain model current:

- **Naming a deepened module after a concept not in `GLOSSARY.md`?** Add term to `GLOSSARY.md`.
- **Sharpening a fuzzy term during the conversation?** Update `GLOSSARY.md` right there.
- **User rejects the candidate with a load-bearing reason?** Offer ADR, framed as: _"Want me to record this as an ADR so future architecture reviews don't re-suggest it?"_ Offer only when future explorer would actually need reason to avoid re-suggesting. Skip ephemeral reasons ("not worth it right now") and self-evident ones.
- **Want to explore alternative interfaces for the deepened module?** Load skill `groundwork:codebase-design`, use its design-it-twice parallel sub-agent pattern ([DESIGN-IT-TWICE.md](../codebase-design/DESIGN-IT-TWICE.md)).
