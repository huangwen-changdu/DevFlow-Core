---
name: devflow-core
description: "Use when starting development work, routing Problem, Fast, Design-lite, Design, Build, or Recovery work, investigating issues, handling requirements or bugs, or deciding which DevFlow skill owns the next lifecycle step. Apply Core's risk gate before selecting Brainstorm or Cut; clear low-risk existing behavior may skip Brainstorm but never Cut or Prove."
---

# DevFlow Core

Route work through the smallest reliable lifecycle. Core owns next-step selection only when an artifact has no unique successor; skills directly execute the A/B/C success edges defined below.

## Activation Evidence

Emit the full block when the route is disputed, the task is Design or Build, or the user asks; otherwise emit one line: `Route: <route> · proof tier: <tier>`.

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

A status line never stands alone: while a DevFlow lifecycle node is active, merge it into the same fenced receipt block at the end of the message, as `▸ devflow · <node> → <next> · awaiting approval`, and only when the user must decide. Keep progress visible: maintain a `todo_write` list with one item per active work unit (lifecycle node, background job, or subagent), marking it `completed` the moment it settles, and use `create_goal` for the session's long-running objective.

## Delivery Surfaces

Final artifacts and their wrappers — titles, filenames, body text, comments, tags, commits, PR text, documents, and handoffs — describe the accepted final state, assuming the reader did not see this session; rejected session-only alternatives, intermediate attempts, and wording corrections stay control data.

For each surface, decide whether a session-less reader needs the information: keep an exclusion only when omission would make the artifact inaccurate, unsafe, misleading, or incompatible, or when this surface must explain a real change from the committed or user-approved baseline. Regenerate high-salience names, titles, and openings from the positive target instead of editing rejected wording, and never write an absent option as a labeled absence. Keep real baseline changes, executed external actions, required technical names, diagnostics, tests, and pre-existing user changes.

Before completion, reread every user-visible surface and wrapper, including filenames, metadata, and hook rewrites, and recheck after any content change. Keep unrelated changes out of this task's commit, PR, or handoff; keep comparisons, quotations, audits, or migration notes only when the user asked or the surface requires them.

## Context Map

Read `skills/devflow-core/references/core-methods.md` before route selection. It supplies Method 0, shared route rules, and the owner map. Do not load all lifecycle references by default.

Use Method 1 to guide discovery. Follow relevant evidence until you can decide or identify a material unknown.

Read the narrowest relevant project facts and match `docs/features/INDEX.md` and `docs/plans/INDEX.md`. Open only the matched entry. Filter indexes over 40 rows with `node scripts/devflow-plan.js --index --query 关键词`. Recall matching learning and project knowledge. Discover and load external skills when their triggers match the current work, following Method 1. The selected-owner reference limit applies only to DevFlow lifecycle references.

At handoff, the shared execution receipt (`core-methods.md`) explains this route, the preference application, and the recall outcome: cite which matched records actually changed a decision this session and where they were applied. A missing index, card, or knowledge pack is a non-blocking fact reported as such — it must never be reported as recalled, applied, or executed.

Before a route-specific decision, load only the selected owner reference:

| Selected work | Required reference |
|---|---|
| Cut | `skills/devflow-cut/references/cut-methods.md` |
| Spec or Plan | `skills/devflow-spec/references/spec-plan-methods.md` |
| Build | `skills/devflow-build/references/build-methods.md` |
| Prove or PUA | `skills/devflow-prove/references/proof-recovery-methods.md` |
| Learn | `skills/devflow-learn/SKILL.md` |

```text
Facts: read/confirmed <files or commands>
Methods: read/confirmed core-methods.md; selected owner references <paths or none>
Knowledge recall: none / learning index + matched card / project knowledge entry + matched docs
Skill Discovery: none / <skill-name> (matched: <why>)
Unknowns: <none or specific unknown>
```

## Routes

Apply this precedence before choosing a route: explicit independent review -> investigation or pure inquiry -> approved scope -> risk gate -> lifecycle owner. For an explicit independent review, pick one owner from the Review Selector in `skill-guide.md`; a bare review asks one selector question and does not load `devflow-adversarial` and `devflow-find-fault` together by default. Do not route from keywords alone.
Investigation-only reports remain a Problem exception and do not enter Brainstorm.

### Dispatched Entry

A coordinator ticket (MOSS/Orca dispatcher) with granted scope, exclusions, acceptance, and evidence is the contract: record `Entry: Dispatched`, skip Brainstorm, Spec, Plan approval, and A/B/C, and run Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record with proof tiers and the Fast gate unchanged. Missing authorization, decision-impact unknowns, un-granted protected surfaces, scope drift, blocked Cut/Build, and Proof FAIL/BLOCKED return facts plus options to the dispatcher, never the owner. Load `references/dispatched-work.md`; a read-only ticket never edits. A session facing the owner stays `Entry: Direct` with every STOP below.

Brainstorm is required when any material risk or decision-impact uncertainty exists. A request may bypass Brainstorm only when all of these are true: clear goal, existing local behavior, one plausible path, local impact, reversible change, no security/data-loss/permission/contract risk, and quick proof. Any unknown or failed factor keeps Brainstorm. Skipping Brainstorm compresses analysis only; it never skips Cut or Prove. Unapproved edits never use Fast except through the Small-fix gate.

A fix request starts with diagnosis; the Small-fix budget applies to the fix, not the problem, and is declared after the cause is known. A Fast Small-fix bypasses Brainstorm, Cut, and Plan only when all hold: an explicit fix/change request for existing behavior; a post-diagnosis declared budget with actual within it; reversible worktree or trivial revert; local impact; no protected surface (auth, permissions, payments, data migration/deletion, public API/contract, security, irreversible operations); no new dependency, abstraction, configuration surface, directory, or framework layer; one command or manual scenario verifies it. Any miss promotes to Design-lite or Build. The two-line intent and the diff are the approval boundary; a passing Small-fix has no STOP.

Before writing `Proof tier: narrow`, run `node scripts/devflow-smallfix.js --check --verify "<command>"`. Only `NARROW_OK` plus a narrow Depth Ledger permits narrow; `PROMOTE`, a missing checker, or a failed run uses `standard`. After diagnosis, declare expected files and lines in the two-line intent, then pass them as `--declared-files` and `--declared-lines`; actual above the declaration promotes, while file and line counts are warnings rather than hard caps. The checker counts the actual diff, blocks protected paths, deletions, binaries, and manifest changes, and runs the verification itself. A self-reported "small" is not evidence.

### Depth Ledger

After discovery, read `skills/devflow-core/references/depth-ledger.md` and record its four factors plus risk debt. Depth drives route and proof for both fixes and features: `narrow` -> Fast Small-fix or compact Brainstorm + Cut C; `standard` -> Design-lite/Build; `full` -> Design/Spec/Plan/full. New behavior never uses Fast Small-fix. An open decision-impact unknown blocks narrow and Build; line counts are warnings.

| Route | Use when | Core action |
|---|---|---|
| Problem | A reported problem has no explicit fix request. | Prove facts first, then select later work only if a change is known. |
| Fast | Pure answer, lookup, or verification; or a Small-fix that passes the gate. | Sense, then Fix and Prove at `narrow` only with checker `NARROW_OK`; otherwise `standard`. No Cut, Plan, or requirements row; promote when the estimate, protected surface, or verification fails. |
| Design-lite | Existing feature, all seven low-risk conditions hold, not a Small-fix. | Record `Brainstorm required: no` and `Depth hint: skip`; state goal, acceptance, exclusions, and the requirement baseline (B IDs, invariants, edge cases); select Cut with Depth C, then Build and Prove at `standard`. |
| Design | New requirement, behavior or architecture change, ambiguity, or multiple options. | Select Brainstorm; after confirmation its user-selected A/B/C path directly starts Spec or Cut; Prove at `standard` or `full`. |
| Build | User asks to implement, fix, build, or land an approved change. | Select Cut, then Plan when construction needs several steps, then Build and Prove at `standard` or `full`. |
| Recovery | Same target remains wrong after correction or proof failure. | Select PUA, consume recovery facts, then choose a different path. |

Every creative or problem-directed change outside Fast Small-fix creates or updates one row in `docs/requirements.md`: Brainstorm writes `open` after request confirmation and depth choice, and Design-lite writes `open` with depth `C` when Brainstorm is skipped. Fast Small-fix creates no requirements row; a defect fix still appends one `docs/hotfix-log.md` row. Pure Q&A, lookup, read-only verification, and explicit independent reviews create no row.

## Core Flow Map

```text
Fast Small-fix success: Sense -> Fix -> Prove (narrow)
Skip-Brainstorm Design-lite success: Cut -> Build -> Prove
A direct success: Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove
B direct success: Brainstorm -> Cut -> Plan -> Build -> Prove
C direct success: Brainstorm -> Cut -> Build -> Prove

CUT_REDUCE, CUT_REUSE, CUT_BLOCKED, scope drift, BUILD_BLOCKED,
Proof FAIL or BLOCKED, and PUA recovery -> Core selects the next owner or stop.
Small-fix estimate exceeded, protected surface, or verification failure -> promote to Design-lite or Build.
```

## Core Return Boundaries

- Brainstorm returns only clarification or missing-depth facts; a selected depth directly starts A -> Spec or B/C -> Cut.
- Spec directly sends an approved A-branch Spec to Cut; a non-success result returns facts to Core.
- Cut directly sends `CUT_PASS` A/B to Plan or C to Build; `CUT_REDUCE`, `CUT_REUSE`, and `CUT_BLOCKED` return facts to Core.
- Plan directly sends an approved A/B Plan to Build; scope-drift facts return to Core.
- Build returns `BUILD_BLOCKED` for material drift or an execution blocker that cannot be resolved within the approved scope.
- PUA returns recovery facts after its method switch.
- Small-fix returns promotion facts to Core when its estimate, protected surface, or verification fails, or when `devflow-smallfix.js` returns `PROMOTE`; Core selects Design-lite or Build.
- Prove returns PASS, FAIL, or BLOCKED for the selected tier and invokes Learn after a standard or full PASS; narrow records a one-line closure.

Core selects only after a returned non-unique artifact. 🔴 CHECKPOINT — `CUT_REDUCE` and `CUT_REUSE` stop for user confirmation — or to the dispatcher under `Dispatched`. Independent `devflow-adversarial` and `devflow-find-fault` review current material only and do not enter lifecycle routing.

## Capability Dispatch

- Small-fix: diagnose first, then a clear local reversible fix with one-command proof: record `Brainstorm required: no`, `Depth hint: skip`; declare the post-diagnosis budget in the two-line intent, fix, run `devflow-smallfix.js` with the declared budget and verification command, and select `devflow-prove` directly only on `NARROW_OK`. No Cut, Plan, or requirements row; `PROMOTE` or any gate miss uses `standard` and Design-lite/Build.
- Clear low-risk existing behavior with one plausible local path and quick proof: record skip depth, select `devflow-cut` directly with a Design-lite contract and Depth C; `CUT_PASS` enters Build. Keep the Cut and Prove gates.
- An unapproved problem-directed change enters the risk gate; material risk or ambiguity selects `devflow-brainstorm`.
- Unclear requirement, new feature, materially risky behavior change, cross-module impact, or multiple options: select `devflow-brainstorm` for Semantic Echo-Back and a fixed Confirmed request. Record `Brainstorm required: yes` and a depth hint: `compact` when goal, scope, and acceptance are already clear and one named residual risk remains that is not security, data-loss, permission, contract, or irreversible; `deep` for ambiguity or those protected risks; otherwise `standard`.
- Explicit spec or design document: select `devflow-spec` after confirmed request.
- New structure, dependency, abstraction, configuration, folder, or generic capability: select `devflow-cut`.
- Approved construction work: select `devflow-build` when Core receives a non-unique construction artifact; A/B approved Plans and C `CUT_PASS` enter Build directly.
- Completion claim: select `devflow-prove` and require evidence matching the selected tier: `narrow` check plus diff review, `standard` with adversarial review and Code Review Report, or `full` with recall evidence and coverage.
- Ordinary single correction: failure facts return to Core for normal repair routing; Core re-reads facts and selects the owner. Repeated same-target dissatisfaction in one task lifecycle, or the explicit `/devflow-pua` command, selects `devflow-pua` (`proof-recovery-methods.md` Method 13B owns the boundary), then re-read facts and switch approach.
- Reusable correction or standard/full PASS: select `devflow-learn` for a selective review; a narrow PASS records a one-line closure and creates no card by default.
- Matched external specialist: perform bounded work inside the current owner's node and return result, not-applicable, or failure facts; a specialist never selects a lifecycle owner, depth, or final status.
- Explicit grill/stress-test request: select `devflow-brainstorm` directly; the explicit request is user intent, not keyword-only routing. The Semantic Echo-Back, the fixed Confirmed request, and the user-selected A/B/C gate all still apply.

## Verification

Before leaving Core, confirm that shared methods were read, only needed owner references were loaded, the route matches facts, the proof tier is selected, a narrow claim cites checker `NARROW_OK` with declared and actual counts, and every selected skill has a return artifact or stop condition.
