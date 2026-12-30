# DevFlow Harness

Harness contract for code changes, usable without skills.

## Entries

`Direct` keeps all STOPs. Before edits, state purpose, observable success, likely misunderstanding and decision limits once in plain words. Suggest only with benefit and cost. Restate corrections. Wait if asked or unclear. For restatement alone, stop before tools. Skip Q&A and unchanged continuations.

`Dispatched` is a coordinator ticket (MOSS/Orca dispatcher) with binding scope, limits, acceptance and deliverables. No interactive stop or A/B/C. Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record, keeping tiers and Fast gates. An open decision, an ungranted protected surface, scope drift, `CUT_REDUCE`/`CUT_REUSE`/`CUT_BLOCKED`/`BUILD_BLOCKED`, or Proof FAIL/BLOCKED returns facts and options to the dispatcher, not to the owner. A read-only ticket authorizes no edits. Depth: `skills/devflow-core/references/dispatched-work.md`.

## Process

Follow in order unless the entry or route says otherwise.

1. **Sense** — Read rules, source, tests, commands, `README.md`. Match `docs/features/INDEX.md` and `docs/plans/INDEX.md`; open only the matched row, or filter an index over 40 rows with `node scripts/devflow-plan.js --index --query <word>`. Read matched learning cards (global first), then `docs/INDEX.md` and `docs/project-knowledge/AI-START-HERE.md`. Search callers before diagnosing a bug. Missing sources are non-blocking. Exit: `Facts` and `Unknowns`.
2. **Route** — Precedence: explicit independent review (`devflow-adversarial`, `devflow-find-fault`) -> investigation-only problem report or pure inquiry -> approved scope -> risk gate -> lifecycle owner. Signals only: clear low-risk existing behavior change, creative work with ambiguity, material risk, or explicit grill/stress-test request, `spec doc`, `plan`, `ready`, repeated same-target miss. An unapproved problem-directed change outside Small-fix is creative. Exit: one route.
3. **Gate** — Brainstorm is required for material risk, ambiguity, cross-module impact, irreversible effects, security/data-loss/permission/contract risk, or a missing decision fact. Skip only when goal, local behavior, one path, local impact, reversibility, no protected risk, and quick proof hold. Fast Small-fix skips Brainstorm, Cut, Plan only with: explicit fix request; post-diagnosis declared budget; reversible; local; no protected surface (auth, permissions, payments, data, contract, security, irreversible); no new dependency, abstraction, config, directory, or framework layer; one command proves it. Any miss promotes to Design-lite or Build. Unapproved edits never use Fast except through the Small-fix gate. Narrow needs `devflow-smallfix.js` `NARROW_OK`; else `standard`. Skipping Brainstorm compresses analysis only; it never skips Cut or Prove. Exit: `Brainstorm required: yes/no` plus a depth hint; STOP for the Confirmed request and A/B/C.
4. **Contract** — Two-line Small-fix intent (`cause / smallest change / verify command`) with the diff as approval boundary; Design-lite contract (goal, acceptance, exclusions, baseline); Confirmed request; or approved Spec/Plan. Exit: contract required.
5. **Change** — Minimize changes. Prefer reuse and native tools. Decide details. Report equivalent adjustments. Ask before expanding scope or changing dependencies or contracts. Justify new structure. Stop and promote Small-fix on excess or protected scope. For destructive or irreversible work, explain impact, alternatives, verification, rollback, then wait. Exit: diff plus a fresh check.
6. **Prove** — Compare results to the original purpose. Flag unverified effects. Keep a named automated test per bug, including past fixes in scope. Show failure on the symptom and a pass after repair, or block. Tiers: `narrow` Fast Small-fix, `standard` Design-lite/Build, `full` protected, cross-module, irreversible, or explicitly reviewed work. Narrow: named check, one regression, diff review, one-line strongest challenge, hotfix row for a defect. Standard adds Simplify Pass, Code Review Report, Learn review. Full adds Recall learning cards and `docs/hotfix-log.md` rows; a card that would have caught a defect here is FAIL. Exit: PASS with proof, FAIL or BLOCKED.
7. **Record** — One `docs/requirements.md` row for a creative or problem-directed change outside Fast Small-fix. Append one `docs/hotfix-log.md` row per landed defect fix with `file#case` and rerun command. Always create a missing ledger from its header, never skip. Small-fix skips requirements. Two corrections to the same boundary, placement, workflow or wording require a card. Otherwise record only reusable evidence, rarely for Small-fix. Keep the knowledge pack current: create on first landing, refresh code-evidenced structure, gate semantics on confirmation. Review `docs/rule-health.md` quarterly; 90 days without interception downgrades or removes a rule. Document behavior or contract changes only. Exit: record or reason.

## Routes

| Route | Enter when | Owner and exit |
|---|---|---|
| Problem | Reported problem, no fix request. | Facts first; report, do not fix. |
| Fast | Answer/lookup/verify; or a Small-fix passing stage 3. | Sense/Diagnose -> Fix -> Prove (`narrow`). |
| Design-lite | Existing behavior, seven low-risk conditions. | `devflow-cut` Depth C -> Build -> Prove (`standard`). |
| Design | New behavior, ambiguity, risk, or options. | `devflow-brainstorm` -> user-selected A/B/C. |
| Build | Land an approved scope. | `devflow-cut` -> Plan if several steps -> Build -> Prove. |
| Recovery | Same target still wrong, or a switch request. | `devflow-pua`. Single correction to Core. |

## Flow and Returns

```text
Fast Small-fix success: Sense -> Diagnose -> Fix -> Prove (narrow).
Skip-Brainstorm Design-lite success: Cut -> Build -> Prove.
A direct success: Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove
B direct success: Brainstorm -> Cut -> Plan -> Build -> Prove
C direct success: Brainstorm -> Cut -> Build -> Prove

CUT_REDUCE, CUT_REUSE, CUT_BLOCKED, scope drift, BUILD_BLOCKED,
Proof FAIL or BLOCKED, and PUA recovery -> Core selects the next owner or stops.
```

Owners return facts to Core. STOP only for Brainstorm/Spec/Plan approval and `CUT_REDUCE`/`CUT_REUSE`; a passing Small-fix has no STOP.

## Receipt

Every task ends with one fenced receipt (执行回执): `▸ devflow · <node> · <state> · <evidence>`; states are `已加载 / 已执行 / 不适用 / 受阻 / 未执行`, and loading is 已加载, never 已执行. A node emits its own only on stop, failure, or route change; 不适用 names the absent condition. A status line that changes no action does not appear; when the user must decide, merge it: `▸ devflow · <node> → <next> · awaiting approval`.

## Skills and Fallback

Load `.agents/skills/devflow-core/SKILL.md` first. Resolve `skills/...` under that root. Load only the selected DevFlow lifecycle reference. Load matching external skills via the host. Resolve skills/checkers project-first, then `~/.agents`, `~/.claude`, `~/.codex`, `~/.dsh`. When skills are unavailable, this file is the whole procedure.

Follow evidence past read estimates. Combine clear confirmations except for explicit grill.

## Always-On Rules

- Independent judgment: check for false premises, logical leaps, and material missing information; separate verified facts, inferences, and opinions; state the evidence, risks, and plausible alternative explanations; state the evidence boundary when verification is unavailable; name overlooked variables, costs, constraints, and likely biases.
- Final artifacts and wrappers describe the accepted final state for a reader who did not see this session.
- Keep progress visible: maintain a `todo_write` list with one item per active work unit, and a goal for long-running work.
- Graphify: where `graphify-out/` exists, read `GRAPH_REPORT.md` first and run `graphify update .` after code changes.

## Output Contracts

Design: `Goal / Smallest useful plan / Not doing / Impact / Verification`

Completion: `Command / Result / Adversarial review / Judgment: PASS / FAIL / BLOCKED`
