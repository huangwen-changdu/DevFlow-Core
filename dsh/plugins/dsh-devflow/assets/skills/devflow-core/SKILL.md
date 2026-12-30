---
name: devflow-core
description: "Use when starting development work, routing Problem, Fast, Design-lite, Design, Build, or Recovery work, investigating issues, handling requirements or bugs, or deciding which DevFlow skill owns the next lifecycle step. Apply Core's risk gate before selecting Brainstorm or Cut; clear low-risk existing behavior may skip Brainstorm but never Cut or Prove."
---

# DevFlow Core

Core routes non-unique returns. Skills follow the A/B/C success edges directly. Before a new Direct change use the plain-language restatement in `core-methods.md` once; for bugs apply its automated regressions rule.

## Activation Evidence

Disputed route, Design, Build, or on request: emit block; else one line `Route: <route> · proof tier: <tier>`.

```text
Skill Activation: devflow-core
Trigger: <user words or task shape>
Route: Problem / Fast / Design-lite / Design / Build / Recovery
Entry: Direct / Dispatched
Route basis: <why this route; a skipped Brainstorm, gate, or competing route names its reason>
Brainstorm required: yes/no
Depth hint: skip / compact / standard / deep / none
Proof tier: narrow / standard / full
Preferences applied: <count of global preference cards matched this turn>
Next skill: <skill name or none>
Status: none | ▸ devflow · <node> → <next> · awaiting approval
```

On user decision merge it into the same fenced receipt block. Keep progress visible: maintain a `todo_write` list with one item per active work unit.

## Delivery Surfaces

Final artifacts and wrappers describe the accepted final state for a reader who did not see this session; rejected alternatives and wording corrections stay out unless omission misleads or breaks compatibility.
Keep real baseline changes, executed external actions, technical names, tests, and pre-existing user changes; never label an absent option.
Reread bodies and wrappers before completion and after edits; keep unrelated changes out of commits, PRs, or handoffs.

## Context Map

Load by task, never the whole pack:

- Pure Q&A, lookup, and read-only verification (including an investigation-only Problem): read only relevant project facts/source, then answer. Load no lifecycle owner reference, `depth-ledger.md`, or scenario/mirror copies (rule questions read named owner files or checkers). Report only material unknowns.
- Change routes and risk-gate decisions: Before a change route decision, read `skills/devflow-core/references/core-methods.md` (Method 1 discovery, Method 2 risk gate); after discovery read `skills/devflow-core/references/depth-ledger.md` once for the Depth Ledger. An open decision-impact unknown blocks narrow and Build.
- `Dispatched` tickets only: load `references/dispatched-work.md` for ticket fields and delivery format.

Match `docs/features/INDEX.md` and `docs/plans/INDEX.md` (>40 rows: `node scripts/devflow-plan.js --index --query 关键词`), matched rows only; grep learning index for matched cards (`Scope: global` first, Read matched cards only). Load matching external skills via the host; the reference limit applies only to DevFlow lifecycle references (external skill content is outside the project-file read budget). Handoff uses the shared execution receipt in `core-methods.md` (Facts/Methods/Knowledge recall block): cite matched records that changed a decision; missing index/card is non-blocking, never reported as recalled.

| Selected work | Required reference |
|---|---|
| Cut | `skills/devflow-cut/references/cut-methods.md` |
| Spec or Plan | `skills/devflow-spec/references/spec-plan-methods.md` |
| Build | `skills/devflow-build/references/build-methods.md` |
| Prove or PUA | `skills/devflow-prove/references/proof-recovery-methods.md` |
| Learn | `skills/devflow-learn/SKILL.md` |

## Routes

Precedence: explicit independent review -> investigation or pure inquiry -> approved scope -> risk gate -> lifecycle owner. Explicit independent review picks one owner from `skill-guide.md` Review Selector; a bare review asks one selector question, never loading `devflow-adversarial` and `devflow-find-fault` together. Keywords are signals, not decisions. Investigation-only reports remain a Problem exception outside Brainstorm. Route table and gate conditions are owned by AGENTS.md Process/Flow.

### Dispatched Entry

A coordinator ticket (MOSS/Orca) with granted scope, exclusions, and acceptance is the contract: record `Entry: Dispatched`, skip Brainstorm, Spec, Plan approval, and A/B/C, and run the Dispatched chain in Core Flow Map with tiers and Fast gates unchanged. Missing authorization, open decisions, un-granted protected surfaces, scope drift, blocked Cut/Build, and Proof FAIL/BLOCKED return facts and options to the dispatcher, never the owner. Fields/format: `references/dispatched-work.md`; a read-only ticket never edits; owner-present session stays `Entry: Direct` with STOPs.

Brainstorm is required when any material risk or decision-impact uncertainty exists; the seven low-risk and Small-fix budget conditions have their single owner in AGENTS.md Gate. Unapproved edits never use Fast except via Small-fix; Brainstorm bypass never skips Cut or Prove.

Diagnose before declaring a Fast Small-fix budget; two-line intent and diff are the boundary; a passing Small-fix has no STOP. Before `Proof tier: narrow`, run resolved `devflow-smallfix.js` (Script Path Resolution in `core-methods.md`) as `node scripts/devflow-smallfix.js --check --declared-files <n> --declared-lines <n> --verify "<command>"` (`--help` prints flags). Only `NARROW_OK` + narrow Depth Ledger allows narrow; `PROMOTE`, missing checker, or failed run uses `standard` and promotes to Design-lite or Build. New behavior never uses Fast Small-fix.

Non-Small-fix creative/problem changes keep one `docs/requirements.md` row (`open`, depth `C` for Design-lite); Fast Small-fix skips it. Defects keep a named regression and `docs/hotfix-log.md` row.

## Core Flow Map

```text
Fast Small-fix success: Sense -> Diagnose -> Fix -> Prove (narrow)
Skip-Brainstorm Design-lite success: Cut -> Build -> Prove
A direct success: Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove
B direct success: Brainstorm -> Cut -> Plan -> Build -> Prove
C direct success: Brainstorm -> Cut -> Build -> Prove
Dispatched ticket success: Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record

CUT_REDUCE, CUT_REUSE, CUT_BLOCKED, scope drift, BUILD_BLOCKED,
Proof FAIL or BLOCKED, and PUA recovery -> Core selects the next owner or stop.
Small-fix estimate exceeded, protected surface, or verification failure -> promote to Design-lite or Build.
```

## Core Return Boundaries

- Brainstorm returns clarification or missing-depth facts only; selected depth starts A -> Spec or B/C -> Cut directly. Spec sends approved A Spec to Cut; non-success returns facts to Core.
- Cut sends `CUT_PASS` A/B to Plan, C to Build; `CUT_REDUCE`/`CUT_REUSE`/`CUT_BLOCKED` return facts to Core. Plan sends approved A/B Plan to Build; scope-drift facts return to Core.
- Build returns `BUILD_BLOCKED` on material drift or unresolvable in-scope blocker. PUA returns recovery facts after method switch. Small-fix returns promotion facts on estimate/protected-surface/verify failure or `PROMOTE` -> Core selects Design-lite or Build.
- Prove returns PASS/FAIL/BLOCKED for the selected tier (Learn on standard/full PASS; one-line closure on narrow). Core selects only after a returned non-unique artifact; `CUT_REDUCE` and `CUT_REUSE` stop for user confirmation — or go to the dispatcher under `Dispatched`.
- Independent `devflow-adversarial` and `devflow-find-fault` review current material only and stay outside lifecycle routing.

## Capability Dispatch

Select an owner only for work reaching Core without a direct edge (Core Flow Map above):

- Clear low-risk existing behavior (seven conditions in AGENTS.md Gate): `Depth hint: skip`, select `devflow-cut` directly with a Design-lite contract and Depth C; `CUT_PASS` enters Build; Cut and Prove mandatory. Small-fix enters `devflow-prove` only on `NARROW_OK`.
- Unclear requirement, new feature, material risk, cross-module impact, or unapproved problem-directed change with ambiguity: `devflow-brainstorm` with `Brainstorm required: yes` and hint `compact` (clear goal/scope/acceptance, one non-protected residual risk), `deep` (ambiguity or security/data-loss/permission/contract/irreversible risk), else `standard`.
- Explicit spec/design document: `devflow-spec` after confirmed request. New structure, dependency, abstraction, config, folder, or generic capability: `devflow-cut`.
- Approved construction artifact, completion claim, reusable correction or standard/full PASS: `devflow-build` (approved Plans and C `CUT_PASS` direct), `devflow-prove` (tier-matching evidence), or `devflow-learn` (narrow PASS one-line closure only).
- Ordinary single correction: failure facts return to Core for normal repair routing. Repeated same-target miss in one lifecycle or `/devflow-pua` selects `devflow-pua` (boundary: Method 13B of `proof-recovery-methods.md`), then switch approach.
- External specialist: bounded work inside current owner's node returning result/not-applicable/failure facts (Method 1); never selects owner, depth, or final status.
- Explicit grill/stress-test request: select `devflow-brainstorm` directly (user intent, not keyword routing); echo-back, Confirmed request, and user-selected A/B/C still apply.

## Verification

Confirm change routes read Method 2 and Depth Ledger, pure inquiry skipped owner references, only selected owner reference loaded, route matches facts, narrow cites `NARROW_OK`, and each selected skill has return artifact or stop condition.
