---
name: devflow-learn
description: "Use after every verified DevFlow PASS to proactively extract useful reusable knowledge, or when the user says wrong, not like that, changed wrong, remember, learn, 沉淀, 下次不要, 放错位置, 改歪了, 没改对, 不是我要的, 少了, 少个, 缺漏, 遗漏, or when a repeated user correction, reusable pitfall, project convention, or .copilot learning-card update appears."
---

# DevFlow Learn

Turn verified work, corrections, and pitfalls into reusable intercept rules without bloating context.

## Completion Review

Every `devflow-prove` `PASS` enters this lightweight review before final reporting. Review successful and failed paths; do not wait for a correction or pitfall signal. For a Fast Small-fix, the review is one line and creates no requirements row and no learning card by default; a defect fix still appends the hotfix row.

Extract only cross-task knowledge proven useful by the work: proven patterns, constraint-linked decisions, validation methods, non-obvious conventions/invariants, costly lessons, confirmed business facts, user-visible capability/interface-contract changes, or how-to developer preferences confirmed by repeated correction.

`PASS` requires the review, not a new record. If no useful reusable knowledge remains after classification, report that result and create nothing.

| Review result | Action | Store |
|---|---|---|
| Fast Small-fix defect | Append one hotfix row; no requirements row; no card by default | `docs/hotfix-log.md` |
| Reusable execution experience or proven work pattern | Create or update one focused card | `.copilot/cards/` |
| A defect fix landed | Append one row with the hotfix writer below (never skip a missing ledger) | `docs/hotfix-log.md` |
| User-visible capability or interface contract changed | Add or update one row: what it does, its trigger words, its entry point, its verify command, and its source plan | `docs/features/INDEX.md` |
| The same how-to preference was corrected twice | Create or update one `Scope: global` preference card | `.copilot/cards/` |
| Code-evidenced structure changed | Refresh the pack structure through `devflow-project-knowledge` without waiting for confirmation | `docs/project-knowledge/` |
| Business semantics changed | Report a project-knowledge candidate and wait for user confirmation | `docs/project-knowledge/` after confirmation via `devflow-project-knowledge` |
| Ordinary detail, one-off fact, already-covered lesson, or pure refactor without insight | Report no useful record | none |

The capability row is mechanical: a verified change that alters user-visible behavior or an interface contract must be findable from one index next session. A longer document needs explicit confirmation through `devflow-docs-followup`.

Project-knowledge candidates include changed domain semantics, rules, boundaries, entity/DTO/enum meaning, API/table boundaries, module responsibility, and task entry points. Structural facts — paths, module responsibility, runnable commands — may be refreshed from code evidence; `devflow-learn` must not infer business facts without evidence or update them without confirmation.

## Process

1. Detect the learning signal:
   - `devflow-prove` `PASS` completion review, user correction, repeated user correction, repeated user challenge, repeated missing-piece complaint, changed-wrong result, wrong assumption, repeated failure, skipped validation, missed project convention, misplaced content, or non-obvious pitfall
2. Probe `.copilot/LEARNING_INDEX.md`. Read `.copilot/LEARNING_INDEX.md` when it exists; otherwise record that learning recall is absent.
3. Match the current task against card Trigger and Scope. Read only matched cards; do not load all `.copilot/cards/**`.
4. Extract a candidate from the task's implementation, decisions, proof, and business impact.
5. Decide whether to record:
   - record if the candidate is cross-task reusable and proven useful, costly if missed, counterintuitive, non-obvious, repeated, or project-wide
   - add or update one capability row in `docs/features/INDEX.md` with trigger words if the verified change altered user-visible behavior or an interface contract; report `no-change` otherwise
   - refresh code-evidenced structure through `devflow-project-knowledge` without waiting for confirmation; report business-semantic candidates and wait for user confirmation
   - skip if it is ordinary narration, a one-off fact, already covered, or too context-specific
6. Create `.copilot/LEARNING_INDEX.md`, `.copilot/cards/`, and one focused card only when the result belongs in project learning; do not create empty learning storage after a no-record review.
7. Update `.copilot/LEARNING_INDEX.md` when a card changed.
8. Append one `docs/hotfix-log.md` row per newly repaired defect with the resolved `devflow-docs.js --hotfix` writer (pass `--symptom --cause --files --test "<file#case>" --verify "<rerun command>"`, optional `--modules/--card/--sediment/--dry-run`; exact flags via `devflow-docs.js --help`). The writer owns the header, escaping, and appends; never restate the header. Add the ledger to `docs/INDEX.md` when unmapped. Only when `devflow-docs.js` is unavailable AND `docs/hotfix-log.md` is missing, write `references/hotfix-log-template.md` verbatim, then append one row in its eight-column format with `|` escaped and earlier rows byte-identical — a missing ledger is never skipped. A test file existing is not passing proof: cite observed fail-before/pass-after runs. `no` in the sediment column requires a card for a repeated pattern.
9. Report learning closure before completion.

## Repeat Correction Gate

🔴 CHECKPOINT — repeated correction is not optional learning. Two corrections of the same boundary, placement, workflow, or wording rule — or two reports of wrong/changed-wrong result, missed target, or missing pieces (`少了`/`缺漏`/`遗漏`), including after a prior recovery or `devflow-pua` switch — require this review before claiming completion. Misplaced content (README explanation in `AGENTS.md`, runtime methods in `docs/` instead of `skills/*/references/*`, plan material in a runtime prompt) is a placement signal.

1. **Executable check first.** Check whether an existing automated check, script, or regression test already reproduces and blocks the failure. When one does, cite its `file#case` or script path and rerun command in `Executable intercept` (and card `Evidence` where a record is already mandatory) and write no second prose rule repeating it. When the failure is mechanically detectable but no check exists, propose or add the regression/check first rather than a rule-only card.
2. **Judgment stays on cards.** When the correction is a judgment automation cannot decide (intent, placement, business preference, wording, scope), or after the executable evidence is cited for a mandatory recovery/placement record, create or update one focused card in `## Card Format`. For pressure recovery, its `Next action` stops the current path, classifies the user-view miss (Coverage Map for missing pieces), restates the desired result, then switches method before editing. For misplaced content, its `Next action` checks the target owner and puts the content in the owning artifact, not the wrong one. Update `.copilot/LEARNING_INDEX.md` when a card changes.

## Storage Contract

Project learning lives in:

```text
.copilot/
  LEARNING_INDEX.md
  cards/<short-kebab-name>.md
```

Keep cards small. A card must answer what to do next time.

Learning storage is lazily created only by this skill after a qualifying reusable execution lesson. Recall does not create it.

## Knowledge Boundaries

| Store | Owns | Does not own |
|---|---|---|
| `graphify-out/` | Structural code graph, communities, and dependency relationships | Execution lessons or curated business guidance |
| `.copilot/cards/` | Execution experience, intercept rules, and proven work patterns | Business reference documentation |
| `docs/features/INDEX.md` | The capability routing index: what a feature does, its trigger words, its entry point, its verify command, and its source plan | Execution lessons, business reference docs, version history, feature bodies |
| `docs/project-knowledge/` | Curated, code-backed business facts, boundaries, and task entry points | Agent mistakes or raw implementation history |

Handoff: business candidates need user confirmation before `devflow-project-knowledge` edits. Hand off to `devflow-docs-followup` only after a verified source-behavior or interface-contract change. Do not automatically hand off validation-only, documentation-only, rule-only, skill-only, or no-diff `PASS` results.

## Card Format

```text
# <Short Name>

- Trigger: <next time signal>
- Lesson: <what this work taught>
- Rejected: <the alternative that was tried or seriously considered, and why it lost; write not-recorded only when no alternative faced a real decision>
- Next action: Next time encountering <X>, first do <Y>, do not do <Z>.
- Scope: session | project | global | skill | module
- Related: <files or commands>
- Evidence: <checked source, command, or verified correction that supports this card>
- Evidence Level: L1 | L2 | L3 | L4
- Invalidation: <changed contract, failed proof, or review trigger that requires this card to be revised or retired>
```

`Lesson` answers what happened; `Rejected` answers why the other path lost. A card without `Rejected` records a rule, not a decision, and cannot explain itself six months later.

## Evidence Level

Grade a card by the form of its `Evidence`, never by the conviction of its wording:

| Level | Evidence form | Confidence cap |
|---|---|---|
| L1 | a rerunnable command quoted with its actual output or exit code | 0.9 |
| L2 | mechanically copyable from an existing artifact: hash, byte parity, row count, diff | 0.8 |
| L3 | a path, symbol, or contract that must exist, with no observed result | 0.5 |
| L4 | free-form self-report such as "inspected during implementation" | 0.4 |

`Promotion Rules` cannot push a card above its level's cap. A card at L3 or L4 that needs more authority first upgrades its evidence form, not its confidence number.

## Index Format

```text
# Learning Index

Read this index first. Only read a card when its trigger matches the current task.

| Card | Trigger | Scope | Confidence | Evidence Level |
|---|---|---|---:|---|
| [Card Name](cards/card-name.md) | trigger words | project | 0.5 | L1 |
```

`Evidence Level` makes a rule-restatement card visible beside a real lesson: a high-confidence L4 row is the signal that the number is unsupported.

## Promotion Rules

Promotion never outranks evidence: when an existing automated check already blocks the failure, link that check and rerun command instead of promoting a prose duplicate.

| Signal count | Action |
|---:|---|
| 1 | Judgment-only lesson: create/update card, confidence 0.3-0.5; executable gap: add regression/check |
| 2 | Raise card confidence and force recall before acting, or link the check now blocking it |
| 3 | Mechanically decidable: propose checker/test rule; judgment-only: propose `AGENTS.md` or platform rule update |
| Card confidence reaches 0.7 within its `Evidence Level` cap | Propose the rule or skill change and create one `docs/requirements.md` row for the proposal, so learning returns to the requirement loop |
| 4+ | Automate into script/test with a named regression; keep residual judgment notes minimal |
| User explicitly says remember/learn/沉淀 | Promote immediately if scope is clear (cite executable evidence when already checked) |

## Completion Output

Always report:

```text
Learning closure:
- Learning signal: PASS review/correction/pitfall/none
- Recall record: none/index/card
- Knowledge recall: none/learning index + matched card/project knowledge candidate
- Review result: learning card/capability row/project-knowledge candidate/no useful record
- Capability entry: added/updated/no-change
- Docs follow-up branch: applicable — pending user selection / not applicable — <reason>
- Project-knowledge branch: structure refreshed automatically / business candidate awaiting user confirmation / not applicable — <reason>
- New sediment: none/learning card/rule/skill
- Executable intercept: <check file#case or script + rerun command, or none — judgment only>
- Next intercept: next time <X>, first do <Y>, do not do <Z>
```

The two branch lines are the closure receipt for the conditional post-PASS handoffs: a no-record review still reports 已复盘 with both branches, silence or an ambiguous answer stays pending user selection (never opt-out), and an unconfirmed business candidate stays candidate — nothing is auto-maintained.

Before reporting completion, pipe the filled `Learning closure` message via stdin to `node scripts/devflow-receipt.js --mode learn` (resolve `devflow-receipt.js` per Script Path Resolution in `core-methods.md`) and fix any non-zero exit's missing fields before delivering; without a script environment, self-check once for `Learning signal`, `Review result`, `New sediment`, and `Next intercept`.

## Verification

Before leaving this skill, confirm:

- [ ] `PASS` review or correction signal ran, `LEARNING_INDEX.md` was grep-probed, and Read only matched card files.
- [ ] Cards follow `## Card Format` and `Evidence Level` caps; repeated corrections checked existing executable intercepts first (`Rejected` on real alternatives).
- [ ] Capability changes updated `docs/features/INDEX.md` (or `no-change`); business semantics stayed candidates awaiting confirmation.
- [ ] `devflow-receipt.js --mode learn` (or no-script self-check) passed on the `Learning closure` output before completion.

