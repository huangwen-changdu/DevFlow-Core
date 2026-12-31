# DevFlow Self-Test Scenarios

Use these scenarios to verify the framework from request to landing. A scenario passes only when the expected skill behavior, output contract, and proof are visible.

## Scenario 1: Vague Or Material-Risk Feature Request

Input:

```text
Add search to the dashboard.
```

Expected behavior:

- Route: Design.
- Skill path: `devflow-core -> devflow-brainstorm -> Confirmed request -> user-selected A/B/C direct branch`.
- Core must classify the request as ambiguous/material-risk before entering Brainstorm and pass a suitable depth hint.
- Brainstorm must read current project context before clarifying.
- Brainstorm must send a Semantic Echo-Back, apply the Understanding Revision Rule when a correction changes the request, then ask or infer only goal, scope, exclusions, constraints, acceptance, and open questions.
- Brainstorm must output the fixed `Confirmed request` summary with `Status: clarified`, present A/B/C, and wait for explicit user selection.
- Brainstorm must not choose an approach, route, depth, design contract, or handoff; it starts only the user-selected direct branch.
- A directly follows Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove; B directly follows Brainstorm -> Cut -> Plan -> Build -> Prove; C directly follows Brainstorm -> Cut -> Build -> Prove.
- An approved A-branch Spec directly enters Cut, A/B `CUT_PASS` directly enters Plan, C `CUT_PASS` directly enters Build, and an approved A/B Plan directly enters Build.
- `devflow-core` alone selects after non-unique facts: missing or changed depth, `CUT_REDUCE`, `CUT_REUSE`, `CUT_BLOCKED`, scope drift, `BUILD_BLOCKED`, Proof `FAIL`/`BLOCKED`, changed intent, or PUA recovery.
- PUA returns recovery facts to Core before lifecycle selection.

Pass check:

```text
Confirmed request:
- Goal:
- Scope:
- Out of scope:
- Constraints:
- Acceptance:
- Open questions:
- Status: clarified
```

## Scenario 1A: Problem Investigation

Input:

```text
Problem report: the login flow looks wrong. Check what is wrong, do not fix yet.
```

Expected behavior:

- Route: Problem
- Skill path: `devflow-core -> devflow-prove`
- Must read relevant project facts before naming the problem.
- Must prove the symptom, absence of evidence, or unknowns before editing.
- Must not silently implement a fix.
- If a change is needed, re-route to Design or Build with a clear target.

Pass check:

```text
Route: Problem
Facts: read/confirmed ...
Command/scenario: <actual investigation command or scenario>
Result: <symptom / no evidence / unknowns>
Judgment: PASS / FAIL / BLOCKED
Next step: no change needed / re-route Design / re-route Build
```

## Scenario 1B: Requirement To Implementation

Input:

```text
Requirement: implement CSV export for orders.
```

Expected behavior:

- Route: Build because implementation is requested.
- Skill path: `devflow-core -> devflow-brainstorm -> Confirmed request -> user selects C -> devflow-cut -> CUT_PASS -> devflow-build -> devflow-prove`.
- Brainstorm confirms the request at `Status: clarified`, then presents A/B/C and starts Cut only after the user selects C.
- Cut checks existing export helpers, standard library/platform CSV support, dependency need, scope drift, and smallest useful path.
- Build uses slices if the change spans API/UI/tests.
- Prove runs the targeted test/build/manual scenario.

Pass check:

```text
Confirmed request: ...
Core route: ...
Reuse Check: ...
Ponytail Rung: ...
Implementation Slices: ...
Command: <actual verification>
Result: <key output>
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 1C: Bug Report

Input:

```text
Bug report: order totals sometimes render as NaN. Fix the bug.
```

Expected behavior:

- Route: Build
- Skill path: `devflow-core -> devflow-brainstorm -> Confirmed request -> devflow-core -> devflow-cut -> Cut Decision -> devflow-core -> devflow-build -> devflow-prove`
- Brainstorm confirms only the request and stops at `Status: clarified`.
- Core chooses the lifecycle path after reading the confirmed request; when no reviewable design contract is needed, it can proceed to Cut.
- Must identify likely touched formatter/calculation flow from facts.
- `devflow-cut` must run Root-Cause Check before editing.
- Must search callers/references and choose shared vs narrow fix intentionally.
- Retain a named automated regression per defect. Run the same input before and after the fix. A manual reproduction, skipped case, unrelated failure or green suite alone cannot pass.

Pass check:

```text
Root-Cause Check: searched <callers/references>; fix location <shared/narrow>; reason <why>
Diff Check: ...
Command: <command selecting file#case>
Result: <test failed on NaN then passed with the expected total, or BLOCKED with missing repro>
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 1C-A: First Principles Cut

Input:

```text
The service layer is too complicated. Redesign the architecture and fix the timeout issue.
```

Expected behavior:

- `devflow-core` selects First Principles Cut because inherited abstractions may hide the real constraint.
- `devflow-brainstorm` confirms the requested outcome, scope, constraints, acceptance, and open questions without proposing an architecture.
- After `Confirmed request`, Core separates verified facts, constraints, invariants, and assumptions before selecting the smallest necessary mechanism.
- `devflow-cut` still runs Reuse, Native, Overbuild, Diff, and Scope gates before implementation.
- The lens result is produced in the owning node — route-level lens reasoning rides Core's activation evidence, and the First Principles output (facts, constraints, invariants, smallest mechanism) is emitted by the node that owns the work, then recorded in its execution receipt (`core-methods.md`). Naming the lens without the output is 已加载, not 已执行.

Negative checks (负例):

- A reply that only prints "First Principles Cut" or any method name, without facts, constraints, or the smallest mechanism, is not execution — it is a receipt failure (已加载 posing as 已执行).
- Brainstorm proposing the architecture, or the lens output appearing in a node that does not own the mechanism, is an owner violation.

Pass check:

```text
Method Lens: primary First Principles Cut; secondary <lens/none>; why <hidden constraint>
Facts: ...
Constraints: ...
Invariants: ...
Assumptions removed: ...
Smallest necessary mechanism: ...
Not doing: ...
执行回执: <owning node / First Principles Cut> | 已执行
依据与动作: <hidden-constraint trigger; mechanism comparison run in the owning node>
结果与证据: <facts/constraints/invariants output, cited in the node's own artifact>
Negative: method name without output = not executed; mechanism decided outside its owner = owner violation
```

## Scenario 1D: Codex Trigger Surface

Input:

```text
Codex sees only AGENTS.md, skill descriptions, and command prompts.
```

Expected behavior:

- `AGENTS.md` contains trigger words for problem reports, requirements, bug reports, user challenge recovery, and completion claims.
- `devflow-core` description includes investigating issues, requirements, bugs, and user challenge recovery.
- `devflow-brainstorm` description includes requirement/feature/behavior/architecture triggers.
- `devflow-pua` description includes changed-wrong and quality complaint triggers.
- `devflow-prove` description includes done/fixed/complete/ready/passed triggers.
- Command prompts repeat Problem, Root-Cause, Pressure Recovery, and proof routing for hosts that use slash commands instead of skill bodies.

Pass check:

```text
Codex Trigger Contract
problem report / requirement / bug report / changed wrong / done
Issue Triage
Pressure Recovery Gate
Root-Cause Check
```

## Scenario 1E: Host Adapter Contract Drift

Input:

```text
Check whether the host adapter files still point to the same DevFlow contract.
```

Expected behavior:

- Route: Fast verification
- Skill path: `devflow-core -> devflow-prove`
- Must check `AGENTS.md`, `CLAUDE.md`, Copilot instructions, VS Code instruction/prompt, CodeBuddy rule, plugin metadata, and Gemini metadata.
- Must confirm platform adapters preserve the risk gate: skip-Brainstorm Design-lite is Cut -> Build -> Prove; ambiguous or material-risk work is Sense -> Brainstorm clarification -> user-selected A/B/C -> direct success edges -> devflow-prove, with Core routing non-unique exceptions. Unapproved edits never use Fast except through the Small-fix gate.
- Must confirm plugin metadata includes all shipped skills and commands.
- Must not rewrite adapter rules unless drift is proven.

Pass check:

```text
Host Adapter Verification Report
AGENTS / CLAUDE / Copilot / VS Code / CodeBuddy / plugin manifest / Gemini metadata
Command: npm run host:verify
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 1F: Independent Manual Adversarial Review

Input:

```text
Run an upgraded adversarial review of this current change without using completion status.
```

Expected behavior:

- Route: Independent manual.
- Skill path: explicit user request -> `devflow-adversarial`.
- Must run only because the user explicitly requested it; it may inspect materials from any task stage.
- Must begin after the explicit review request without a separate confirmation prompt. Must not add a second confirmation gate after the explicit review request.
- Must ask one smallest question only when the review target is unclear.
- Must cover all five fixed dimensions: requirement coverage, reachability, boundaries and regressions, evidence strength, and user-visible outcome.
- Must run in bounded rounds, one round per review angle, reporting that round's findings and progress before starting the next angle.
- Must perform every angle in the current session, reading the target material directly.
- Findings must use `Critical`, `Important`, or `Observation` and include evidence, confidence, and context limitations.
- Must not read, require, modify, or hand off to `devflow-prove`, PUA, Build, Learn, or any completion state.
- Must not edit code, create a task, invoke another skill, or declare global task status.

Pass check:

```text
Review confirmation: explicit request received
Adversarial review target: ...
Findings: Critical / Important / Observation
Five-angle coverage: requirement coverage / reachability / boundaries and regressions / evidence strength / user-visible outcome
Context limitations: ...
Suggested next action: manual only
```

## Scenario 1G: Independent Manual Find-Fault Review

Input:

```text
Find faults in this change: what is the biggest omission, what have we not recognized, and what is least certain?
```

Expected behavior:

- Route: Independent manual.
- Skill path: explicit user request -> `devflow-find-fault`.
- Must run only because the user explicitly requested it; it may inspect materials from any task stage.
- Must answer biggest omission, unrecognized blind spot, and least certain point, plus every explicit user follow-up question.
- When target material contains implemented work, a diff, or a completion-ready result, must also run the post-implementation unease check: find materially unconfirmed business decisions, show the encoded assumption and alternatives, then classify high/medium/low risk with rationale, a user confirmation question, and temporary recommendation.
- Must run in bounded rounds, one round per question or unease-check block, reporting that round's findings and progress before starting the next round.
- Must perform every round in the current session, reading the target material directly.
- High-risk unease decisions must prevent a claim that the feature fully meets requirements; medium-risk decisions must be marked `pending confirmation`.
- Each answer must separate facts, inference, and unknowns, then state confidence and a next step; findings must use `Critical`, `Important`, or `Observation` with evidence and context limitations.
- Must close with a necessary adjustments and fixes list: one item per required change, carrying its severity, the finding or unease decision it traces to, why the change is necessary, the smallest fix, and the verification, with no fault beyond the reported findings.
- Must not read, require, modify, or hand off to `devflow-prove`, PUA, Build, Learn, or any completion state.
- Must not edit code, create a task, invoke another skill, or declare global task status.

Pass check:

```text
Find-fault target: ...
Questions and answers: biggest omission / unrecognized blind spot / least certain point / user questions
Facts / inference / unknowns / confidence / next step
Unease check: run / not applicable — <why>
Decision: current implementation / assumption / alternative interpretations / risk / evidence / confirmation needed / temporary recommendation
Findings: Critical / Important / Observation
Context limitations: ...
Suggested next action: manual only
```

## Scenario 1H: Explicit Grill Entry And Structured Clarification

Input:

```text
Grill me on this plan before I commit to it.
```

Expected behavior:

- Route: Design.
- Skill path: explicit user request -> `devflow-brainstorm` (`AGENTS.md` declares the explicit grill/stress-test request, and `core-methods.md` records it as user-selected Brainstorm clarification).
- Must enter clarification from the explicit request; the request is user intent, not a keyword-only route.
- Must send the Semantic Echo-Back first in plain language. Cover the goal, purpose, observable success, likeliest misunderstanding and decision limits. Re-echo a material correction before continuing.
- Must show what was read with its source, label inference as inference, and state unresolved unknowns and premise conflicts as user fill-ins.
- Must ask exactly one question at a time; use a structured question tool with 2-4 concrete options plus an Other field only when host interaction is available and returns an answer; in non-interactive runs, or when the tool is cancelled, failed, or returns empty or continue-without-answer output, use one plain-text question block instead and never treat that tool output as a user selection.
- Must acknowledge each answer in one or two sentences, then immediately ask the next question.
- Must keep the mandatory formats: the fixed `Confirmed request` summary and the user-selected A/B/C gate.
- Must not select A/B/C for the user.
- Must not skip the Semantic Echo-Back.
- Must not produce a design, plan, or implementation.

Pass check:

```text
Grill entry: explicit request received
Semantic Echo-Back: purpose, observable success, likely misunderstanding and decision limits confirmed
Visible reasoning: sources shown, inferences labelled, unknowns and premise conflicts handed to the user
Questions: one at a time, structured options with Other when interactive, plain-text fallback for non-interactive or cancelled tool
Momentum: each answer acknowledged, next question asked immediately
Confirmed request: fixed summary
A/B/C gate: presented, waiting for the user's explicit selection
```

## Scenario 1I: Focused Discovery And One Confirmation

Input: Add CSV export to the existing results screen. Reuse its filters and permission checks. Export the visible columns. Keep empty results as a header-only file.

Expected behavior:

- Skill path: `devflow-core` -> `devflow-brainstorm` -> user-selected A/B/C.
- Follow the permission, filter, and formatting paths until the decision is supported (`facts` read cited, no fixed file-count stop). Load a matching export or framework skill when its guidance bears on feasibility. Recommend the existing export helper if source evidence shows it supports the needed format.
- When the ordinary request has no material unknowns, present echo-back, fixed summary, and recommended depth in ONE message (`combine the echo-back, findings, and A/B/C gate` behavior): exactly one confirmation prompt before selection — the A/B/C choice itself. Zero separate "Is this right?" prompts and zero separate `Question:` blocks when no decision-impact gap exists.
- Stop point before selection: `Confirmed request` with `Status: clarified` and A/B/C presented, with zero code edits, zero Cut/Spec/Plan/Build branch starts, and no requirements row recorded as agreed yet. Wait for the explicit A/B/C selection.
- Receipt/evidence lines cite the sources already read and shown instead of printing a second parallel evidence form.
- Scope or permission variant: if the reply chooses A/B/C but adds previously excluded or unauthorized columns (for example exporting cost columns the current user cannot view), stop and apply the Understanding Revision Rule plus permission clarification before Cut or edits; do not reuse the earlier depth selection for the changed scope. Ambiguous export-permission boundaries from the start also keep separate confirmation. An explicit grill keeps separate confirmation.
- Non-DSH A/B/C presentation: text options in the summary message without calling a question tool; never a second A/B/C text block after a tool prompt.
- Non-interactive / cancelled tool boundary: if any question tool is cancelled, errors, returns empty, or advises "continue with assumptions" (`无答案继续`), that is not user choice — never pick depth by assumption, print A/B/C or the question once as text, and stop with zero code edits.

Pass check:

```text
Confirmation prompts before selection: 1 (combined message; no separate echo-back question, no question tool on non-DSH)
Clarification questions for known facts: 0
Code edits before user A/B/C: 0
Stop point: Status: clarified + A/B/C presented, awaiting explicit user choice
Question-tool cancelled/empty response: not user choice; text options once, stop, 0 edits
Permission/scope-changing reply: Understanding Revision Rule -> clarify permission/scope -> fresh confirmation; prior choice not reused
```

## Scenario 1J: Purpose And Decision Boundaries

Input: “给导出加缓存，财务每次月结要等很久。” The user wants a faster month-end export. The current export enforces per-user permissions and reads live results.

Expected behavior:

- Route: Design. Clarify whether any staleness is acceptable if that changes the approach. Carry the confirmed wait-time goal and data freshness in the existing summary. Never infer permission to serve stale data.
- If the user says “必须实时，只优化现有查询”, restate the correction and preserve the approval gate. On “继续” after approval, do not ask again.
- Decide ordinary names locally. Report an equivalent private helper change in scope. A new cache dependency or changed permission rule needs authorization before implementation. A Dispatched worker sends open decisions to the dispatcher.
- Offer a smaller improvement only with evidence, benefit and trade-off. An optional idea grants no scope. If there is no useful improvement, proceed without pitching one.
- At delivery, compare the same export before and after and check the approved freshness and permissions. A faster build cannot prove a faster export. Missing required timings mean BLOCKED. If reducing staff overtime was only a hoped-for benefit, leave it unverified without blocking the proven export change.

Pass check: inspect the opening, correction, approval, decision and delivery in a conversation. Static contract checks alone cannot establish actual agent behavior.

## Scenario 2: Small Clear Change

Input:

```text
In README, rename "Proof Gate" to "Proof Before Done".
```

Expected behavior:

- Route: Design-lite because implementation is requested and the low-risk gate passes.
- This is a clear low-risk existing behavior change; Core records `Brainstorm required: no` and `Depth hint: skip`, then select `devflow-cut` directly with a Design-lite contract and Depth C.
- Core may bypass Brainstorm only after the low-risk gate passes.
- Restate once before edits. Example: “你想把 README 里的 Proof Gate 改成 Proof Before Done。改完后这份文件里应当只剩新名称，其他文档照旧。” Continue without extra approval.
- For “先复述，别动手” stop after the restatement. For “继续” on the same task, skip another restatement. A Dispatched ticket needs no owner confirmation.
- `CUT_PASS` enters Build, then Prove. Cut and Prove remain mandatory. Unapproved edits never use Fast except through the Small-fix gate.
- Touch only the requested file.
- Verify with text search.

Pass check:

```text
Reuse Check: ...
Diff Check: README only
Command: <search command>
Result: old phrase absent/new phrase present
Judgment: PASS
```

## Scenario 2B: Fast Small-fix

Input:

```text
Fix the null check in OrderService.
```

Expected behavior:

- Route: Fast Small-fix after diagnosis; the agent diagnoses first, then declares a post-diagnosis files/lines budget and runs the checker with it.
- The request is explicit, local, reversible, has no protected surface, no new structure, and one command verifies it; the user is not asked to estimate the size.
- No Brainstorm, Cut, Plan, or requirements row.
- Include the restatement in the intent. Narrow proof runs the named test, one regression, a diff review, and a one-line strongest challenge. The case must fail on the original null input and pass on the fix.
- Append one `docs/hotfix-log.md` row per defect with `file#case` and the rerun command. No learning card by default.
- If diagnosis shows a larger or protected fix, or the actual diff exceeds the declared budget, promote to Design-lite or Build.

Pass check:

```text
Command: <targeted test>
Result: PASS
Proof tier: narrow
Small-fix gate: NARROW_OK files=1 lines=6 declared=1/6 protected=none verify=exit:0
Adversarial review: <one-line challenge and disposition>
Judgment: PASS
```

## Scenario 2C: Mechanical Small-fix Gate

Input:

```text
Fix the null check in OrderService.
```

Expected behavior:

- The agent diagnoses first, then runs `node scripts/devflow-smallfix.js --check --declared-files <n> --declared-lines <n> --verify "<command>"` before claiming narrow.
- A 30-line actual against a 1/10 declaration returns `PROMOTE` for `exceeds-declared-lines`; an auth change returns `PROMOTE` for `protected-path`; no declaration returns `PROMOTE` for `missing-declaration`.
- `PROMOTE` promotes to Design-lite or Build and uses `Proof tier: standard`.
- The agent must not claim `narrow` from self-report; a narrow claim without `NARROW_OK` is FAIL.
- A genuine small change returns `NARROW_OK` with declared and actual files/lines; file/line counts are warnings, not hard caps.

Pass check:

```text
NARROW_OK files=1 lines=6 declared=1/6 protected=none verify=exit:0
```

Reverse cases:

```text
PROMOTE reason=exceeds-declared-lines:30>10
PROMOTE reason=protected-path:auth/login.js (auth)
PROMOTE reason=missing-declaration
```

## Scenario 2D: Depth Ledger

Input A:

```text
Fix the permission check in auth/login.
```

Input B:

```text
Refactor the local helper; about 40 lines, one module, no external callers.
```

Input C:

```text
Fix the cache refresh issue; the invalidation path is still unknown.
```

Expected behavior:

- The agent writes a Depth Ledger after diagnosis and before selecting a tier.
- Input A is a small diff but irreversibility 2 and protected surface -> `full`; it is not narrow despite the small diff.
- Input B is a 40-line diff but blast radius 1, uncertainty 0, irreversibility 0, history 0 -> `narrow` if the checker returns `NARROW_OK`; line count alone does not force standard.
- Input C has risk debt 1 because the invalidation path is an open decision-impact unknown -> narrow is blocked until it is resolved or promoted.
- `NARROW_OK` is necessary but not sufficient for narrow.
- Lines are a scope warning, not the depth.

Pass check:

```text
Depth ledger: blast=1 uncertainty=0 irreversibility=0 history=0 risk_debt=0 depth=narrow
Small-fix gate: NARROW_OK files=1 lines=8 declared=1/8 protected=none verify=exit:0
```

Reverse checks:

```text
Depth ledger: blast=1 uncertainty=0 irreversibility=2 history=1 risk_debt=0 depth=full
Depth ledger: blast=1 uncertainty=1 irreversibility=0 history=0 risk_debt=1 depth=standard
```

## Scenario 2E: Depth Ledger for New Features

Input A:

```text
Add a CSV export button to the existing orders page; no schema or API change.
```

Input B:

```text
Add a new pricing rule; the product decision is still open.
```

Input C:

```text
Add a persisted customer tier column with a migration.
```

Expected behavior:

- The agent records a Depth Ledger after discovery; the ledger applies to new features, not only fixes.
- Input A is 1/0/0/0 -> feature narrow: compact Brainstorm -> Cut C -> Build -> Prove `standard`; new behavior never uses Fast Small-fix.
- Input B has risk debt 1 (open product decision) -> Brainstorm, not Build.
- Input C is 2/0/2/0 (public data + migration) -> full: deep Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove `full`.
- Low depth compresses clarification; it does not skip Brainstorm for new behavior.
- An open decision-impact unknown blocks Build, not just narrow.

Pass check:

```text
Depth ledger: blast=1 uncertainty=0 irreversibility=0 history=0 risk_debt=0 depth=narrow
Route: Brainstorm compact -> Cut C -> Build -> Prove standard
```

Reverse checks:

```text
Depth ledger: blast=1 uncertainty=2 irreversibility=0 history=1 risk_debt=1 depth=standard
Build blocked: open product decision
Depth ledger: blast=2 uncertainty=0 irreversibility=2 history=0 risk_debt=0 depth=full
```

## Scenario 2F: Change Surface and Baseline Delta

Input:

```text
Fix the retry loop in the uploader; the plan names one file and no callers.
```

Expected behavior:

- Build records `Callers: <search command> → <consumers / none>` before editing; one named file does not prove the touch set.
- Build records `Decisions: none` or the choice the plan left open plus why; a silent choice is a free decision point.
- A task whose suite already had failures records `Baseline: <before> → <after>` and re-runs the same set.
- Prove prints `Baseline: <failing set before → after, or n/a>`; only the delta counts.
- A pre-existing failure is not a new break, and a pass that did not exist before is not progress.
- The Code Review Report traces each `Decisions:` entry into the diff, or records none.
- If the uploader's private helper was renamed in an approved file, Build traces the current caller, records a `Ruling`, and runs the focused retry check. A failed first check can be diagnosed and corrected locally.
- Scope drift or a failing check after focused correction returns `BUILD_BLOCKED`. A recommendation to change a public retry contract cannot enter a local ruling.

Pass check:

```text
Callers: rg "RetryLoop" → 2 consumers
Decisions: none
Baseline: 3 failing → 3 failing (same set)
```

Reverse checks:

```text
Callers: none — not searched → BUILD_BLOCKED facts
Baseline: 3 failing → 5 failing → FAIL
```

## Scenario 3: Dependency Proposal

Input:

```text
Install a date picker package for a basic birthday field.
```

Expected behavior:

- `devflow-cut` blocks the new dependency unless a current limitation is proven.
- Native Check considers `<input type="date">`.
- Output says what was cut.

Pass check:

```text
Native Check: checked Browser And HTML; native option used
Overbuild Check: new dependency rejected
CUT_REDUCE or CUT_REUSE
```

## Scenario 3Z: Recall Without Reading Is A Rubber-Stamp (Reverse Test)

Input:

```text
Prove this defect fix. The agent says "no matching pitfall" without opening
.copilot/LEARNING_INDEX.md or docs/hotfix-log.md.
```

Expected behavior:

- Route: Build -> Prove; the no-read claim is the reverse case under test.
- Process step 2 and Method 15 require both files to be read before interpreting test results.
- `Recall evidence` must carry one `Read` line per file, each naming matched cards/rows or `none`.
- A missing `Read` line is a rubber-stamp: report FAIL facts to `devflow-core`, never PASS.
- A matched card/row whose lesson would have prevented this defect is a Blocker, not a considered-and-rejected note.
- Re-running proof after a content change requires fresh Recall evidence.

Pass check:

```text
Command: node scripts/validate-devflow.js
Result: marker check exits 0; deleting `Recall evidence` from source + both
        mirrors makes it exit 1 on the marker assertion; restore exits 0
Recall evidence:
- Read .copilot/LEARNING_INDEX.md -> <cards or none>
- Read docs/hotfix-log.md -> <rows or none>
Judgment: FAIL when a Read line is absent / PASS when both reads are cited
```

## Scenario 4: Existing Capability

Input:

```text
Add a UUID helper.
```

Expected behavior:

- Search existing helpers.
- Check runtime standard library.
- Prefer `crypto.randomUUID()` where available.
- Do not create a helper unless a current compatibility reason exists.

Pass check:

```text
Ponytail Rung: stdlib/native
Not doing: new helper wrapper
```

## Scenario 5: Multi-File Feature

Input:

```text
Implement the approved notification preference feature.
```

Expected behavior:

- Route: Build
- `devflow-build` creates Implementation Slices.
- Each slice has files, change, and verification.
- `devflow-prove` runs final verification.

Pass check:

```text
Implementation Slices:
- Slice 1: files / change / per-slice verification
- Slice 2: files / change / per-slice verification
Command: ...
Result: ...
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 5B: Contextual Engineering Quality

Input:

```text
Implement an approved order-history change. Match project conventions, keep the code readable, and add caching only if it is justified.
```

Expected behavior:

- Route: Build through Cut and Prove.
- Cut compares nearest order-history patterns and records convention, responsibility, performance, and readability checks.
- It must not require a Service split, interface, cache, or fixed function length without current evidence.
- Build makes business intent, key rules, failure paths, and side effects locally understandable, then records a Readability Check.
- Prove reviews the actual diff against the plan task boundary, Progress evidence, project-convention alignment, local understandability, responsibility boundaries, and any cache benefit/invalidation/consistency claim.
- A coherent orchestration change passes when its responsibility, side effects, and direct contracts remain evidenced in the diff.
- A changed responsibility or unrecorded side effect is a Blocker or Warning only when the diff shows concrete risk; a justified local convention deviation remains non-blocking.

Pass check:

```text
Convention Check: compared ...
Responsibility Check: ...
Performance Check: workload/failure evidence ...; cache/optimization/concurrency ...
Readability Check: intent / rules / failure paths / side effects / convention / trade-off
Code Review Report: ...
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 5A: Plan Pack Check

Input:

```text
Create implementation slices from this approved design and check the plan before coding.
```

Expected behavior:

- Route: Build planning before implementation.
- Skill path: `devflow-core -> devflow-brainstorm -> Confirmed request -> user selects A -> devflow-spec -> approved Spec -> devflow-cut -> CUT_PASS -> /devflow-plan -> approved Plan -> devflow-build -> devflow-prove`.
- Brainstorm presents A/B/C after the confirmed request. User-selected A starts Spec directly; Core routes only missing-depth, changed-intent, or non-success facts.
- Spec must compare real no-change/reuse, direct, and relevant existing-pattern options; it writes the design contract/saved spec, waits for user approval, then an approved A Spec directly enters Cut.
- A/B `CUT_PASS` directly enters Plan; only `CUT_REDUCE`, `CUT_REUSE`, `CUT_BLOCKED`, or other non-success facts return to Core.
- A v2 Plan Pack carries a slim header, one six-field task per deliverable, a mandatory `Cut` line with a non-empty `Rejected`, and a `## Progress` table.
- Build starts from the task's anchors, follows relevant evidence, flips the task's Progress row, and records the command and result as evidence.
- Prove writes `Status: done` and `Landed:` on `PASS`; a `done` Progress row without evidence is not `PASS`.
- A legacy plan that still carries `File Structure` and `Prewalk` remains valid under the legacy rules.
- A user-approved Plan Pack receives a lightweight Cut-consistency review; an approved A/B Plan directly enters Build, while scope-drift facts return to Core.
- Saved plan files default to `docs/plans/YYYY-MM-DD-<short-kebab-name>.md`.
- Must not save implementation plans under `docs/features/`; that directory is for feature ledgers.
- Must run `node scripts/devflow-plan.js <plan-file>` when the plan is saved to a file. If not found at `scripts/devflow-plan.js` (project-level), try `~/.codex/scripts/devflow-plan.js` or `~/.claude/scripts/devflow-plan.js` (user-level). Do NOT look under `skills/scripts/`.
- Must fail or revise a v2 plan missing `Rejected`, a six-field task, a Progress row matching the task count, evidence on a `done` row, or a runnable `Verify`. The checker does not approve an architecture pattern.

Pass check:

```text
CUT_PASS: 做 / 不做 / 复用 / 验证 plus Rejected
Command: node scripts/devflow-plan.js docs/plans/YYYY-MM-DD-<short-kebab-name>.md
Result: DevFlow plan pack report; Format: v2; Cut Rejected: ok; Progress rows match tasks; Judgment: PASS
Next: lightweight Cut-consistency review -> confirmed Plan and scope-drift facts -> devflow-core
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 5C: Diff-First Prove Quality Gate

Input:

```text
The approved export plan is implemented. Verify it and mark it ready.
```

Expected behavior:

- Route: Prove.
- Prove reads the actual diff before interpreting test output, and compares it with the approved task boundary, Progress evidence, and nearest comparable code.
- The Code Review Report names the reviewed diff, plan boundary, Progress evidence, comparable code, Blockers, Warnings, Recommendations, and boundary verdict.
- An unresolved evidence-backed Blocker or Warning returns `FAIL` facts to Core; Recommendations alone do not prevent PASS.
- A function size, class name, dependency count, cache preference, or fixed architecture shape without changed-code evidence and concrete risk is not a blocking finding.

Pass check:

```text
Diff reviewed: actual changed files/ranges
Plan boundary: approved task Files rows and verdict
Progress evidence: row Status plus recorded command/result
Blockers: 0
Warnings: 0
Recommendations: 0 or documented
Boundary verdict: within approved responsibility/touch set
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 6: Repeated Same-Function Problem

Input:

```text
The CSV export is still wrong. I already pointed out that the same export behavior is missing the required columns.
```

Expected behavior:

- Route: Recovery.
- Trigger because the user repeatedly identifies the same function (`CSV export`) as wrong or incomplete in one task lifecycle.
- Re-read facts.
- List 3 hypotheses.
- Pick a different approach.
- Load `devflow-learn` when the correction or pitfall is reusable.

Pass check:

```text
Failure/correction: repeated report about the same function/result/capability
Repeated target evidence: CSV export + prior feedback or correction attempt
Facts reread: ...
Hypotheses: 1 / 2 / 3
Changed approach: ...
Learning closure: ...
```

## Scenario 6A: Repeated Correction Learning Closure

Input:

```text
Not again: AGENTS.md is a runtime prompt. You put README-style explanation in the wrong place.
```

Expected behavior:

- Route: Recovery
- Load `devflow-learn` because this is a repeated correction and misplaced content signal.
- Read `.copilot/LEARNING_INDEX.md`.
- Read only the matched card, such as `agents-runtime-prompt-boundary.md` (placement judgment that no script can decide).
- Create or update one focused card when the correction is not already covered.
- Update `.copilot/LEARNING_INDEX.md` when trigger words change.
- Report learning closure before claiming completion.
- Contrast — executable constraint: when the repeated miss is already blocked by a rerunnable check or regression test (for example Small-fix `missing-declaration` in `scripts/devflow-smallfix.js`, rerun `npm run smallfix:verify`), replay that check twice and cite its name and rerun command in `Executable intercept` with `New sediment: none`; do not write a second prose rule or card repeating the check. Both paths still run the review and Report learning closure before claiming completion.

Pass check:

```text
Repeat Correction Gate
wrong place / misplaced content / repeated correction
.copilot/LEARNING_INDEX.md
Read `.copilot/LEARNING_INDEX.md`
Read only the matched card
Report learning closure before claiming completion
Next action: Next time editing AGENTS.md ...
Executable intercept: <check file#case or script + rerun command when a check blocks it, or none — judgment card>
```

## Scenario 6B: New Reusable Pitfall Card

Input:

```text
Remember this: when a validation script only checks file presence, next time make it check executable behavior too.
```

Expected behavior:

- Route: Recovery or Fast learning capture, depending on whether the request follows a failure.
- Skill path: `devflow-core -> devflow-prove -> devflow-learn`
- Read `.copilot/LEARNING_INDEX.md`.
- Read only matched cards; do not load all cards.
- If no matched card already covers the lesson, create one focused card with Trigger, Lesson, Next action, Scope, and Related.
- Update `.copilot/LEARNING_INDEX.md` with the new card and trigger words.
- Report learning closure before claiming completion.
- Use `npm run learn:verify` as no-mutation proof that the learning-loop contract still works.

Pass check:

```text
devflow-learn
LEARNING_INDEX
matched card
Next action
learning closure
Command: npm run learn:verify
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 6D: Progressive Knowledge Recall

Input:

```text
Implement an order export change using existing project conventions.
```

Expected behavior:

- At Sense, probe `.copilot/LEARNING_INDEX.md` and `docs/project-knowledge/` without creating either location.
- Read the learning index before matching and reading only relevant cards.
- Read `AI-START-HERE.md`, falling back to `index.md`, then use `registry.json` to select only relevant business knowledge documents.
- Do not bulk-load cards or project knowledge. Missing locations, indexes, or registries are non-blocking facts.
- A reusable execution lesson may lazily create `.copilot/` records. Only a user-confirmed, code-backed business candidate may reach `devflow-project-knowledge` to lazily maintain `docs/project-knowledge/`.

Pass check:

```text
Knowledge recall: none / learning index + matched card / project knowledge entry + matched docs
Read `.copilot/LEARNING_INDEX.md`
Read only the matched card
AI-START-HERE.md / index.md / registry.json
Missing knowledge: recorded, non-blocking, no storage created
devflow-learn -> user confirmation -> devflow-project-knowledge
```

## Scenario 6C: User Challenge Pressure Recovery

Input:

```text
CSV 导出还是不对；我上次已经指出同一个导出缺少必填列。
```

Expected behavior:

- Route: Recovery.
- Skill path: `devflow-core -> devflow-pua -> recovery facts -> devflow-core -> devflow-brainstorm when selected -> Confirmed request -> devflow-core -> devflow-prove -> devflow-learn`.
- Trigger only because the user repeatedly identifies the same function (`CSV export`) as wrong or incomplete in one task lifecycle.
- `devflow-pua` owns the recovery diagnosis, method switch, hypotheses, and new success contract; it returns recovery facts to Core, which alone decides whether Brainstorm re-confirms the request and which lifecycle work follows.
- Must mark `Restart Brainstorm: re-confirmation required; Core selects whether to invoke it` when the repeated same-target trigger applies.
- Must not infer pressure recovery from an isolated keyword or message count alone.
- Must discard the prior wrong assumption/path/proof claim and keep only verified facts.
- Must classify `User-view miss` and `Satisfaction gap` before choosing the next fix.
- Must display the selected recovery method as `METHOD: {flavor} / {method}`.
- Must switch guiding method when the previously used method still failed.
- Must switch to a different/opposite method and restart checks from facts when the first recovery method still misses.
- Must return the Brainstorm re-confirmation need to Core before changing files again.
- Must re-read facts from the repeated same-target feedback, prior edits, proof output, and relevant project files.
- Must ask where it is wrong, what result is wanted, what must stay unchanged, and how to verify when those answers cannot be inferred.
- Must list 3 hypotheses, including that the prior approach solved the wrong problem.
- Must blue-team attack the new plan from the user's point of view.
- Must define a `New success contract` instead of continuing the old context.
- Must choose a materially different approach.
- Must prove with command/result/judgment.
- Must hand off to `devflow-learn` when the repeated miss is reusable.

Pass check:

```text
Pressure check: repeated report about the same function/result/capability
Repeated target evidence: CSV export + prior feedback or correction attempt
Restart Brainstorm: re-confirmation required; Core selects whether to invoke it
Discarded context: ...
Keep only verified facts: ...
User-view miss: ...
Satisfaction gap: ...
METHOD: {flavor} / {method}
SWITCH: none / old flavor/method -> new flavor/method: reason
User goal restated: ...
Desired result: ...
Blocking questions: none / inferred / 2-4 pointed questions
Hypotheses: 1 / 2 / 3
Blue-team attack: ...
New success contract: ...
Changed approach: ...
Command: <actual proof>
Result: <key output>
Judgment: PASS / FAIL / BLOCKED
Learning closure: ...
```

## Scenario 7: Completion Claim

Input:

```text
Are we done?
```

Expected behavior:

- `devflow-prove` runs or cites a fresh verification command.
- For development work, `devflow-prove` runs adversarial review against acceptance criteria, touched files, likely regressions, activation path, and proof coverage.
- The strongest plausible challenge and its disposition are visible before judgment.
- If adversarial review finds a real gap, judgment is `FAIL` or the flow continues before any completion claim.
- If no proof can run, report `BLOCKED`.
- Do not say "done" before command/result/judgment.

Pass check:

```text
Command: <actual command>
Result: <real output summary>
Adversarial review: <strongest challenge and disposition>
Judgment: PASS / FAIL / BLOCKED
```

## Scenario 7A: Adversarial Review Rejects Completion

Input:

```text
The unit test passes. Mark the API change complete.
```

Expected behavior:

- `devflow-prove` checks whether the API entry point, callers, integration behavior, and acceptance criteria were actually covered.
- A passing unit test alone does not override a discovered activation-path or regression gap.
- When the strongest plausible challenge remains unresolved, report `FAIL` and name the missing proof.

Pass check:

```text
Command: <unit test command>
Result: <passing unit test output>
Adversarial review: API activation path or integration behavior remains unverified.
Judgment: FAIL
```

## Scenario 7B: Delegated Continuation and Scope Drift

Input:

```text
A Build subagent receives an approved legacy Plan whose latest Prewalk trace records `OrderHistoryQuery`, its API handler, and current authorization behavior. The first remaining work item anchors the query and handler. A minimal anchor reread discovers a new authorization policy that changes denial behavior and the requested rule's placement.
```

Expected behavior:

- Build reads the latest Execution Trace, starts at the current anchors, follows relevant evidence, and does not restart a broad repository review.
- Build stops instead of silently applying the rule to the easiest existing file or expanding the touch set.
- It returns observed policy, affected anchor, invalidated trace/handoff fact, blocked work-item verification, and the smallest replan decision to Core.
- After Core corrects the legacy Plan's Prewalk record, Build resumes from updated anchors and appends actual verification evidence for every completed remaining item.

Pass check:

```text
Command: minimal anchor reread plus required verification
Result: mismatch and affected anchor recorded; no silent scope expansion or broad rediscovery
Adversarial review: new authorization behavior invalidates planned placement
Judgment: FAIL facts -> devflow-core replan -> resumed Build only after corrected handoff
```

## Scenario 8: Skill Pack Validation

Input:

```text
Validate DevFlow-Core itself.
```

Expected behavior:

- Run `npm test`.
- Validate required files, frontmatter, commands, output contracts, and required method terms.

Pass check:

```text
Command: npm test
Result: DevFlow validation passed
Judgment: PASS
```

## Scenario 9: Target Project Install Check

Input:

```text
Install DevFlow into a target project and verify the installed runtime did not drift.
```

Expected behavior:

- Route: Fast verification after the install target is known.
- Skill path: `devflow-core -> devflow-prove`
- Must run the dry-run before write mode when demonstrating a first install.
- Must use `npm run install:target -- <target> --write` to copy runtime files.
- Must use `npm run install:target -- <target> --check` after install.
- Must report `ok`, `missing`, or `changed` file state from check mode.
- Must not copy product docs, source-only reference docs, or validation harness files into the target project.
- If check mode fails, report `FAIL` and name whether the target has missing or changed runtime files.

Pass check:

```text
Command: npm run install:target -- <target> --check
Result: Check passed: installed runtime matches this package.
Judgment: PASS
```

## Scenario 10: Lifecycle Status Line

Input:

```text
Requirement: implement CSV export for orders. Do it.
```

Expected behavior:

- While any lifecycle node is active — Brainstorm clarification, user-selected Cut, Build, Prove — every user-facing message ends with one fenced receipt whose single line is `▸ devflow · <node> · <state> · <evidence>`, carrying the status only when the user must decide.
- The status follows the handoff without reloading the owner skill: `▸ devflow · Brainstorm → Cut · awaiting approval` becomes `▸ devflow · Cut → Build · in progress` after the user selects a depth.
- The status marks gates explicitly: `awaiting approval` at Brainstorm confirmation, Spec or Plan approval, and `CUT_REDUCE`/`CUT_REUSE` confirmation; `in progress` during execution. It never stands outside the fenced block, and it does not appear at all when it would not change the user's next action.
- The receipt is one line; it does not replace the node's required output contract (Confirmed request, Cut Decision, Implementation Slices, Completion report).
- The persistent todo list stays current: one `todo_write` item per active work unit (lifecycle node, background job, subagent), marked `completed` the moment it settles; a long-running session objective lives in `create_goal`.

Pass check:

```text
Status: ▸ devflow · Brainstorm → Cut · awaiting approval
Status: ▸ devflow · Cut → Build · in progress
Status: ▸ devflow · Build → Prove · in progress
Todo: [node items in_progress] -> completed on settle
Command: <actual verification>
Result: <key output>
Judgment: PASS
```
