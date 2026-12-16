# DevFlow Core

Follow [AGENTS.md](AGENTS.md) as the portable startup contract.

For development work, load the `devflow-core` skill from the skill root named in `AGENTS.md`, then its shared `core-methods.md` reference. Load only the selected lifecycle reference for DevFlow lifecycle work; load matching external skills through the host when their triggers match the current work. Claude-specific SessionStart context may remind the agent of this entry, but never replaces the owner skill.

Core applies this precedence: explicit independent review -> investigation/pure inquiry -> approved scope -> risk gate. Clear existing-feature changes with local impact, reversibility, one plausible path, no security/data-loss/permission/contract risk, and quick proof may go to `devflow-cut` without Brainstorm at Depth C, then Build; Cut and Prove remain required. Unapproved edits never use Fast except through the Small-fix gate: an explicit, local, reversible fix with a post-diagnosis declared budget, no protected surface, and one-command proof, which skips Cut and proves at `narrow` only with `devflow-smallfix.js` `NARROW_OK`; otherwise `standard`. Ambiguous or materially risky creative work goes to `devflow-brainstorm` before implementation. After request confirmation, the user selects A/B/C: named success edges proceed directly while non-unique artifacts return to Core. Keywords alone never choose a route.

Use `devflow-adversarial` or `devflow-find-fault` directly only for their explicitly requested independent reviews. Completion requires `devflow-prove` evidence and its adversarial review.

Two entries exist. A `Direct` session faces the owner and keeps every STOP above. A `Dispatched` session is a coordinator ticket (MOSS/Orca dispatcher) whose granted scope, exclusions, acceptance, and evidence are the contract: skip Brainstorm, Spec, Plan approval, and A/B/C, run Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record with unchanged proof tiers, and return open decisions, unauthorized protected surfaces, scope drift, and blocked or failed proofs to the dispatcher instead of the owner. Details: `skills/devflow-core/references/dispatched-work.md`.
