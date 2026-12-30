# DevFlow Hybrid Skill Call Diagram

```mermaid
graph TD
    CORE["devflow-core<br/>entry + non-unique routing"]
    BRAIN["devflow-brainstorm<br/>clarify + user-selected A/B/C"]
    SPEC["devflow-spec"]
    CUT["devflow-cut"]
    PLAN["devflow-plan"]
    BUILD["devflow-build"]
    PROVE["devflow-prove"]
    PUA["devflow-pua"]
    LEARN["devflow-learn"]
    EXT["External Skills"]

    CORE -->|"risk gate: Brainstorm when ambiguous/material"| BRAIN
    CORE -->|"Fast Small-fix: fix then narrow proof"| PROVE
    CORE -->|"Dispatched ticket: approved scope, skip Brainstorm"| CUT
    CORE -->|"skip Brainstorm Design-lite Depth C"| CUT
    BRAIN -->|"A confirmed"| SPEC
    BRAIN -->|"B/C confirmed"| CUT
    SPEC -->|"A approved"| CUT
    CUT -->|"A/B CUT_PASS"| PLAN
    CUT -->|"C CUT_PASS"| BUILD
    PLAN -->|"A/B approved"| BUILD
    BUILD -->|"implementation complete"| PROVE
    PROVE -->|"PASS"| LEARN

    CUT -->|"CUT_REDUCE/REUSE/BLOCKED"| CORE
    PLAN -->|"scope drift"| CORE
    BUILD -->|"BUILD_BLOCKED"| CORE
    PROVE -->|"FAIL/BLOCKED"| CORE
    PUA -->|"recovery facts"| CORE
    CORE -->|"recovery"| PUA
    EXT -.->|"load relevant expertise before design"| SPEC
    EXT -.->|"inform feasibility and trade-offs"| BRAIN
    EXT -.->|"load before scope and reuse decisions"| CUT
    EXT -.->|"load before drafting tasks"| PLAN
    EXT -.->|"load declarations and new task matches"| BUILD
```

## Runtime Chain

```text
Core handles entry and artifact states without one determined successor. It evaluates explicit review, inquiry, approved scope, then risk before selecting an owner; keywords alone do not route work. Clear low-risk existing behavior may skip Brainstorm only when goal, path, impact, reversibility, risk, and proof are all small. Fast Small-fix success: Sense -> Diagnose -> Fix -> Prove (narrow). Skip-Brainstorm Design-lite success: Cut -> Build -> Prove. Unapproved edits never use Fast except through the Small-fix gate. A Small-fix skips Cut and Plan; any gate miss promotes to Design-lite or Build. Cut and Prove still remain required for Design-lite and Build.
Brainstorm confirms intent, then the user selects A/B/C.
A: Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove.
B: Brainstorm -> Cut -> Plan -> Build -> Prove.
C: Brainstorm -> Cut -> Build -> Prove.
Dispatched coordinator ticket: Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record, no Brainstorm or A/B/C; returns go to the dispatcher.
CUT_REDUCE, CUT_REUSE, CUT_BLOCKED, scope drift, BUILD_BLOCKED,
Proof FAIL/BLOCKED, and PUA recovery return facts to Core.
```

## Short Rules

- Brainstorm may combine the echo-back, findings, and A/B/C approval for a clear ordinary request. Explicit grill and materially unsettled requests keep separate echo-back confirmation.
- Users select A/B/C. Brainstorm never infers a depth.
- A dispatched ticket replaces selection: its granted scope, exclusions, and acceptance are the contract, and open decisions return to the dispatcher.
- Spec, Cut, Plan, and Build follow only the direct success edges shown above.
- External Skills: Brainstorm, Spec, Cut, Plan, and Build load matching skills before the relevant work. Plan carries Cut's declarations and new planning matches. Build checks for new matches even if the plan has no declaration. Results travel with the single Prove handoff. A loaded skill without a result is 已加载.
- Build records and verifies evidence-backed local plan adjustments inside the approved boundary. Material drift and failures that persist after focused correction return to Core.
- Core decides every non-unique, blocked, failed, recovery, or changed-intent transition.
- Any completion claim enters Prove. PASS enters Learn; FAIL or BLOCKED returns facts to Core.
- Prove selects `narrow`, `standard`, or `full`; the simplify pass (`simplify-pass.md`) runs on standard/full code changes before their reviews, and applied simplifications make earlier evidence stale and require a re-run.
- Only after a verified feature implementation with source-behavior or interface-contract change may Learn hand off to `devflow-docs-followup` for an optional documentation inquiry.
- Independent adversarial and find-fault reviews remain outside the lifecycle.
