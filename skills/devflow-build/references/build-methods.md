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

Build owns how. A v2 plan task gives `Files`, `Change`, `Acceptance`, `Verify`, and `Not doing`; the executor reads the named anchors plus one directly changed neighbor, chooses the smallest implementation inside that boundary, and records the choice in the task's `## Progress` evidence. It does not wait for Plan to pre-decide the edit, and it does not widen the boundary. Legacy plans that prescribe `Change mechanics` are followed as written.

After a slice passes its verification, write back the plan's `## Progress` row: `doing` while in flight, `done` with the command and key result when verified. On a legacy plan without a Progress table, report the same evidence in the completion message.

## Change Surface Mapping

A plan fixes the boundary; it cannot fix what the executor never looks at. Two failures survive a good plan: a choice the plan left open, and a consumer nobody traced. Before the first edit record:

```text
Callers: <search command> → <callers, registrations, mirrors found; or none>
Decisions: none | <the choice two implementations both satisfy> — <why this one>
```

- Search every symbol being changed for callers, registrations, mirrors, and serialized contracts. The command plus its real output is the evidence; `none` must name the search that returned nothing.
- A point where two implementations both satisfy `Acceptance` is a decision, not an implementation detail. Settle it here with its reason. A decision that moves behavior, boundary, a shared contract, or a protected surface is `BUILD_BLOCKED`.
- One rule mirrored across files is one slice. Landing it in one file and forgetting the mirror is the usual way the first file is right and the second is not.

Before editing each task, check declared `External Skills` from the Plan or Cut and match available skills against the task's files, dependencies, and work. Do this for direct, resumed, and delegated execution, including older plans with no declarations. Apply Method 1 in `core-methods.md`: load applicable matches via the host or reuse them in the current context. Record why a declaration does not apply, any load failure, and the concrete result used. Send recommendations outside the approved scope to Core as scope-drift facts.

## Baseline Delta

Run the narrowest check once before the first edit and record the command, exit code, and failing set. Run the same check after the last edit.

- A failure present in both runs is pre-existing: name it, do not own it, and do not repair it inside this diff.
- A failure present only after the edit belongs to this change: return `BUILD_BLOCKED` facts or revert that slice.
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

Run the anti-AI-voice quality gates alongside the Readability Outcome Check before handoff. Load `prose-quality-checklist.md` and clear every flagged pattern for completion messages, commit and PR text, and created documents; load `ui-slop-checklist.md` and clear all six-axis scores and gates when the change emits UI or design output. Fix every hit and rerun the check; an unfixed hit stays in Build rather than reaching Prove.

Close the gates with the shared execution receipt (`core-methods.md`): name the checked objects — which message, commit text, document, or UI output — the hits found and fixed or 无命中, and cite the existing artifact (for UI output the recorded six-axis scores ride in proof evidence). A non-visual task records the visual check 不适用 with that reason; a gate whose condition held but did not run stays 未执行 or 受阻 in the receipt.

The same receipt discipline covers dispatch and specialists. A missing executor blocks the selected execution mode. Record silent mode switches and claimed subagent work without a returned result as 未执行. Whether declared or newly matched, a specialist that cannot run records 受阻, not 不适用 or a silent skip. Record what evidence is missing and block the task only if it depends on that evidence. Carry specialist results and exceptions in the task's Progress evidence and the Prove handoff.

## Build Comments

The approved Spec/Plan and local project convention define required code comments. Add a comment when it records a protected contract, failure condition, business rule, compatibility boundary, or other non-obvious reason; inline comments explain reasons, not syntax. Markdown runtime contracts use headings and fixed output shapes rather than narrative comments.

When a comment describes behavior, write it from the accepted final state. Regenerate it from the final behavior instead of editing rejected wording; comments never narrate rejected alternatives, session corrections, intermediate attempts, or why-not-X reasoning, and keep only the non-obvious reasons a future maintainer needs.
