---
name: devflow-brainstorm
description: "Use when devflow-core sends ambiguous or materially risky creative work for clarification, or when the user explicitly asks to stress-test, grill, 拷问, or 压力测试 a request or plan — creating features, building components, adding functionality, modifying behavior, or defining a problem-directed change. Clarifies intent through a semantic echo-back, runs risk-relevant problem-space exploration, and stops after a fixed Confirmed request summary and explicit A/B/C depth gate. Do NOT use it for clear low-risk existing behavior, pure Q&A, lookup, verification, or an already approved change; do NOT select a route or depth, produce implementation designs, or hand off except through the user-selected predefined direct branch."
---

# DevFlow Brainstorm

Clarify what the user wants. Use project evidence and technical trade-offs to help them decide. Keep implementation approval and design contracts in their existing stages.

## Responsibility Boundary

This skill owns only:

- minimal fact reading needed to understand the request;
- Semantic Echo-Back and understanding correction;
- visible working evidence: each fact with its source, each inference with its basis, each unknown as a user fill-in, and any wrong user term or premise said plainly rather than silently worked around;
- Core-selected, risk-relevant problem exploration: surfacing gaps, risks, blind spots, and unstated assumptions in the user's request;
- recommendations backed by project facts, including tentative technical options that inform the request;
- one-at-a-time clarification of goal, scope, exclusions, constraints, acceptance, and real open questions;
- the fixed `Confirmed request` summary.
- an explicit A/B/C depth gate after the summary, followed only by the user-selected direct branch.

Use `references/interview-discipline.md` for the Semantic Echo-Back, multi-angle checklist, recommendation boundary, one-question discipline, and fixed-summary forms.

`devflow-core` owns routing for missing depth, exceptions, and non-unique artifacts. `devflow-spec` owns solution-space design contracts. `devflow-cut`, `devflow-plan`, `devflow-build`, `devflow-prove`, `devflow-pua`, and `devflow-docs-followup` retain their own responsibilities.

## Entry And Stop Condition

Enter when `devflow-core` routes new behavior, material risk, or decision-impact uncertainty to Brainstorm. Core may bypass this skill for a clear, reversible, local existing-feature change with one plausible path, no security/data-loss/permission/contract risk, and quick proof.

Or when the user explicitly requests to be grilled or stress-tested: that request counts as user-selected clarification and still runs every duty below.

After producing the fixed summary, present the A/B/C gate and wait for user selection. Start A at `devflow-spec` and B/C at `devflow-cut` only after the user chooses. Keep technical options provisional. Design contracts, implementation plans, and code belong to their existing owners.

## Clarification Depth

Core supplies a depth hint after selecting this skill. Use it to size exploration. Keep the echo-back, decision-impact questions, recommendation, and explicit depth approval.

| Tier | Use when | Behavior |
|---|---|---|
| `compact` | Clear goal, scope, constraints, acceptance, and a bounded material-risk reason. | Echo-back, risk/edge/acceptance check, only decision-impact questions, fixed summary; non-blocking angles `none`. |
| `standard` | Core identifies several relevant uncertainties or interacting impacts without full architecture ambiguity. | Run fitting angles with trade-offs and recommendation; every other duty unchanged. |
| `deep` | Ambiguous, high-risk, cross-module, externally visible, irreversible, security-sensitive, data-loss-sensitive, or contract-changing work. | Full multi-angle checklist with per-angle findings, gap/risk surfacing, direction options with trade-offs, and recommendation. |

If no decision-impact gap remains, ask no clarification question. For an ordinary request with no unresolved material uncertainty or premise conflict, combine the echo-back, findings, and A/B/C gate in one message. Treat selection as confirmation of the displayed summary. For an explicit grill or stress-test, keep the separate echo-back confirmation.

## Clarification Process

1. **Read facts first.** Follow evidence relevant to the request. Before evaluating technical constraints or options, load matching external skills via the host and use their findings under Method 1 in `core-methods.md`.
2. **Semantic Echo-Back.** Show the current understanding. Include all fields below. End with a confirm-or-correct question when a separate confirmation is needed.

   ```text
   My understanding:
   - Problem to solve: <one sentence in the user's language>
   - What I read: <path:line or command → what it showed, or none>
   - Where your terms or facts seem off: <your wording or premise vs. project facts, or none>
   - What I infer (tell me if wrong): <inference and its basis, or none>
   - What I do not know (you must fill): <unknown that changes the answer, or none>
   - NOT what you want: <likely misreading ruled out, or none>
   ```

   For a separate confirmation, ask "Is this right?" Raise premise conflicts with the evidence. In a combined message, use the depth choice as the single question.

3. **Confirm when the request is unsettled.** If material uncertainty or a premise conflict remains, or the user explicitly asked to be grilled, wait for confirmation or correction of the echo-back before continuing. Otherwise proceed to exploration and present the combined message from the rule above.
4. **Clarify one decision-impact gap at a time.** Ask only the smallest unresolved question whose answer could change scope, a constraint, acceptance, or a subsequent problem-space decision. Resolve qualifying gaps in this order: goal ambiguity, scope boundary, exclusion, constraint, acceptance, then any remaining open question. Do not ask merely because a category is unfilled: record a fact-backed `none` or non-blocking unknown instead. Every question carries a recommended answer and why the answer matters.

   ```text
   Question: <one question>
   Recommended answer: <answer and rationale>
   Why now: <risk or dependency resolved>
   ```

   When the host provides a structured question tool (for example DSH `ask_user_question` or opencode `question`), use it for clarification and separate echo-back confirmation with 2-4 concrete options plus an Other field. Otherwise use the text block. After each answer, continue with the next material question or the summary and depth choice.

5. **Revalidate every answer.** Before asking the next question, compare the answer with confirmed facts and the current request. If it introduces a load-bearing assumption, exposes a contradiction, or changes goal, scope, exclusion, constraint, acceptance, terminology, or actor, apply the Understanding Revision Rule. Otherwise record the answer and continue only when another decision-impact gap remains.
6. **Explore the problem.** Match exploration to the depth hint. Surface gaps and risks, compare meaningful directions, and recommend one. Carry `Required behaviors` (B IDs), `Invariants`, and `Edge/failure cases` into the summary. If exploration exposes a new decision-impact gap, ask before proceeding to the gate.
7. **Finish.** When no decision-impact gap remains, output the fixed summary and wait at the A/B/C gate. Surface unresolved premise conflicts or questions first. If a depth choice includes a material correction, apply the Understanding Revision Rule before branching.

## Problem-Space Recommendation

Brainstorming is active, not passive recording. Inside the problem space it must:

- point out gaps, contradictions, risks, and missing stakeholders in the request;
- lay out directions the user has not considered, with trade-offs;
- recommend a direction and explain why;
- record considered-and-rejected directions with their reasons.

Offer a tentative technical direction when evidence about feasibility, reuse, cost, or risk changes the decision. Say what supports it and which trade-off matters. Carry material constraints and the recommendation forward. Leave design commitments, contracts, and implementation steps to the selected branch.

Suggestions are disposable material that helps the user decide what they want; a spec design contract commits to how it is built.

## Understanding Revision Rule

A user correction is not permission to continue from the previous question chain. If the correction changes the goal, scope, exclusion, constraint, acceptance, terminology, actor, or any assumption that affects the request:

1. stop the current clarification question;
2. replace superseded facts and assumptions with the corrected understanding;
3. send a complete updated Semantic Echo-Back, including any new gaps;
4. wait for explicit confirmation or another correction; and
5. only then resume one-at-a-time clarification or produce `Confirmed request`.

A correction that changes nothing above gets a one-line acknowledgement, but it is never a confirmed request and is never silently merged into a later question or the summary.

## Clarification Rules

- Ask one decision-impact question at a time when a gap remains.
- Treat business intent, user-visible scope, and ambiguous terms as questions; do not infer them from code.
- Ask nothing that project facts already answer.
- Match the user's language and terminology. Name a new technical term only when precision needs it.
- Name the specific ambiguity in the echo-back or next question: vague quantifiers, implicit scope, pronouns, missing actors, constraints, context, and boundaries.
- A request already clear after the echo-back needs no extra questions; exploration still runs and its findings still reach the summary.
- Required formats (echo-back fields, question block, fixed summary) are mandatory. Wording inside them may be natural and conversational; the structures may not be skipped or abbreviated.

## Fixed Output Contract

```text
Confirmed request:
- Goal: <user outcome>
- Scope: <included behavior and surfaces>
- Out of scope: <explicit exclusions>
- Constraints: <must-not-change conditions, or none>
- Acceptance: <observable proof of success>
- Required behaviors: <B1..Bn observable outcomes, or none — reason>
- Invariants: <conditions that must always hold, or none>
- Edge/failure cases: <inputs, actors, or states that must be handled, or none>
- Identified gaps/risks: <holes, risks, and blind spots surfaced during exploration, or none>
- Directions considered: <directions discussed with trade-offs, including rejected ones, or none>
- Recommended direction: <recommendation and rationale, or none>
- Open questions: <none or unresolved blocker>
- Status: clarified
```

The summary records the agreed request and the exploration findings only. It must not contain an implementation plan, solution-space design, lifecycle route, or handoff instruction. It is the factual basis downstream skills — starting with `devflow-spec` — build on; record findings faithfully rather than trimming them.

After the user confirms the summary and chooses a depth, record the depth and create or update the requirement row in `docs/requirements.md` with status `open`. Pure Q&A, lookup, and read-only verification create no row.

## A/B/C Gate

🛑 STOP — after the fixed summary, present these choices and wait for one explicit user selection. Recommend one depth and explain why.

On DeepSeek Harness (DSH), present the gate through the structured `ask_user_question` tool as one single-select question with options A / B / C.

| Depth | User-selected outcome | Direct start after selection |
|---|---|---|
| A | Full design contract and implementation plan | `devflow-spec` |
| B | Implementation plan without a saved Spec | `devflow-cut` |
| C | Smallest approved change without a Plan Pack | `devflow-cut` |

Record `Depth: A`, `Depth: B`, or `Depth: C` with the selected branch input. Do not infer depth from request size. A missing or changed selection returns the relevant facts to `devflow-core`.

## Anti-Rationalization

| Excuse | Reality |
|---|---|
| "The request is obvious or simple, so skip the echo-back or the analysis." | Hidden assumptions cause changed-wrong work, and simple-looking requests hide the most of them. Echo the understanding first; then walk the checklist, where "nothing found" is cheap. |
| "I can choose the depth while clarifying." | Recommend a depth based on risk and handoff needs. The user selects A/B/C. |
| "Several questions save time." | One question at a time makes the answer unambiguous. |
| "Code reveals business intent." | Code shows current behavior, not the desired outcome. Confirm intent. |
| "A design contract is a better summary." | A design contract decides how; this skill records what plus exploration findings. |
| "The user corrected one detail, so continue silently." | Re-echo the corrected understanding before proceeding. |
| "Formats are optional when the conversation flows." | Optional formats are skipped formats. The structures are mandatory; only the wording is free. |
| "Recommending a direction is route selection." | Problem-space recommendation is this skill's duty; lifecycle routing is Core's. |
| "A recovery restart means I own recovery." | Recovery remains in `devflow-pua`; perform only the normal clarification process. |

## Red Flags — Stop

- Selecting a depth or branch on the user's behalf.
- Treating a tentative technical recommendation as an approved design or implementation plan.
- Creating a design contract, spec, plan, ADR, documentation landing, or visual expression.
- Skipping the multi-angle exploration because the request looks simple.
- Treating clarification depth as permission to skip the echo-back, required confirmation, or recommendation.
- Combining several user questions into one message.
- Starting a branch before the user selects A/B/C.

## Verification

Before leaving this skill, confirm:

- [ ] Facts were read and shown with their source, or recorded as unknown; the first message echoed all fields, any premise conflict, and every fill-in.
- [ ] The echo-back was confirmed separately when required, or together with explicit depth selection.
- [ ] Each additional question resolved one real gap and used the `Question / Recommended answer / Why now` block.
- [ ] Exploration fit the depth hint and material findings reached the summary.
- [ ] The summary carries required behaviors (B IDs), invariants, and edge/failure cases.
- [ ] Technical recommendations cite relevant evidence and stay provisional.
- [ ] Any changed understanding was re-echoed and confirmed.
- [ ] The fixed `Confirmed request` summary contains every required field, including gaps/risks, directions, and recommendation.
- [ ] The summary contains no implementation design or user-unselected branch.
- [ ] A/B/C was presented after `Status: clarified`, and only the user-selected branch started.
