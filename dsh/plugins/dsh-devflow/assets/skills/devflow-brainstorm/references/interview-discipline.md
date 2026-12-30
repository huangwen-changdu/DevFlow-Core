# DevFlow Brainstorm Interview Discipline

Use this reference only while `devflow-brainstorm` clarifies and explores a request. It is not a route, design, planning, recovery, or documentation workflow.

## Depth Ledger

Read the shared `skills/devflow-core/references/depth-ledger.md` before fixing clarification depth. High uncertainty or risk debt keeps `standard`/`deep`; low depth permits `compact`, but new behavior still goes through Brainstorm. Stop when no decision-impact unknown remains; do not keep asking to raise a score.

## Clarification Loop

```text
User request
-> read minimum relevant facts
-> Semantic Echo-Back (purpose, observable success, likeliest misunderstanding and decision limits), then material evidence
-> wait for confirm or correction if materially unsettled or explicitly grilled
-> one question at a time, each with a recommended answer
-> structured question tool on capable hosts (2-4 concrete options plus Other), text block otherwise
-> one-to-two-sentence acknowledgement, then immediately ask the next question
-> mandatory multi-angle exploration and problem-space recommendation
-> corrected echo-back when understanding materially changes
-> unresolved fill-ins and premise conflicts put to the user
-> fixed Confirmed request summary
-> user-selected A/B/C gate
-> A starts Spec; B/C start Cut; missing depth returns facts to Core
```

`devflow-core` consumes only missing-depth, exception, and non-unique facts. This reference presents A/B/C but never selects the depth; the selected branch starts directly.

## Clarification Depth

Core selects a depth hint for analysis breadth. The echo-back and explicit depth approval remain required. Combine them with findings for an ordinary request without unresolved material uncertainty or a premise conflict. Use separate echo-back confirmation for explicit grill or unsettled requests.

| Tier | Entry condition | Moves |
|---|---|---|
| `compact` | Core has supplied clear goal, scope, constraints, acceptance, and a bounded material-risk reason. | Echo-back, risk/edge/acceptance check, decision-impact questions only, then fixed summary. |
| `standard` | Several relevant uncertainties or interacting impacts exist without full ambiguity. | Fitting angles with trade-offs and recommendation; every other duty unchanged. |
| `deep` | Ambiguity, high impact, cross-module/external effects, irreversible/security/data-loss/permission/contract risk, or missing facts. | Full multi-angle checklist with per-angle report; directions with trade-offs; recommendation. |

When no decision-impact gap remains, ask no clarification question. An explicit A/B/C choice in response to the combined message confirms its summary.

## Semantic Echo-Back

Use Core's plain-language restatement once. Test the literal request against the intended result. If the distinction changes the work, ask for the missing decision. Separate an inference from a stated purpose.

> “让每个修过的 bug 都有自动测试。” 我理解你想防止同一个问题再次出现。这次是让 DevFlow 以后每次修复都留下测试，还是也要给当前仓库的旧问题补测试？

When the user has already said “只改通用流程”, reuse that answer.

> 你希望以后每次修复都能自动发现同类问题复发。修复前用例能抓到问题，修复后同一用例通过。我会沿用现有流程和测试工具，补历史用例或引入新工具前先问你。

Keep the decision-relevant evidence visible in the user's language. What I read gives the source and finding. Where your terms or facts seem off identifies any premise conflict. What I infer labels assumptions and their basis. What I do not know identifies a missing decision.

Rules:

- When required separately, it is its own message and ends with the confirm-or-correct question. In a combined message, ask only for the depth choice.
- Omit empty labels. Keep the purpose, observable success, likely misunderstanding and relevant decision limits.
- If multiple interpretations are plausible, present the alternatives in the echo-back; do not choose one.
- Facts from code, configuration, tests, or documentation are stated rather than asked.
- Business intent and user-visible boundaries are confirmed rather than inferred.
- If the user corrects the understanding, apply the Understanding Revision Rule below.
- For a separate echo-back, use the structured question tool when available. Keep the short restatement visible.

## Visible Reasoning

A conclusion the user cannot check is indistinguishable from a guess. Show the evidence the user needs to check a conclusion.

| Item | Visible as | Example |
|---|---|---|
| What was read | `path:line` or the command, plus what it showed | `skills/devflow-cut/SKILL.md:41 → 第 4 步先问"这件事是否已经存在"` |
| What it ruled out | the question this fact made unnecessary | "所以我不再问「要不要新建一套机制」" |
| Inference | the inference, its basis, and what would overturn it | "我推断 A，依据 B；如果 C 成立则相反" |
| Unknown | a concrete fill-in request, with why it changes the answer | "你还需确认 X，它决定 Y" |
| Wrong term or premise | the user's words, the project fact, and which one governs | "你说有缓存层，但 `src/` 里没有；是记错，还是指另一套？" |

Rules:

- Show the reading that changed the request, and the reading that came back empty when its emptiness was load-bearing. Do not narrate every tool call; the visible reasoning is one screen of evidence, not a transcript.
- A reading that arrives after the echo-back is shown with the next question: what was read, and what it changes.
- A fact that suppressed a question is still shown. Silence about a fact reads as never having read it.
- An inference is labelled as inference and never folded into the facts line.
- An unknown is stated as something the user must fill, not as a rhetorical question and not as a silent default.
- A wrong term or a misremembered premise is stated outright: the user's words, the project fact, the conflict, and which one governs. Never silently adopt a wrong premise to avoid friction, and never silently override it either — say which one you are using and why.
- When the rest of the picture is confirmed, do not close on what is still unknown. Put every unresolved unknown that changes scope or acceptance, and every unresolved premise conflict, to the user as a direct fill-in request. When nothing remains, say so in one line.

This section carries the evidence behind the request record. It is not a design review, a plan, or a log of actions.

## Multi-Angle Checklist

Use the angles relevant to the depth hint. For `deep`, walk every angle and state the result. At other depths, report findings that change the decision and any significant negative result that rules out a risk:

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

Evaluate every request. Surface only supported findings. Keep the existing recommendation and depth choice even when the requested path is best.

- Identify gaps, contradictions, risks and missing stakeholders.
- Consider simpler alternatives and ways to avoid recurring work. Recommend an improvement only with evidence of benefit and a concrete trade-off.
- Recommend a direction with its rationale. Record rejected directions and why they were dropped.

When technical feasibility, reuse, or risk affects the request, apply matching specialist findings and make a provisional recommendation. For example, an existing scheduler may cover retry needs, so the user can decide whether a different retry guarantee is required. Leave the design contract and implementation steps to the selected branch.

Recommendations are disposable conversation material that helps the user decide what they want; they never commit the project to a design.

## Understanding Revision Rule

When a user correction changes the goal, scope, exclusions, constraints, acceptance, terminology, actor, or a load-bearing assumption, it interrupts the current clarification chain:

1. stop the pending question;
2. update facts, inferences, unknowns, and premise conflicts;
3. send a complete corrected Semantic Echo-Back; and
4. wait for confirmation before asking another question or producing `Confirmed request`.

A correction that changes none of those may receive a direct one-line acknowledgement, but it must not be treated as a confirmed request. Do not silently absorb a correction into a later question or the summary.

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

When using the structured tool, give 2-4 concrete options that represent realistic answers, keep the recommended answer visible, and never replace the answer with a generic Yes/No unless the question is genuinely binary.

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

When no clarification blocker remains, present this request record with the A/B/C gate:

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

This summary is the factual basis downstream skills — starting with `devflow-spec` — build on; record findings faithfully. It carries no implementation plan, solution-space design, lifecycle route, or handoff.

## A/B/C Gate

After the fixed summary, recommend a depth with a reason and present A, B, and C. Wait for the user's explicit choice. Record the selected `Depth` with the branch input: A starts Spec and B/C start Cut. A missing or changed depth returns facts to Core.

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
| "The user wants speed, so skip approval." | Combine confirmations only when allowed. Wait for the user's depth choice. |

## Verification

- [ ] The echo aligned purpose, success, likely misunderstanding and relevant decisions without empty labels.
- [ ] Each load-bearing fact was shown with its source, and each inference was labelled as inference.
- [ ] Unknowns were stated as fill-in requests, and unresolved premise conflicts were put to the user before the summary.
- [ ] The echo-back was confirmed separately when required, or with explicit depth selection.
- [ ] Questions were one at a time, fact-backed, and each used the `Question / Recommended answer / Why now` shape.
- [ ] Exploration fit the depth hint and material findings reached the summary.
- [ ] Technical recommendations cite relevant evidence and stay provisional.
- [ ] Changed understanding was re-echoed and confirmed before proceeding.
- [ ] `Confirmed request` includes every fixed field, followed by an explicit A/B/C user gate.
- [ ] The summary contains no design, route, handoff, documentation, recovery, or implementation instruction.
- [ ] Structured question tool used for every question when the host provides one, with 2-4 concrete options and an Other field.
