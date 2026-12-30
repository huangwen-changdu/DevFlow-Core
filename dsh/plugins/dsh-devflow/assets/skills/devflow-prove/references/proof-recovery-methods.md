# DevFlow Proof And Recovery Methods

Owners: `devflow-prove` and `devflow-pua`. Load this reference after completed Build directly enters Prove or when Core selects Proof or Recovery for a non-unique artifact.

## Proof Context Selection

Keep proof context proportional to the change. Always load this reference. Load `flow-self-test.md` only for DevFlow runtime, skill, command, host, hook, validator, scenario, installer, or harness changes; ordinary application changes use the changed file, its direct contract, and the relevant proof command. Load `code-review-checklist.md` for code and apply General Engineering Review plus only language sections matching changed extensions; load `code-readability-checklist.md` when the diff changes executable code and cite its dimensions as readability evidence. Narrow context does not weaken diff review, adversarial review, or fresh proof. Load `prose-quality-checklist.md` for completion messages, commit and PR text, and created documents, and load `ui-slop-checklist.md` only when the change emits UI or design output; both are bounded post-write checks inside the existing Prove and Build nodes. Each run closes with the shared execution receipt (`core-methods.md`): the checked object, findings and fixes or 无命中, and a citation of the existing artifact — for UI output the six-axis scores already recorded in proof evidence. When the plan carries `## Baseline`, map every B ID to evidence in `Coverage` and list any unmapped B in `Not covered`; a missing B is a coverage gap, not a note.

## Method 13: Proof Before Done

At every tier follow the agreed purpose through to the original user scenario. Compare the expected change with an observation that directly supports it. Use the existing Result line to distinguish the delivered change, the demonstrated effect and any remaining uncertainty. For a performance claim compare the same operation and workload before and after. For workflow changes distinguish a written rule from observed agent behavior.

If a required outcome fails, report FAIL. If it cannot be checked, report BLOCKED and name the missing evidence. An unmeasured wider benefit outside acceptance stays unverified. Do not silently add it to scope or claim it was achieved. For a ticket, use the granted acceptance and return gaps to the dispatcher.

Run fresh, narrow evidence before a completion claim. Rules and skills need file, trigger, load, and downstream evidence. Code needs a focused test, build, lint, typecheck, or reproducible scenario. Each bug fix needs a named automated regression in the normal suite, including Fast Small-fix. Report `file#case`, command, failure on the original symptom and success on the fix. Where history is unavailable, use an isolated failing fixture. If an actual result is missing, withhold PASS.

```text
Command: <actual command>
Result: <observed outcome against purpose, evidence and limits>
Adversarial review: <acceptance, regressions, activation, proof coverage>
Judgment: PASS / FAIL / BLOCKED
```

Before the completion report, reread every final artifact and its wrapper — filenames, titles, comments, tags, documents, commit or PR text, metadata, hook rewrites, and the report itself — as a reader without access to this session, and describe only the accepted final state. Recheck after any content change; keep deliberate decision records, safety and compatibility facts, real baseline changes, executed external actions, and pre-existing user changes; keep unrelated changes out of this task's commit, PR, or handoff, and do not add cleanup or no-residue claims.

Quality-check receipts cover only the draft they inspected: after any revision the prose and delivery-surface checks re-run on the new draft, and an earlier 无命中 does not carry over. A non-visual change records the visual check 不适用 instead of scoring six axes it cannot observe.

`PASS` is Prove's terminal success after Learn review. Proof `FAIL`, `BLOCKED`, a real adversarial gap, unresolved Code Review Blocker/Warning, or incomplete PUA recovery evidence returns its facts to `devflow-core`; Core selects the repair, recovery, or re-clarification path. Prove never infers that next owner.

### Quality-Finding Recovery

A Code Review Blocker or Warning requires a Build correction selected by Core. After that correction, Prove reviews the new actual diff against the same plan boundary, `## Recon` evidence, direct contracts, and nearby convention. It explicitly records every prior finding as closed with fresh evidence or still open; stale test output, stale review output, or an implementer claim cannot close it. Ordinary quality repair remains separate from PUA unless the failure also has a user challenge, repeated miss, or changed-wrong signal.

### Method 13B: Ordinary Correction Versus Pressure Recovery

A single ordinary correction — one user challenge, one failed proof, or one quality complaint without a prior same-target miss — returns failure facts to `devflow-core`, which routes normal repair or re-proof; it does not activate `devflow-pua` by itself. The automatic PUA entry requires repeated dissatisfaction with the same function, result, or requested capability in one task lifecycle, including after an attempted correction, or the explicit `/devflow-pua` command. Recovery completion needs PUA's full receipt — diagnosis, quarantine, `METHOD`/`SWITCH`, and a changed approach — never a bare method line or relabeled ordinary feedback.

## Method 14: Recovery By Changing Approach

On an unexpected verification failure or repeated user challenge, re-read facts, restate the desired result, list three hypotheses, choose a materially different approach, and rerun proof. PUA additionally loads its methodology router, library, and display protocol before a recovery patch.

Do not retry the same move with superficial wording changes. Reusable lessons go to `devflow-learn` after proof.

## Method 15: Mechanical Pitfall Recall At Proof

Recall is a Proof duty, not only an adversarial-review talking point. In Process step 2, before interpreting any test result, actually open `.copilot/LEARNING_INDEX.md` and `docs/hotfix-log.md`; match the task's Trigger/Scope and symptom keywords to cards and rows. Record the reads:

```text
Recall evidence:
- Read .copilot/LEARNING_INDEX.md -> <matched card names or none>
- Read docs/hotfix-log.md -> <matched rows by date or none>
- Outcome per match: prevented / considered-and-rejected / not-applicable
```

A missing `Read` line means the file was not opened: that is a rubber-stamp, not a Recall check, and returns FAIL facts to `devflow-core`. A matched card or hotfix row whose lesson would have prevented a defect this diff introduced is a Blocker. Fresh proof after any content change needs fresh Recall evidence; earlier evidence does not carry over.

Reverse test: delete the `Recall evidence` requirement from `skills/devflow-prove/SKILL.md` **and both mirrors** (`plugins/devflow/`, `dsh/.../assets/`) — a source-only edit trips the mirror guard first. `npm test` must then exit 1 on the marker assertion; restoring all three must exit 0.
