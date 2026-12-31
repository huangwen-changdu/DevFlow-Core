# DevFlow Brainstorm Interview Discipline

Use this reference only while `devflow-brainstorm` clarifies and explores a request — mainly when gaps, ambiguity, or corrections make clarification non-trivial. It is not a route, design, planning, recovery, or documentation workflow.

Ownership split: confirmation flow, `Clarification Depth` tiers, `Understanding Revision Rule`, `Fixed Output Contract` fields, and `A/B/C Gate` live in `skills/devflow-brainstorm/SKILL.md` (single source; never copy their templates here). This reference supplies judgment aids only: Visible Reasoning labels, One-Question Discipline, Multi-Angle exploration, and ambiguity signals.

## Depth Ledger

Read the shared `skills/devflow-core/references/depth-ledger.md` before fixing clarification depth. High uncertainty or risk debt keeps `standard`/`deep`; low depth permits `compact`, but new behavior still goes through Brainstorm. Stop when no decision-impact unknown remains; do not keep asking to raise a score.

## Semantic Echo-Back

Echo-back wording and when to combine or confirm separately follow `Clarification Process` in `skills/devflow-brainstorm/SKILL.md`. Use plain words (purpose, checkable success, likely misunderstanding and decision limits) and attach only non-empty items from `Visible Reasoning` below.

> “让每个修过的 bug 都有自动测试。” 我理解你想防止同一个问题再次出现。这次是让 DevFlow 以后每次修复都留下测试，还是也要给当前仓库的旧问题补测试？

When the user has already said “只改通用流程”, reuse that answer.

> 你希望以后每次修复都能自动发现同类问题复发。修复前用例能抓到问题，修复后同一用例通过。我会沿用现有流程和测试工具，补历史用例或引入新工具前先问你。

Multiple plausible interpretations go into the echo-back as alternatives rather than picking one. State code/config/test facts instead of asking them; confirm business intent instead of inferring it.

## Visible Reasoning

This section is the single owner of the four evidence labels and their display rules (`What I read`, `Where your terms or facts seem off`, `What I infer`, `What I do not know`). A conclusion the user cannot check is a guess; show the evidence needed to check it, in natural prose.

| Label | Show | Example |
|---|---|---|
| What I read | `path:line` or command plus what it showed; also what it ruled out and load-bearing empty results | `skills/devflow-cut/SKILL.md:41 → 第 4 步先问是否已存在，所以不再问要不要新建机制` |
| Where your terms or facts seem off | the user's term, the project fact, the conflict, and which governs | `你说有缓存层，但 src/ 里没有；以代码为准，还是指另一套？` |
| What I infer | the inference, its basis, and what would overturn it (labelled as inference, never folded into facts) | `我推断 A，依据 B；如果 C 成立则相反` |
| What I do not know | a concrete fill-in decision and what it changes (never a silent default) | `还需确认 X，它决定验收边界 Y` |

Rules:

- Show readings that changed the request (and empty results that ruled out an approach); skip tool-by-tool narration. Later readings arrive with the next question and what they change. Facts that suppressed a question stay visible.
- Never silently adopt a wrong premise to avoid friction, and never silently override it either — state which governs and why.
- Put every unresolved unknown that changes scope or acceptance, and every unresolved premise conflict, to the user as a direct fill-in request. Omit labels that are empty; keep the purpose, check, scope and decision limits.

## Multi-Angle Checklist

Use the angles relevant to the SKILL depth hint: for `compact`, run a quick mental pass and report only decision-changing findings; for `deep`, report each angle briefly.

| Angle | Ask yourself |
|---|---|
| User value | Who benefits, from what pain? Is the outcome observable? |
| Edges and exceptions | What inputs, actors, or states break the happy path? |
| Impact surface | Who or what else is affected — other features, data, users not named in the request? |
| Reverse thinking | What happens if we do nothing, or do the opposite? |
| Proportionality | Is the ask sized to the value? Over- or under-scoped? |
| Hidden assumptions | What must be true for this request to make sense? Is any of it doubtful? |

Findings feed the summary: gaps and risks go to `Identified gaps/risks`; direction thinking goes to `Directions considered` and `Recommended direction`. When every angle finds nothing, write `none` in those fields — do not invent findings. If an angle exposes a new decision-impact gap, return to One-Question Discipline and resolve it before producing `Confirmed request`.

## Requirement Baseline

The exploration must produce a baseline, not only answers:

- `Required behaviors`: B1..Bn observable outcomes the user would accept; one result per ID.
- `Invariants`: conditions that must always hold; write `none — <reason>` when none.
- `Edge/failure cases`: inputs, actors, or states that break the happy path; write `none — <reason>` when none.

Derive it from Goal, Scope, Acceptance, and the multi-angle findings. A behavior is what must be true after the change, never an implementation step. If the user cannot confirm a behavior, record it under `Open questions`; do not invent it and do not silently drop it. A premise conflict that stands goes to `Open questions` when it changes scope or acceptance and to `Identified gaps/risks` when it does not; a misremembered fact that changes nothing is corrected in one line. The Plan Pack copies these B IDs into its `## Baseline`; a missing or renumbered ID returns the fact to `devflow-core`.

## Problem-Space Recommendation

Apply `Problem-Space Recommendation` in `skills/devflow-brainstorm/SKILL.md`. When feasibility, reuse, or risk affects the request, use matching specialist findings for a provisional recommendation (for example an existing scheduler covers retry needs, so the user decides whether a stronger guarantee is required). Recommendations are disposable material for the user's decision, never a committed design.

## Understanding Revision Rule

Follow `Understanding Revision Rule` in `skills/devflow-brainstorm/SKILL.md` step by step (stop pending question or branch, update facts/assumptions, re-echo with new gaps and permission conflicts, wait for explicit confirmation). A material correction or scope-expanding A/B/C reply invalidates the prior depth choice; minor wording changes get a one-line acknowledgement and are never silently merged.

## One-Question Discipline

Ask exactly one question at a time only when a decision-impact gap remains. A question qualifies only when its answer could change scope, a constraint, acceptance, or a subsequent problem-space decision. Resolve qualifying gaps in this order:

1. goal ambiguity;
2. scope boundary;
3. out-of-scope boundary;
4. constraint;
5. acceptance;
6. remaining open question.

Do not ask merely because a category is unfilled: record a fact-backed `none` or non-blocking unknown instead. Stop asking when no decision-impact gap remains and every non-blocking unknown is recorded in `Confirmed request`.

Use this shape for every question:

```text
Question: <one question>
Recommended answer: <answer and rationale>
Why now: <risk or dependency this resolves>
```

After every answer, compare it with confirmed facts and the current request. An answer that introduces a load-bearing assumption, exposes a contradiction, or changes goal, scope, exclusions, constraints, acceptance, terminology, or actor triggers the Understanding Revision Rule before another question or summary. Otherwise, record the answer and continue only if another decision-impact gap remains.

Do not ask for an answer that project facts establish. Do not ask a later-category question while an earlier qualifying category remains unclear. Use the user's language; avoid unexplained technical terms.

When using the structured tool, give 2-4 concrete options that represent realistic answers, keep the recommended answer visible, and never replace the answer with a generic Yes/No unless the question is genuinely binary. If the tool is cancelled, errors, returns empty, or tells you to continue with reasonable assumptions (non-interactive host), that is not a user answer: never invent an answer or scope assumption, output that single question once as text with its recommended answer visible, and stop for the user (never re-print a second copy of the question).

## Ambiguity Signals

Treat these as a need to clarify rather than infer:

| Signal | Clarify |
|---|---|
| Vague quantifier: "better", "faster", "more" | Observable target or threshold |
| Implicit scope: "add search" | What and where it applies |
| Pronoun or missing context: "it", "like before" | Exact referent or precedent |
| Missing actor: "notify" | Sender and recipient |
| Unstated constraint: "make it fast" | Required metric or limit |
| Solution-as-goal: "use Redis" | Desired outcome versus mandated tool |
| Ambiguous boundary: "related changes" | Included and excluded surfaces |
| Idea request: "有什么办法", "give me options" | Explore directions in the problem space and recommend one |

## Fixed Summary

Render `Fixed Output Contract` in `skills/devflow-brainstorm/SKILL.md` verbatim — that block alone owns the field list. Field-content judgment:

- Write `none — <reason>` for empty `Invariants` or `Edge/failure cases`; do not invent behaviors or angles. Unconfirmed behaviors go to `Open questions`, never silently dropped.
- Keep standing premise conflicts that affect scope/acceptance in `Open questions` and record non-blocking gaps in `Identified gaps/risks`.
- Follow immediately with `A/B/C Gate` from `SKILL.md` after `Status: clarified` (clear requests already combined them per `Clarification Process` step 6).

## Anti-Rationalization

| Excuse | Reality |
|---|---|
| "A paraphrase is enough." | Surface assumptions and specific gaps. |
| "Ask everything at once." | Ask one question, then wait. |
| "I read the code, so the conclusion is enough." | The user cannot check a conclusion they cannot see. Show the source and what it showed. |
| "The user said it, so it is a fact." | A recalled fact that conflicts with project facts is the cheapest error to catch now; say so and let the user decide. |
| "Explaining the work is narration." | Show the evidence that changed the request. Tool-by-tool narration is not required; unexplained conclusions are. |
| "The codebase answers user intent." | Code answers current facts, not desired behavior. |
| "Clarification should pick the next skill." | The summary does not choose. Brainstorm presents A/B/C and starts only the user's selected branch. |
| "A design or document belongs in the summary." | Record the request and exploration findings only. |
| "The request looks simple, so the checklist can be skipped." | Check the angles implied by the depth and report decision-relevant findings. |
| "The user wants speed, so skip approval." | Combine only under SKILL `Clarification Process` rules; always wait for the user's A/B/C choice. |

## Verification

Apply `Verification` in `skills/devflow-brainstorm/SKILL.md` plus these judgment checks:

- [ ] Non-empty `Visible Reasoning` items were shown with sources and labelled inferences; empty evidence labels omitted, no separate echo-back ask when combined.
- [ ] Unknowns and premise conflicts went to the user as fill-ins; questions used One-Question Discipline and the structured tool when available (2-4 options plus Other).
- [ ] Material revisions re-echoed and re-confirmed before a new summary or branch; summary rendered from SKILL's `Fixed Output Contract` with no design or handoff content.
