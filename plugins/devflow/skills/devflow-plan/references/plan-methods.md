# Plan Methods

Use this reference after `skills/devflow-spec/references/spec-plan-methods.md` and before writing a Plan Pack. It defines the smallest handoff that lets another executor continue approved work without repeating broad repository discovery.

## Depth Ledger

Read the shared `skills/devflow-core/references/depth-ledger.md` before splitting tasks. `full` depth needs explicit anchors, migration/rollback, and coverage; a `narrow` feature can stay single-slice with one verification. An open decision-impact unknown returns to Brainstorm instead of becoming a plan task.

## Touch Set

Before settling technical choices or drafting tasks, consider Cut's `External Skills` and match the host's available skills against the planned work. Load matches via the host per Method 1 in `core-methods.md`, reusing instructions already in context. Apply the findings within Cut scope and carry the declarations, including new matches, in the plan header. Turn relevant findings into checks in the affected tasks.

State the intended touch set once, before tasks: the files and the responsibility each one carries. Reuse the nearest owner when it already has the responsibility. If no target can hold the responsibility without a materially different concern, return the fact to Core instead of inventing a generic abstraction.

The v2 Plan Pack has no `File Structure` table, and a legacy plan keeps its own. The per-task `Files` rows are the touch set; a global table would only restate them.

## Delivery Unit

Split by delivery unit, not by file or by step: one task = one independently verifiable deliverable.

- Splitting test: if `Acceptance` needs `且`/`and` to join two independently verifiable results, they are two delivery units — split them.
- Mirror test: the same rule edited across several files is one delivery unit; do not split it per file.
- Right-sizing test: a task is the smallest unit worth a fresh reviewer's gate — split only where a reviewer could meaningfully reject one task while approving its neighbor; fold setup, configuration, scaffolding, and documentation into the task whose deliverable needs them.
- `Acceptance` states one observable result. The checker fails a v2 task whose `Acceptance` contains a `；`/`;` separator outside backtick code spans as the conservative static proxy for this rule; it applies while the plan is active (draft/approved/in-progress), while done plans stay historical records. The semantic tests above still govern mirrored and independently verifiable cases.
- Handoff density: when the mechanism cannot be inferred from the task's named anchors — a different session or model executes the plan — `Change` carries the smallest runnable mechanics (pseudocode, exact replacement, or key fragment); otherwise it stays intent plus boundary.
- No fixed total line cap: plan length grows with the number of delivery units; the six-field shape keeps each task slim.

## Task Rows

Each task carries exactly six fields:

```text
Task: <short, independently understandable title>
Files: <Create / Modify / Test rows with path and symbol or stable anchor>
Interfaces: <Consumes and Produces rows; only when Execution mode is single-subagent or fan-out>
Change: <what changes and its boundary>
Acceptance: <specific observable condition>
Verify: <command or manual scenario with trigger, input, and expected result>
Not doing: <scope excluded by this task>
```

`Change` states the executable intent. Add exact mechanics (pseudocode, exact replacement, or key fragment) only when the change crosses a module contract, is irreversible, touches security or data boundaries, or the mechanism cannot be inferred from the task's named anchors by a different session or model. Otherwise the executor chooses the smallest implementation inside the task boundary. This is the deliberate trade: the plan stops pre-deciding every edit, and Build regains bounded implementation authority. That trade is the fix for the bloated-plan problem, not a relaxation of proof.

Investigation evidence belongs in `## Recon`, as a command plus the output it produced. A learning card still carries only what stays reusable across tasks; a one-off anchor location or a measured baseline is not reusable and has no other home, which is why the plan records it.

### Evidence Admission

Every evidence item the plan requires is admissible at one of two levels:

- **Level 1** — a re-runnable command plus the output it actually produced. A later session can re-run it and compare.
- **Level 2** — a mechanical copy from an existing artifact: a path that exists, or a string that really appears in the source document.

Pointing at an existing path or symbol is not sufficient on its own, because it proves the anchor exists rather than that it was used. A free prose assertion is never sufficient as the only evidence, because a fabricated one reads exactly like a real one. This is the rule that separates a plan carrying evidence from a plan carrying the appearance of evidence.

### Recon (侦查记录)

`## Recon` records the bounded read the author performed: anchors located, baseline values measured, known risks and stop conditions. Each line pairs a backticked command with that command's output. Write `none` with a reason only when the plan genuinely needed no bounded read.

### Global Invariants

`Not doing` carries the plan's project-level invariants alongside its per-plan exclusions. Every clause traces to the approved `Source` document's Non-goals or to the `Cut` line; when the two disagree, the `Cut` line wins. No separate global-constraints field exists, because this field already holds that material.

### Cross-Task Handoff

The `Interfaces` block is required when `Execution mode` is `single-subagent` or `fan-out`, and omitted under `sequential`. The trigger is a mechanical fact read from the plan header, never an author judgement, so it cannot decay into "fill it when it seems useful".

## Baseline And Coverage

Every active plan (`draft`, `approved`, `in-progress`) carries two header sections:

```text
## Baseline
- B1 <observable behavior> → <acceptance>

## Coverage
| B | Tasks |
|---|---|
| B1 | 1 |
```

- A Baseline row is one observable behavior the user would accept, not an implementation step; copy the B IDs from the Confirmed request or the A-branch Spec Requirements.
- Coverage maps every B to at least one task number; every task number must exist. A missing section, missing B, unknown B, or unknown task number fails the checker.
- `done` and legacy plans keep the old rules; existing plans are never migrated.

## Progress Table

Close the plan with one row per task:

```text
| # | Task | Status | Evidence |
|---|---|---|---|
| 1 | <task title> | todo | - |
```

Status values are `todo`, `doing`, and `done`. Build flips the row it is working on and fills the evidence with the command and key result. Prove writes `Status: done` and `Landed:` on `PASS`. A `done` row without evidence fails the checker, and a plan whose header `Status` is `done` requires every row to be `done`. The table is why an interrupted session can resume: the next reader sees exactly what landed and what did not.

## Execution Handoff

An executor — the main agent itself, one delegated subagent, or one fan-out subagent — receives the current task's six fields, plus the `Interfaces` block when the plan's execution mode is a subagent mode. It may read the task's named anchors and one directly changed neighbor to choose the smallest implementation; it must not broadly rediscover the repository, redesign outside the task boundary, silently repair the plan, or expand the touch set.

When an edit cannot be applied, a `Verify` fails, or a bounded read finds changed contract behavior, the executor returns the observed difference — affected file/anchor, actual behavior, blocked verification, and the smallest replan decision — as facts to `devflow-core`. It never guesses past a mismatch.

The executor also receives any header `External Skills` declarations. It checks the current task for new matches even when the header is missing or says `none`. Each specialist's returned facts — result, not-applicable, or failure — belong to task Progress evidence and travel with the merged handoff into Prove. Loading without a result stays 已加载. Record a relevant skill that did not run as 未执行 or 受阻.

### Fan-out

When the plan's `Execution mode` is `fan-out`, one Build orchestrator partitions tasks into parallel groups and dispatches each task to a subagent. Every subagent receives only its own task's six fields, reads its anchors, edits its task's `Files`, runs its task's `Verify`, flips its Progress row, and returns evidence or failure facts. Two tasks may run in parallel only when their `Files` touch disjoint file/symbol sets and neither task's `Change` consumes what the other produces; tasks sharing a file/symbol or with a dependency run in sequence. The orchestrator merges returned results, reconciles cross-task overlap, and enters Prove once with merged evidence.

### Single-subagent

When the plan's `Execution mode` is `single-subagent`, the main agent only schedules: it dispatches one task's six fields at a time to one executor subagent, waits for the return, then merges the returned evidence and enters Prove once. The subagent reads its anchors, edits, verifies, flips its Progress row, and returns the task result and evidence or `BUILD_BLOCKED` facts. The next task continues the same subagent conversation through `send_message`. On DeepSeek Harness (DSH), subagent turns are time-bounded, so one task per round is the norm; a timeout or truncated return retries that one task once with a narrower instruction. Nothing runs in parallel; prefer this mode for small to medium plans or plans whose tasks are strongly dependent, and keep `fan-out` for large parallel plans.
