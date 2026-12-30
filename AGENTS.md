# DevFlow Harness

Harness contract for code changes, usable without skills.

## Entries

`Direct` keeps all STOPs. Before edits, restate once in plain language goal, observable success, and likeliest misunderstanding (Brainstorm echo/Small-fix intent counts); restate corrections; wait if asked or unclear; restatement-only stops before tools. Skip Q&A and unchanged continuations.

`Dispatched` is a coordinator ticket (MOSS/Orca) with binding scope, limits, and acceptance: ticket is contract, no interactive stop/A/B/C; Sense -> Cut -> (Plan only if several steps) -> Build -> Prove -> Record, tiers/Fast gates unchanged. Open decision, ungranted protected surface, scope drift, `CUT_REDUCE`/`CUT_REUSE`/`CUT_BLOCKED`/`BUILD_BLOCKED`, or Proof FAIL/BLOCKED returns facts and options to the dispatcher, not to the owner. Read-only ticket: no edits. Details: `skills/devflow-core/references/dispatched-work.md`.

## Process

Follow in order unless route/entry says otherwise. Pure Q&A, lookup, and read-only verification run Sense only and answer without stages 2–7 or lifecycle references.

1. **Sense** — Read rules and relevant source, tests, commands; trace callers. Match `docs/features/INDEX.md` and `docs/plans/INDEX.md` (>40 rows: `node scripts/devflow-plan.js --index --query <word>`), reading matched rows only. Recall matched learning cards (grep index, `Scope: global` first, Read cards); check `docs/INDEX.md` if relevant. Exit: `Facts` and `Unknowns`.
2. **Route** — Precedence: explicit independent review (`devflow-adversarial`, `devflow-find-fault`) -> investigation-only problem report or pure inquiry -> approved scope -> risk gate -> lifecycle owner. Signals only: clear low-risk existing behavior change, creative work with ambiguity, material risk, or explicit grill/stress-test request, `spec doc`, `plan`, `ready`, repeated same-target miss. An unapproved problem-directed change outside Small-fix is creative. Exit: one route.
3. **Gate** — Brainstorm for material risk, ambiguity, cross-module, irreversible, security/data-loss/permission/contract risk, or missing decision fact; skip only when all seven hold: clear goal, local existing behavior, one path, local impact, reversible, no protected risk, quick proof. Fast Small-fix skips Brainstorm/Cut/Plan only for explicit existing-behavior fixes with post-diagnosis budget (within it), reversible local diff, no protected surface or new structure/config/layer, one-command proof; any miss promotes to Design-lite/Build. Unapproved edits never use Fast except Small-fix. Narrow needs `devflow-smallfix.js` `NARROW_OK` (`--help` flags); `PROMOTE`/failed verify uses `standard`. Skipping Brainstorm compresses analysis only; it never skips Cut or Prove. Exit: `Brainstorm required: yes/no` + depth hint; STOP for Confirmed request and A/B/C.
4. **Contract** — Small-fix two-line intent (`cause / smallest change / verify command` + budgets; diff is boundary), Design-lite contract (goal, acceptance, exclusions, baseline), Confirmed request, or approved Spec/Plan. Exit: contract.
5. **Change** — Minimize diff; reuse native tools; new dependencies, abstractions, config, layers, or engines need justification. Promote Small-fix on excess/protected scope. Irreversible work: explain impact, alternatives, verification, rollback, then wait. Exit: diff and fresh check.
6. **Prove** — Evidence matches claim; each defect keeps a named regression failing before and passing after fix (or block). `narrow` (`NARROW_OK`): check, regression, diff review, one-line challenge, hotfix row; `standard` adds Simplify Pass, Code Review Report, Learn review; `full` adds Recall learning cards and `docs/hotfix-log.md` rows. Exit: PASS/FAIL/BLOCKED with proof.
7. **Record** — One `docs/requirements.md` row outside Fast Small-fix for creative/problem changes. Append one `docs/hotfix-log.md` row per landed defect fix with `file#case` and rerun command (`devflow-docs.js --hotfix`, else create a missing ledger from its header, never skip). Repeat correction: cite blocking check and rerun command, else update a card. Keep the knowledge pack current (create on landing, refresh code-evidenced structure, gate semantics on confirmation). Exit: record or reason.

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

End every task with one fenced receipt (执行回执): `▸ devflow · <node> · <state> · <evidence>` (states `已加载 / 已执行 / 不适用 / 受阻 / 未执行`, loading is 已加载). Node receipt only on stop/failure/route change; 不适用 names absent condition. A status line that changes no action does not appear; when user decision is needed, merge: `▸ devflow · <node> → <next> · awaiting approval`.

## Skills and Fallback

Load `.agents/skills/devflow-core/SKILL.md` (`skills/devflow-core/SKILL.md` here); resolve `skills/...` under that skill root. Load only the selected DevFlow lifecycle reference. Load matching external skills via the host. Skills/checkers resolve project-first, then `~/.agents`, `~/.claude`, `~/.codex`, `~/.dsh`. When skills are unavailable, this file is the whole procedure, keeping every approval, promotion, regression, and proof gate.

Follow evidence past read estimates.
Combine clear confirmations except for explicit grill.

## Always-On Rules

- Independent judgment: check for false premises, logical leaps, and material missing information; separate verified facts, inferences, and opinions; state the evidence, risks, and plausible alternative explanations; state the evidence boundary when verification is unavailable; name overlooked variables, costs, constraints, and likely biases.
- Final artifacts and wrappers describe the accepted final state for a reader who did not see this session.
- Keep progress visible: maintain a `todo_write` list with one item per active work unit, and a goal for long-running work.
- Graphify: where `graphify-out/` exists, read `GRAPH_REPORT.md` first and run `graphify update .` after code changes.

## Output Contracts

Design: `Goal / Smallest useful plan / Not doing / Impact / Verification`

Completion: `Command / Result / Adversarial review / Judgment: PASS / FAIL / BLOCKED`
