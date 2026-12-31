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

This skill owns the confirmation flow, `Confirmed request` fields, Understanding Revision Rule, and A/B/C gate. Use `references/interview-discipline.md` only for visible-reasoning fields, multi-angle exploration, one-question judgment, and ambiguity signals.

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

1. **Read facts first.** For a restatement-only request, reply with the restatement and wait before tools. Otherwise read relevant facts; before evaluating technical constraints or options, load matching external skills via the host under Method 1 in `core-methods.md`. Reuse answers already given in this conversation.
2. **Plain-language echo-back.** Use Core's plain-language restatement once in the user's language (what the user wants to achieve and why, observable success, likeliest misunderstanding and decision limits). Attach relevant items from `Visible Reasoning` in `interview-discipline.md` (sources, premise conflicts, labelled inferences, user fill-ins), omitting empty labels; never print a second evidence template or tool-call narration.
3. **Confirm once, at one gate.**
   - Clear ordinary request (no unresolved material uncertainty or premise conflict): skip a separate "Is this right?" step. Present echo-back, exploration findings, the Fixed Output Contract summary, and the A/B/C choice in ONE message; that A/B/C choice is the single confirmation request, and choosing A/B/C confirms the displayed summary.
   - Separate confirmation is kept ONLY for: an explicit grill/stress-test request, an unresolved material uncertainty or premise conflict, or after a material correction under the Understanding Revision Rule. Ask via the structured question tool when available ("Is this right?" with confirm/correct options); per One-Question Discipline, a cancelled, empty, or failed tool result is not an answer — ask once as text and stop. Do not show A/B/C before it resolves.
4. **Clarify only real decision-impact gaps.** Apply `One-Question Discipline` in `interview-discipline.md` for what qualifies, category order, the `Question / Recommended answer / Why now` block (text fallback), and structured question tool options (2-4 concrete options plus Other). Ask nothing project facts or prior answers establish. After each answer, apply the Understanding Revision Rule if scope, constraints, acceptance, or a load-bearing assumption changed; otherwise move to the next real gap or to exploration.
5. **Explore the problem.** Match `Multi-Angle Checklist` in `interview-discipline.md` to the depth hint; surface gaps, risks, directions, and one recommendation. Carry `Required behaviors` (B IDs), `Invariants`, and `Edge/failure cases` into the summary. If exploration exposes a new decision-impact gap, ask before proceeding to the gate.
6. **Present and hold at the gate.** When no decision-impact gap remains, output the Fixed Output Contract summary and the A/B/C Gate below (on DSH via structured `ask_user_question`). On a clear ordinary request this message is the first and only confirmation prompt. Wait for explicit user selection before starting a branch, editing code, or recording the request row; never select depth yourself. If a reply or depth choice adds or changes scope, permission boundary, or constraints, apply the Understanding Revision Rule before branching.

## Problem-Space Recommendation

On every request:

- Identify gaps, contradictions, risks and missing stakeholders.
- Look for simpler options, missed risks and avoidable repeat work. Offer an improvement only when the benefit justifies its cost.
- Recommend a direction and explain why. Keep the requested path when it fits. Never invent alternatives to fill the summary.
- Record real rejected directions with reasons.

Offer a tentative technical direction when evidence about feasibility, reuse, cost, or risk changes the decision. Say what supports it and which trade-off matters. Carry material constraints and the recommendation forward. Leave design commitments, contracts, and implementation steps to the selected branch.

A suggestion never expands the approved scope.

## Understanding Revision Rule

A correction (including an A/B/C or follow-up reply that expands scope, crosses a permission boundary, or changes constraints) is not permission to continue from the previous selection. If it changes the goal, scope, exclusion, constraint, acceptance, permission/actor boundary, terminology, or a load-bearing assumption:

1. stop the pending question or branch entry;
2. replace superseded facts and assumptions with the corrected understanding (never silently adopt or silently override a wrong premise);
3. surface any permission or scope conflict and send a complete updated echo-back with new gaps; and
4. wait for explicit confirmation before further questions, a new `Confirmed request`, or a new A/B/C choice. A previous depth selection does not authorize the changed scope.

A correction changing none of those gets a one-line acknowledgement, never a silent merge into the summary.

## Clarification Rules

- Treat business intent, user-visible scope, and ambiguous terms as questions; do not infer them from code.
- Match the user's language and terminology. Name a new technical term only when precision needs it.
- Name the specific ambiguity in the echo-back or next question: vague quantifiers, implicit scope, pronouns, missing actors, constraints, context, and boundaries.
- Keep all three echo-back points in ordinary prose. Preserve the question block and fixed summary.

## Fixed Output Contract

```text
Confirmed request:
- Goal: <user outcome and purpose>
- Scope: <included behavior and surfaces>
- Out of scope: <explicit exclusions>
- Constraints: <fixed boundaries, delegated choices and decisions reserved for the user, or none>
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

This block is the single owner of `Confirmed request` fields (references point here, never to a copied template). The summary records the agreed request and exploration findings only — no implementation plan, solution design, lifecycle route, or handoff. Receipts and handoffs cite the sources and evidence already recorded or read rather than re-printing a second evidence form.

Presenting `Confirmed request` with its A/B/C options: pipe that message via stdin to `node scripts/devflow-receipt.js --mode confirmation` (resolve `devflow-receipt.js` per Script Path Resolution in `core-methods.md`) and fix any non-zero exit's missing fields before stopping; without a script environment, self-check once for `Goal`, `Scope`, `Acceptance`, `Required behaviors`, `Status: clarified`, and A/B/C options.

After the user confirms the summary and chooses a depth, record the depth and create or update the requirement row in `docs/requirements.md` with status `open`. Pure Q&A, lookup, and read-only verification create no row.

## A/B/C Gate

🛑 STOP — after the fixed summary, present these choices and wait for one explicit user selection. Recommend one depth and explain why.

Outside DSH, list A/B/C as text options in the same message as `Status: clarified` and stop — do not call a question tool for A/B/C or restate A/B/C in a follow-up message. On DeepSeek Harness (DSH), present the gate through the structured `ask_user_question` tool as one single-select question with options A / B / C. Any structured gate response that is cancelled, failed, empty, or advises continuing with assumptions ("无答案继续") is not a user selection: never assume depth or continue on reasonable assumptions, never start a branch, and print the A/B/C text options once and stop awaiting the user.

| Depth | User-selected outcome | Direct start after selection |
|---|---|---|
| A | Full design contract and implementation plan | `devflow-spec` |
| B | Implementation plan without a saved Spec | `devflow-cut` |
| C | Smallest approved change without a Plan Pack | `devflow-cut` |

Record `Depth: A`, `Depth: B`, or `Depth: C` with the selected branch input. Do not infer depth from request size. A missing or changed selection returns the relevant facts to `devflow-core`.


## Verification

Before leaving this skill, confirm:

- [ ] Echo covered purpose, observable success, likeliest misunderstanding and decision limits with sourced facts; one-question-at-a-time clarification resolved real `decision-impact gap` items without repeating known answers.
- [ ] Confirmation count matches rule (one combined prompt for clear ordinary requests; separate confirmation only for grill, material uncertainty, or material revision) and exploration matched the depth hint.
- [ ] Fixed `Confirmed request` carries all required fields (`Required behaviors`, `Invariants`, `Edge/failure cases`, gaps/risks, directions, recommendation), `Status: clarified`, and no implementation design or user-unselected branch.
- [ ] `devflow-receipt.js --mode confirmation` (or no-script self-check) passed on summary plus A/B/C, and only the user-selected branch started.

