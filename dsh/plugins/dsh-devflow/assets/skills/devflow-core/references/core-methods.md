# DevFlow Core Methods

This is the shared method source loaded by `devflow-core` before route selection. It contains only the invariants needed by every route. Load the selected owner reference from the map below before applying lifecycle-specific rules.

## Method 0: Architect Mindset

Apply these principles to every route:

1. Read the affected system and blast radius before changing it.
2. Preserve contracts unless the accepted goal requires a contract change.
3. Prefer the smallest necessary coupling and mechanism.
4. Trace data and callers before diagnosing a bug.
5. Scale ceremony to reversibility and failure modes.
6. Treat complexity as a limited budget.
7. Use fresh evidence, not intuition, for completion claims.
8. Prefer the nearest established project convention before introducing a new pattern; a deliberate deviation states its reason, impact, and proof.
9. Give each type or module one dominant responsibility; split, merge, or abstract only when responsibilities, dependencies, lifecycle, or likely change reasons materially differ.
10. Evaluate caching, optimization, and concurrency against demonstrated workload or a concrete failure mode; add them only with measurable benefit plus clear ownership, invalidation, and consistency behavior.
11. Optimize for local understanding: a maintainer familiar with the project should be able to identify business intent, key rules, failure paths, and side effects from nearby names and structure.
12. Apply SOLID and platform best practices as decision lenses, not mandatory patterns. A simpler solution is preferred when it preserves correctness, readability, maintainability, contracts, and required performance.

## Capability Map

| Need | Runtime owner | Load when |
|---|---|---|
| Context, route choice, clarification, small-boundary, method lens, skill contract | this file | every `devflow-core` route |
| Dispatched ticket fields, return triggers, delivery format | `skills/devflow-core/references/dispatched-work.md` | `Dispatched` entry only |
| Reuse, root cause, native, overbuild, debt | `skills/devflow-cut/references/cut-methods.md` | user-selected A/B/C direct entry or Core exception selection |
| Spec or Plan | `skills/devflow-spec/references/spec-plan-methods.md` | A direct Spec / A/B direct Plan or Core exception selection |
| Build minimal change and implementation slices | `skills/devflow-build/references/build-methods.md` | C `CUT_PASS`, approved A/B Plan, or Core exception selection |
| Proof and recovery | `skills/devflow-prove/references/proof-recovery-methods.md` | completed Build direct Prove or Core exception selection |
| Learning-card lifecycle | `skills/devflow-learn/SKILL.md` | Prove PASS review or reusable correction |

## Plain-language restatement

For restatement alone or an explicit wait, reply with only the understanding and wait before tools, plans or edits.

For a new Direct change, combine three passes in the existing interaction before edits. No extra approval or questionnaire. Use the user's language, short sentences and your own words. Express the result naturally in one message when clear. Skip jargon, skill names and empty headings.

1. **Understand the task.** Separate the requested action from the problem it should solve. Who benefits and what should change for them? Could every requested step succeed while the user's problem remains? Check project facts first. Keep explicit requirements binding. Label inferences and never invent a motive or metric.
2. **Restate the outcome.** Say what the user wants, why it matters, how they can tell it worked and the likeliest misunderstanding. Use a concrete scope boundary when the request is clear. If two plausible purposes change scope or acceptance, ask the one question that separates them before editing. Do not ask the user to repeat a clear purpose.
3. **Set decision boundaries.** Name the relevant choices you can make and the change that would need approval. Decide routine details within scope. Report equivalent adjustments and why they preserve the outcome. Pause the affected work before changing scope, business rules, acceptance, public interfaces, dependencies or protected surfaces beyond authorization. Consider a simpler or more useful approach. Offer it only with concrete benefit and cost. Do not pause for optional suggestions. Suggestions grant no authority.

For simple work, one or two sentences in the Small-fix intent or Design-lite contract suffice. For ordinary work combine the echo and any required approvals where allowed. For complex work explore consequential trade-offs in Brainstorm. Keep all existing gates. Carry purpose in Goal, decision limits in Constraints and the observable check in Acceptance through handoffs. Prove checks the same outcome.

- After a correction, restate the corrected purpose, check and boundary. Discard superseded assumptions. Keep Brainstorm's confirmation for material corrections.
- Skip Q&A, lookup, unchanged continuations and Dispatched tickets. Reuse settled context for approved work, never repeat it at each handoff.

“你想让财务能打开空账单核对金额，没订单时应显示 0。我会沿用现有显示格式，涉及结算规则的改动先跟你确认。”

## Automated regressions

For each defect being fixed, including a Fast Small-fix, turn the reported failure into a named test before repairing it. Use the project's usual runner and assert the outcome that matters to the user. Keep the case in the suite. Record the same test failing on that symptom and passing on the fix, with its file, case name and rerun command. Include the test in the Small-fix budget. If it no longer fits, promote the fix.

When asked to cover past bugs, use the agreed scope and read its hotfix rows, issue reports and fix history. Follow the historical regression instructions in `skills/devflow-build/references/build-methods.md`. A routine change does not authorize an unrelated backlog sweep.

## Method 1: Context Map

Start at the closest relevant source, test, or artifact. Follow callers, contracts, and diagnostics that can resolve a concrete uncertainty without asking permission to read more. When a wider investigation matters to the user, explain what evidence you still need and why. Stop exploring when the decision is supported or the remaining gap requires user input or unavailable evidence.

Any project-file read budget is a starting estimate. Loading active DevFlow instructions and matching external skill content is outside the project-file read budget.

Read the narrowest useful facts:

1. Project rules and relevant source, tests, commands, and current docs. Locate runnable commands in the project's own manifests, scripts, README, CI config, or knowledge-pack playbook; a command you cannot locate is a named unknown, never an invented verification command.
2. `docs/features/INDEX.md` and `docs/plans/INDEX.md` when present: match the task keywords against the index rows and read only the matched row's entry file or ledger section; an index over 40 rows is filtered with `node scripts/devflow-plan.js --index --query 关键词`. Do not bulk-read capability documents. Missing indexes are non-blocking.
3. `.copilot/LEARNING_INDEX.md`: match `Scope: global` preference cards first (few, cross-project), then `project` cards whose Trigger and Scope match. Apply known preferences and report the count in Activation Evidence.
4. `docs/project-knowledge/AI-START-HERE.md` or `index.md`, then only navigation-selected documents.
5. `graphify-out/GRAPH_REPORT.md` when architecture impact is in scope.
6. Available environment skills. In each participating stage, match against the work at hand, including skills that become relevant after Sense. Use the host skill mechanism before the relevant decision or action. Reuse loaded instructions in the same context. A list entry or plan declaration records a match; the tool call loads its instructions. With no match, record `none` and continue. For each match, record the bounded-work contract:

```text
Owner: current DevFlow node
Role: bounded specialist work
Expected evidence: result needed by that node
Return: result / not-applicable / failure facts

The current owner evaluates the return using its existing gate.
```

A specialist result stays within the current node's work and approved scope. DevFlow retains route, depth, approval, handoff, and final judgment. Record a missing skill or failed load with its impact. Continue when the current work can proceed without it.

Missing indexes or references are non-blocking and must not create storage.

```text
Facts: read/confirmed <files or commands>
Methods: read/confirmed core-methods.md; selected owner references <paths or none>
Knowledge recall: none / learning index + matched card / project knowledge entry + matched docs
Skill Discovery: none / <skill-name> (matched: <why>)
Unknowns: <none or specific unknown>
```

On DeepSeek Harness (DSH), a long autonomous node — a multi-command Problem or Fast investigation, or Prove evidence gathering with no user gate — may persist its objective with the `create_goal` / `update_goal` tools so it survives context compaction. Never use a goal to span the gated creative lifecycle (Brainstorm clarification, Spec or Plan approval stops): those remain explicit user gates.

On DeepSeek Harness code mode (PTC, `run_code`), batch the independent Sense reads above into one program with `Promise.all` (read-only calls may overlap) and `print` only the needed fields instead of dumping full text, so the summary lands in the compaction head. Split into multiple calls when a later read depends on an earlier result. Wrap optional reads — missing indexes or matched cards — in `try/catch` around `ToolCallError` so a missing source stays non-blocking.

## Method 2: Route Precedence And Risk Gate

Evaluate in this order: explicit independent review or explicit grill/stress-test request -> investigation/pure inquiry -> approved scope -> risk gate -> route owner. An explicit independent review selects one owner by object and question from the Review Selector in `skill-guide.md`; a bare review request asks one selector question and never starts `devflow-adversarial` and `devflow-find-fault` together by default. An explicit grill/stress-test request counts as user-selected Brainstorm clarification and still runs every clarification duty. Keywords are signals, not decisions.

Brainstorm is required for new behavior, ambiguity, cross-module or externally visible impact, irreversible work, security/data-loss/permission/contract risk, or any missing fact that could change the plan. A clear existing-feature change may enter Cut directly only when every low-risk condition holds: clear goal, existing local behavior, one plausible path, local impact, reversible change, no security/data-loss/permission/contract risk, and quick proof. The absence of one condition is enough to keep Brainstorm controlled.

Unapproved edits never use Fast except through the Small-fix gate. A skip records `Brainstorm required: no` and `Depth hint: skip`, writes a Design-lite contract (goal, acceptance, exclusions, required behaviors with B IDs, invariants, edge cases), and enters Cut at Depth C. Compact is only for a Core-sent hint where goal, scope, and acceptance are already clear and one named residual risk remains that is not security, data-loss, permission, contract, or irreversible work. Core never lets Brainstorm choose skip or depth.

Fast Small-fix: after diagnosis, an explicit fix/change request for existing behavior, a declared files/lines budget with actual within it, reversible, local, no protected surface, no new structure, and one-command proof including a named automated regression for a bug. It skips Brainstorm, Cut, and Plan, proves at `narrow`, and creates no requirements row; any miss promotes to Design-lite or Build.

Low-risk autonomy compresses clarification; it does not authorize implementation. Cut still checks reuse, native options, overbuild, diff, and scope, and Prove still requires fresh evidence and adversarial review.

## Method 2B: Dispatched Entry

A coordinator ticket (MOSS, Orca dispatcher, or supervising agent) that carries granted scope, exclusions, acceptance, evidence, decided/open facts, and a return path is the contract; the owner is not in the session. Skip Brainstorm, Spec, Plan approval, and the A/B/C gate instead of inventing them, and run Sense -> Cut -> (Plan only when several steps) -> Build -> Prove -> Record.

- Cut, Prove, Record, and the proof tier rules are unchanged; Fast stays gated by the Small-fix conditions and `NARROW_OK`.
- A read-only ticket is evidence-only; edits need explicit authorization.
- Return missing or ambiguous authorization, decision-impact unknowns, un-granted protected surfaces, scope drift, `CUT_REDUCE`/`CUT_REUSE`/`CUT_BLOCKED`/`BUILD_BLOCKED`, and Proof FAIL/BLOCKED as facts, impact, options, and the decision needed to the dispatcher, never to the owner. Finish what the ticket determines while waiting.
- Load `skills/devflow-core/references/dispatched-work.md` for ticket fields and the delivery format.

A direct session (owner present) keeps Method 2A and every user STOP.

## Method 2A: Brainstorm Clarification

When Core selects Brainstorm for creative work — creating features, building components, adding functionality, modifying behavior, or defining an unapproved problem-directed change — load it before implementation. Clear low-risk existing behavior is the only creative-work bypass. Pure Q&A, lookup, verification, investigation-only reports, and already approved changes remain outside this entry gate.

Read relevant facts, use the plain-language restatement as the echo-back, and resolve one material uncertainty at a time. A clear ordinary request may combine the echo-back, findings, and depth approval. An explicit grill or unresolved material uncertainty keeps the separate echo-back confirmation. Finish with this artifact:

```text
Confirmed request:
- Goal: <outcome and purpose>
- Scope: ...
- Out of scope: ...
- Constraints: <fixed boundaries and decisions reserved for the user>
- Acceptance: <observable result>
- Open questions: ...
- Status: clarified
```

After the fixed summary, Brainstorm presents A/B/C for an explicit user selection. A directly enters Spec; B and C directly enter Cut. Brainstorm never selects the depth itself. All non-success or non-unique artifacts return facts to Core for routing.

## Method 3: Small Request Boundary

Use Fast for inquiry, verification, or a Small-fix that passes the gate; unapproved edits enter Fast only through that gate. Design-lite is the skip-Brainstorm path for an existing feature after the seven-factor gate passes. Choose full Design when behavior, options, contracts, modules, compatibility, or rollback are unclear. Ask the user to choose when facts cannot distinguish the route.

## Method 4: Method Lens

Select one lens only when it changes execution judgment:

| Lens | Use when | Action |
|---|---|---|
| Root Cause | Bug or regression | Search callers and shared cause before proposing a fix. |
| Working Backwards | Product or workflow ambiguity | Start from a user-visible acceptance result. |
| First Principles Cut | Problem solving, bug fixing, architecture, scope, or abstraction pressure | Reduce to facts, constraints, invariants, and smallest mechanism. |
| Data/Proof | Metrics or verifier-sensitive work | Define evidence and owner before implementation. |
| Operational Owner | Cross-file or release work | Name responsible surface and rollback or follow-through evidence. |

A lens is selected only where it changes judgment, and its result belongs to the node that owns the work: Core records route-level lens reasoning in its activation evidence, and `devflow-cut` runs the First Principles Cut output (facts, constraints, invariants, smallest mechanism) when cause, invariant, or the smallest mechanism is unclear. Naming or selecting a lens without the owning node's result is 已加载, not 已执行 — the receipt carries the lens's actual output.

## Method 15: Skill As Executable Contract

Every skill must state when it applies, concrete actions, artifact or output, stop or return boundary, and verification. Put trigger language in its description. Do not duplicate the full framework in every skill or entry file.

## Shared Output Contracts

Design:

```text
Goal: ...
Motivation: ...
Smallest useful plan: ...
Not doing: ...
Impact: ...
Verification: ...
```

Completion:

```text
Command: ...
Result: <observed outcome against purpose, evidence and limits>
Adversarial review: ...
Judgment: PASS / FAIL / BLOCKED
```

Execution receipt (执行回执), the shared per-node visibility contract that every owner references — it adds no gate, no verdict power, and no second form:

```text
执行回执: <节点/适用方法> | <已加载/已执行/不适用/受阻/未执行>
依据与动作: <触发依据；本次具体动作>
结果与证据: <发现/修正/无发现/待验证；实际命令结果、diff、产物片段或人工检查观察>
交接: <既有直接后继，或交 Core 的原因；相关结果的既有载体>
```

Receipt rules:

- Reading a file or loading a skill is only 已加载; 已执行 requires an actual action with a result. Execution完成 is not business acceptance; judgment stays with the original owner.
- 不适用 must name the trigger condition that was not met. When a trigger condition was met but the action did not run, record 未执行 or 受阻 — never relabel it 不适用.
- With a command, record that run's output and exit code; a manual check records the inspected object, the observation, and its basis, marked as human judgment rather than mechanical proof.
- A task may use one consolidated receipt at handoff; a node emits its own only on stop, failure, or route change. Ordinary intermediate reads are not re-announced. Small tasks run 1-3 receipt lines total, never a full per-capability checklist.
- Fully existing outputs — the Cut Decision, `METHOD`/`SWITCH`, the Code Review Report, a Learning closure, the six-axis UI scores in proof evidence — are themselves receipts: the summary cites them instead of duplicating a form.
- Receipt content stays in the session receipt, existing `## Progress`, or proof evidence; commit text, product UI, and document bodies keep describing the final result. The receipt itself has no verdict power over approvals, depth, or lifecycle routing.
- In the completion summary, list the applicable capabilities that materially acted with their evidence, plus blocked or not-executed items; request-driven reviews, Audit, and Loop are not re-listed as untriggered.

## Script Path Resolution

Resolve DevFlow checker scripts in this order: `scripts/devflow-<name>.js` in the target project, `~/.codex/scripts/devflow-<name>.js`, then `~/.claude/scripts/devflow-<name>.js`. A missing checker is noted as unavailable; do not search `skills/scripts/`. On DeepSeek Harness (DSH), run the target-project checker through the DSH shell tool as `node scripts/devflow-<name>.js` and resolve a user-level checker at `~/.dsh/scripts/devflow-<name>.js`; DSH has no `~/.codex` or `~/.claude` home.
