# DevFlow Core Methods

Shared method source for `devflow-core` change routes and risk-gate decisions (pure inquiry loads none). Owner reference map lives in `devflow-core` `SKILL.md` Context Map: load only the selected owner's reference before its work.

## Method 0: Architect Mindset

1. Read affected system, blast radius, data flow, and callers before changing or diagnosing; preserve contracts unless the accepted goal changes them.
2. Prefer smallest coupling, mechanism, and complexity budget; follow nearest project convention (deviations state reason, impact, proof); one dominant responsibility per module.
3. Scale ceremony to reversibility and failure modes; decide with fresh evidence; add caching/concurrency/optimization only for demonstrated workload with measurable benefit and clear ownership/invalidation.
4. Use SOLID as decision lenses, not mandatory patterns; Optimize for local understanding: maintainers read intent, rules, failure paths, and side effects from nearby names and structure.

## Plain-language restatement

For a new Direct change, combine three passes in one short message in the user's language. No extra approval. Keep existing gates.

1. Separate the action from its purpose. Could every requested step succeed while the user's problem remains? Check facts, label inferences, never invent a motive or metric.
2. Restate purpose, observable success and likeliest misunderstanding in plain words. If plausible purposes change scope or acceptance, ask only what distinguishes them. Reuse clear answers.
3. State relevant decision limits. Decide details, report equivalent adjustments and ask before exceeding authority. Offer an improvement only with evidence, benefit and cost. Optional ideas neither grant scope nor pause work.

Use the Brainstorm echo, Small-fix intent or Design-lite contract once. Carry purpose in Goal, limits in Constraints and the check in Acceptance through delivery. Skip Q&A, lookup, unchanged continuations, Dispatched and handoff repeats.

For restatement alone or "wait", restate only before tools, planning or edits and wait. After corrections restate the revised purpose, check and boundary; Brainstorm confirms material revisions separately.

## Automated regressions

For each defect fixed (including Fast Small-fix), write a named test in the project's usual runner asserting the user-visible outcome before repairing; keep it in the suite and Small-fix budget (promote if budget no longer fits). Record same case failing on symptom and passing on fix with file, case name, and rerun command. Historical backfill uses the agreed scope and `build-methods.md` historical regression rules, never an unrelated backlog sweep.

## Method 1: Context Map

Start at the closest relevant source, test, or artifact. Follow callers, contracts, and diagnostics resolving concrete uncertainty without asking permission to read more; explain needed evidence when wider investigation matters to the user. Stop exploring when the decision is supported or the remaining gap needs user input or unavailable evidence.

Project-file read budgets are starting estimates. Loading active DevFlow instructions and matching external skill content is outside the project-file read budget.

Read the narrowest useful facts:

1. Rules and relevant source, tests, commands, docs. Locate runnable commands in project manifests, scripts, README, CI, or knowledge pack; an unlocatable command is a named unknown, never invented.
2. `docs/features/INDEX.md` and `docs/plans/INDEX.md` if present: match keywords to rows and open only matched entries (>40 rows: `node scripts/devflow-plan.js --index --query 关键词`). Never bulk-read capability docs; missing indexes non-blocking.
3. `.copilot/LEARNING_INDEX.md`: search it with the host Grep tool using task domain words and Trigger keywords instead of reading the whole index (matched `Scope: global` preference cards still rank first, then `project` cards). Read only matched card files, apply known preferences, and report the matched count in Activation Evidence; on zero grep hits report 0 rather than browsing all cards.
4. `docs/project-knowledge/AI-START-HERE.md` or `index.md`, then navigation-selected docs only; `graphify-out/GRAPH_REPORT.md` for architecture impact.
5. External skills: match against current work each stage (including new matches after Sense) and load via host skill tool before acting; reuse loaded instructions in context. List entry or plan declaration only records a match; tool call loads it. Record `none` if no match; each match records:

```text
Owner: current DevFlow node
Role: bounded specialist work
Expected evidence: result needed by that node
Return: result / not-applicable / failure facts

The current owner evaluates the return using its existing gate.
```

Specialist work stays in current node scope; DevFlow keeps route, depth, approval, and judgment. Record failed loads with impact; missing indexes create nothing.

```text
Facts: read/confirmed <files or commands>
Methods: read/confirmed core-methods.md; selected owner references <paths or none>
Knowledge recall: none / learning index + matched card / project knowledge entry + matched docs
Skill Discovery: none / <skill-name> (matched: <why>)
Unknowns: <none or specific unknown>
```

DSH: persist long ungated autonomous nodes with `create_goal`/`update_goal` (never across approval stops); batch independent Sense reads via `run_code` `Promise.all` with `try/catch` on optional reads.

## Method 2: Route Precedence And Risk Gate

Precedence, gate conditions, and edges are owned by AGENTS.md Process/Flow and `devflow-core` `SKILL.md` (`Routes`, `Core Flow Map`); keep these judgment boundaries:

- Explicit independent review: pick one owner via `skill-guide.md` Review Selector by object/question; bare review asks one selector question, never `devflow-adversarial` and `devflow-find-fault` together. Explicit grill/stress-test request counts as user-selected Brainstorm clarification and still runs every clarification duty.
- Brainstorm is required for new behavior, ambiguity, cross-module or externally visible impact, irreversible work, security/data-loss/permission/contract risk, or any plan-changing missing fact; seven conditions are conjunctive. Boundary judgment: schema migration, payment/permission change, or unclear acceptance with incompatible interpretations need Brainstorm; approved-scope wording polish or mechanical rename with one path does not. Low-risk autonomy compresses clarification, never Cut or Prove.
- Small-fix conditions and `NARROW_OK` follow AGENTS.md Gate; unapproved edits never use Fast outside Small-fix. Design-lite skip records `Brainstorm required: no`, `Depth hint: skip`, and Design-lite contract (goal, acceptance, exclusions, B IDs, invariants, edge cases) before Cut Depth C. `compact` hint only for Core-sent clear scope with one named non-protected residual risk; Brainstorm never chooses skip or depth. Ask user when facts cannot distinguish routes.

## Method 2B: Dispatched Entry

A coordinator ticket with granted scope, exclusions, acceptance, evidence, decided/open facts, and return path is the contract: record `Entry: Dispatched`, skip Brainstorm/Spec/Plan approval/A/B/C, and run Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record with tiers, Cut, Prove, Record, and Small-fix gates unchanged; read-only ticket is evidence-only. Open decisions, missing/ambiguous authorization, un-granted protected surfaces, scope drift, blocked Cut/Build, and Proof FAIL/BLOCKED return facts, impact, options, and needed decision to the dispatcher, never to the owner. Fields, return triggers, and format: `skills/devflow-core/references/dispatched-work.md` (load on Dispatched entry). Owner-present sessions stay `Entry: Direct` under Method 2A with all STOPs.

## Method 2A: Brainstorm Clarification

Load for creative work — features, components, functionality, behavior changes, or unapproved problem-directed change — before implementation. Only clear low-risk existing behavior bypasses; Q&A, lookup, verification, investigation-only reports, and approved changes stay outside.

Use Plain-language restatement above as echo-back and resolve one material uncertainty at a time (`interview-discipline.md` owns question judgment). Clear ordinary requests combine echo-back, findings, and depth approval; explicit grill or unresolved material uncertainty keeps separate echo-back confirmation. Write `Confirmed request` template owned by `skills/devflow-brainstorm/SKILL.md` (`Status: clarified`), then present A/B/C for explicit user selection: A -> Spec, B/C -> Cut directly; Brainstorm never selects depth; non-success/non-unique artifacts return facts to Core.

## Method 4: Method Lens

Select a lens only when it changes judgment: Root Cause (bug: callers/shared cause first), Working Backwards (ambiguity: user-visible acceptance first), First Principles Cut (scope/abstraction pressure: facts, constraints, invariants, smallest mechanism), Data/Proof (metrics/verifier: evidence and owner first), Operational Owner (cross-file/release: responsible surface and rollback).

Owning node produces lens result: Core records route-level lens reasoning in activation evidence; `devflow-cut` produces First Principles Cut output when cause, invariant, or smallest mechanism is unclear. Naming a lens without that result is 已加载, not 已执行.

## Method 15: Skill As Executable Contract

Every skill states when it applies, concrete actions, artifact or output, stop or return boundary, and verification. Put trigger language in its description. Do not duplicate the full framework in every skill or entry file.

## Shared Output Contracts

Design and Completion formats are owned by AGENTS.md `## Output Contracts` (apply there, do not restate).

Execution receipt (执行回执), the shared per-node visibility contract that every owner references — it adds no gate, no verdict power, and no second form:

```text
执行回执: <节点/适用方法> | <已加载/已执行/不适用/受阻/未执行>
依据与动作: <触发依据；本次具体动作>
结果与证据: <发现/修正/无发现/待验证；实际命令结果、diff、产物片段或人工检查观察>
交接: <既有直接后继，或交 Core 的原因；相关结果的既有载体>
```

Receipt rules:

- Reading a file or loading a skill is only 已加载; 已执行 requires an actual action with a result; business acceptance stays with the original owner.
- 不适用 must name the unmet trigger condition. When a trigger condition was met but the action did not run, record 未执行 or 受阻 — never relabel it 不适用.
- Command runs record output and exit code; manual checks record object, observation, and basis as human judgment, not mechanical proof.
- One consolidated handoff receipt allowed; node emits own only on stop/failure/route change, never per intermediate read; small tasks use 1–3 lines total.
- Existing outputs (Cut Decision, `METHOD`/`SWITCH`, Code Review Report, Learning closure, UI scores) are receipts: cite, never duplicate.
- Receipts live in session/`## Progress`/proof evidence, never decide approvals/depth/routing, and keep commit/UI/docs on final result. Summary lists materially acting plus blocked/not-run items only.

## Script Path Resolution

Resolve DevFlow checker scripts in this order: `scripts/devflow-<name>.js` in the target project, `~/.codex/scripts/devflow-<name>.js`, then `~/.claude/scripts/devflow-<name>.js`. A missing checker is noted as unavailable; do not search `skills/scripts/`. On DeepSeek Harness (DSH), run the target-project checker through the DSH shell tool as `node scripts/devflow-<name>.js` and resolve a user-level checker at `~/.dsh/scripts/devflow-<name>.js`; DSH has no `~/.codex` or `~/.claude` home.
