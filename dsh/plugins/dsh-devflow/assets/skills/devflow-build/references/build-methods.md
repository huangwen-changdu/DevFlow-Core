# DevFlow Build Methods

Owner: `devflow-build`. Load this reference after C `CUT_PASS`, an approved A/B Plan, or Core selects Build for a non-unique artifact.

## Depth Ledger

Use the shared `skills/devflow-core/references/depth-ledger.md` to size slices. A `full` depth build needs independently verifiable slices and rollback; an open decision-impact unknown is `BUILD_BLOCKED`, not an invitation to guess. Do not add structure the ledger does not justify.

## Method 11: Karpathy Minimal Change

Touch only files necessary for the approved goal. Match project style, preserve contracts, avoid one-caller helpers and speculative options, and remove only code introduced by the current change when it becomes unused.

For each changed file record:

```text
Goal link:
Behavior changed:
Why this file:
Verification:
```

## Method 12: Implementation Slices

Split multi-step work into one to five testable slices. Each slice names files, user-visible or contract behavior, verification, and comment requirements. Verify a slice before moving on whenever a focused check exists.

Build owns how. A v2 plan task gives `Files`, `Change`, `Acceptance`, `Verify`, and `Not doing`. Read the anchors and follow evidence relevant to the task. Choose the smallest implementation within that boundary. Preserve the approved mechanics of legacy plans.

After a slice passes its verification, write back the plan's `## Progress` row: `doing` while in flight, `done` with the command and key result when verified. On a legacy plan without a Progress table, report the same evidence in the completion message.

### Historical regressions

When earlier fixes are in scope, match each distinct defect to the behavior that failed. Group duplicate reports of the same failure. Split a record that describes independent bugs. Use the original input, trigger and expected result from the issue, fix diff or `docs/hotfix-log.md`. Avoid guessing from a commit title.

1. Look for a test that already exercises that exact failure. Reuse it if it catches the defect. Otherwise add or strengthen a named case in the nearest suite. Each parameterized example needs its own identifiable name.
2. Exercise the same assertion on an isolated pre-fix copy or a faithful failing fixture, then on current code. Check the failure reason. Missing dependencies or a skipped test do not demonstrate the bug. Leave the working tree and historical records intact.
3. Return one mapping per bug with its source, `file#case`, rerun command and observed results. Link it from the project's existing regression records when available. If evidence is insufficient, name the missing input or expected result and mark that case uncovered. Never count a log entry, a placeholder or a text match on the log as a test.

## Change Surface Mapping

A plan fixes the boundary; it cannot fix what the executor never looks at. Two failures survive a good plan: a choice the plan left open, and a consumer nobody traced. Before the first edit record:

```text
Callers: <search command> → <callers, registrations, mirrors found; or none>
Decisions: none | <the choice two implementations both satisfy> — <why this one>
```

- Search every symbol being changed for callers, registrations, mirrors, and serialized contracts. The command plus its real output is the evidence; `none` must name the search that returned nothing.
- Choose between implementations that satisfy the same acceptance inside the approved boundary. Record choices that affect correctness, maintainability, or proof.
- One rule mirrored across files is one slice. Landing it in one file and forgetting the mirror is the usual way the first file is right and the second is not.

Before editing each task, check declared `External Skills` from the Plan or Cut and match available skills against the task's files, dependencies, and work. Do this for direct, resumed, and delegated execution, including older plans with no declarations. Apply Method 1 in `core-methods.md`: load applicable matches via the host or reuse them in the current context. Record why a declaration does not apply, any load failure, and the concrete result used. Send recommendations outside the approved scope to Core as scope-drift facts.

### Decision boundaries

Use the approved scope, exclusions, acceptance and proof standard. Reuse the opening agreement in the Build Contract and on resumed work. A Dispatched worker inherits the ticket and returns open decisions to the dispatcher.

- **Decide** routine implementation details such as names, code organization and existing helper reuse within authorized files. No interruption.
- **Decide and report** an evidence-backed equivalent adjustment inside scope, such as a moved private helper or an equivalent verification command with the same coverage. Record the change and reason in the next progress update or handoff.
- **Stop and escalate** if the purpose, acceptance, business rule, public interface, dependency, access, data handling, touch set or risk would change beyond approval. Use the Stop Protocol. Explain what changed, why it matters and the smallest decision needed. Skip unrelated suggestions and continue independent authorized work where allowed.

An optional improvement outside scope stays a suggestion. Do not hold approved work for it. If the agreed result cannot be achieved inside scope, escalate the conflict before changing direction.

### Local plan adjustments

When an anchor moved, a local step is incomplete, or the first check fails, inspect the cause. Continue with a local plan adjustment if the evidence supports it and it fits the approved touch set, behavior, exclusions, interfaces, and proof standard. Examples include locating a renamed private helper in an approved file or correcting an in-scope implementation after a failing test. Do not edit outside a delegated task's assigned files or change an interface used by another task.

Record `Ruling: <adjustment and evidence>` in the task's `Progress` evidence, or in the Build handoff when there is no Progress table. Preserve the approved plan text, rerun the relevant verification, and report the result. When a verification command is stale, use an equivalent check only if it proves the same behavior with the same coverage. Escalate a material gap, scope drift, or a failure that persists after the focused correction attempt.

## Baseline Delta

Run the narrowest check before the first edit and record the command, exit code, and failing set. Run the same check after the last edit. If the original command is stale, capture the baseline with the equivalent check before editing. If no comparable baseline is available, say so and leave the before/after comparison unverified.

- A failure present in both runs is pre-existing: name it, do not own it, and do not repair it inside this diff.
- Investigate a new failure and make a focused correction within scope. If the failure persists, return `BUILD_BLOCKED` facts.
- Judge by the exit code and the failing set. Scanning output text for `error` or `failed` misreads warnings that merely contain the word.

Carry `Baseline: <before> → <after>` into the handoff; Prove cites the same delta.

## Readability Outcome Check

Before handoff, review changed code from the perspective of a maintainer familiar with the project but not this change. Use names, structure, extraction, comments, and tests as appropriate; do not apply any technique mechanically.

Read that check against `code-readability-checklist.md`, which expands `Intent`, `Rules`, `Failure paths`, `Side effects`, and `Convention` into observable dimensions and adds tests plus diff hygiene. Clear every dimension the change can observe; a dimension that cannot pass inside the approved scope returns its facts to Core instead of shipping.

```text
Readability Check:
- Intent: each changed unit has a business-purpose name or locally clear role
- Name economy: added names are as short as the surrounding scope allows and do not restate module, type, or full responsibility
- Remarks: added comments and doc remarks state intent or a non-obvious reason; they do not paraphrase the identifier or the body
- Rules: important conditions use domain terms or small named predicates
- Failure paths: invalid, exceptional, and boundary behavior is locally visible
- Side effects: authorization, persistence, cache changes, remote calls, and response mapping are not hidden in an opaque block
- Convention: naming, layering, errors, logging, cache, and tests follow the nearest comparable project code, or the deviation is recorded
- Trade-off: <none or concise reason why this is the clearest safe option>
```

A function may contain several steps when they form one coherent business narrative. Extract or split only when doing so makes responsibility, testing, reuse, or local understanding materially better.

## Quality Gates Before Handoff

Run the anti-AI-voice quality gates alongside the Readability Outcome Check before handoff. Build loads `prose-quality-checklist.md` once before handoff and clears every flagged pattern for completion messages, commit and PR text, and created documents, recording the 无命中 or fixed conclusion in the Build handoff receipt so Prove cites that receipt instead of re-reading it; load `ui-slop-checklist.md` and clear all six-axis scores and gates when the change emits UI or design output. Fix every hit and rerun the check; an unfixed hit stays in Build rather than reaching Prove.

Close the gates with the shared execution receipt (`core-methods.md`): name the checked objects — which message, commit text, document, or UI output — the hits found and fixed or 无命中, and cite the existing artifact (for UI output the recorded six-axis scores ride in proof evidence). A non-visual task records the visual check 不适用 with that reason; a gate whose condition held but did not run stays 未执行 or 受阻 in the receipt.

The same receipt discipline covers dispatch and specialists. A missing executor blocks the selected execution mode. Record silent mode switches and claimed subagent work without a returned result as 未执行. Whether declared or newly matched, a specialist that cannot run records 受阻, not 不适用 or a silent skip. Record what evidence is missing and block the task only if it depends on that evidence. Carry specialist results and exceptions in the task's Progress evidence and the Prove handoff.

## Build Comments

The approved Spec/Plan and local project convention define required code comments. Add a comment when it records a protected contract, failure condition, business rule, compatibility boundary, or other non-obvious reason; inline comments explain reasons, not syntax. Markdown runtime contracts use headings and fixed output shapes rather than narrative comments.

When a comment describes behavior, write it from the accepted final state. Regenerate it from the final behavior instead of editing rejected wording; comments never narrate rejected alternatives, session corrections, intermediate attempts, or why-not-X reasoning, and keep only the non-obvious reasons a future maintainer needs.
