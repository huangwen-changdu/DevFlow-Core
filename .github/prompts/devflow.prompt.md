---
description: "Run a DevFlow Core route for a development request."
name: "DevFlow"
argument-hint: "Describe the request or paste a plan or diff"
agent: "agent"
---

Read `AGENTS.md`, load its `devflow-core` skill from the skill root, and select Problem, Fast, Design-lite, Design, Build, or Recovery from current facts. Apply Core's risk gate: a Fast Small-fix (explicit, local, reversible, post-diagnosis declared budget, no protected surface, one-command proof) skips Cut and proves at `narrow` only with `devflow-smallfix.js` `NARROW_OK`; otherwise `standard`, and any miss promotes. Clear local reversible existing-feature changes may enter Cut directly; ambiguous or materially risky creative work selects `devflow-brainstorm` for a `Confirmed request` and user-selected A/B/C. Pure Q&A, lookup, verification, investigation-only reports, and already approved changes are exceptions.

Core owns non-unique next-step selection. Direct successes are A: Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove, B: Brainstorm -> Cut -> Plan -> Build -> Prove, and C: Brainstorm -> Cut -> Build -> Prove. Other artifacts return to Core. A `Dispatched` coordinator ticket is approved scope: skip Brainstorm, Spec, Plan approval, and A/B/C and run Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record with the proof tiers unchanged, returning open decisions to the dispatcher. Explicit independent reviews use `devflow-adversarial` or `devflow-find-fault` without lifecycle handoff. Completion uses `devflow-prove` with fresh evidence and adversarial review.
