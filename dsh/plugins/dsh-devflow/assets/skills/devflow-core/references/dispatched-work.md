# Dispatched Work

Owner: `devflow-core`; loaded only for the `Dispatched` entry — a work ticket a coordinator (MOSS, Orca dispatcher, or supervising agent) hands to a worker on behalf of the owner. Direct sessions keep the Brainstorm/Spec/Plan stops and the A/B/C gate.

An accepted ticket *is* the contract. Do not reopen clarification, do not wait for an in-session A/B/C selection, and never ask the owner directly: the dispatcher relays.

For delegated work, inherit the ticket's purpose, acceptance and decision limits. Use the stated outcome if no broader purpose was supplied. Return a gap only if it affects a decision. Report useful out-of-scope ideas to the dispatcher without acting on them or adding an owner confirmation.

## Ticket Fields

Require these before building. A missing or ambiguous field is a return to the dispatcher, not an invitation to guess.

| Field | Content |
|---|---|
| Task nature | Read-only investigation, fix, behavior change, refactor, docs, or review — and whether code changes are authorized |
| Granted scope | Named files, areas, or modules the ticket authorizes, plus explicit exclusions |
| Acceptance and evidence | Observable acceptance, required commands, proof-tier hints, artifacts to deliver |
| Decided and open facts | Facts the owner settled, and open decisions the worker may not settle alone |
| Return path | Dispatcher channel and delivery format |

A ticket without explicit change authorization is read-only: report facts and propose scope, do not edit.

## Route

Sense -> Cut -> (Plan only when construction needs several steps) -> Build -> Prove -> Record. Brainstorm, Spec, Plan approval, and A/B/C are skipped because the ticket already carries the approved scope.

- Fast Small-fix stays available only when the ticket names an explicit fix to existing behavior and every Small-fix condition holds, including `devflow-smallfix.js` `NARROW_OK`.
- A read-only investigation stays read-only: Problem framing and evidence, no edits.
- Proof tier is unchanged: `narrow` only for a Fast Small-fix; protected, cross-module, irreversible, or explicitly reviewed work is `full`.
- Cut, Prove, and Record are never skipped. The ticket's exclusions are the Cut boundary; widening them is scope drift.
- Record keeps the repository ledgers current exactly as in a direct session.

## Return To The Dispatcher

Return facts, impact, options, and the decision needed — never the decision itself. Return for:

- missing or ambiguous authorization, or a decision-impact unknown;
- a protected surface the ticket did not authorize (auth, permissions, payments, data migration/deletion, public contract, security, irreversible operations);
- scope drift, or acceptance that cannot be met inside the granted scope;
- `CUT_REDUCE`, `CUT_REUSE`, `CUT_BLOCKED`, `BUILD_BLOCKED`;
- Proof FAIL or BLOCKED whose repair needs a decision.

While waiting, finish what the ticket does determine and name exactly what is blocked.

## Delivery Format

```text
Dispatched: <ticket id or one-line title> · route <route> · proof tier <tier>
Done: <granted scope delivered; commit SHA or artifact paths>
Changed: <file list>
Evidence: <observed outcome against ticket acceptance, checks and unverified effects>
Open / out of scope: <facts, impact, options, decision needed, owner of that decision>
```

The delivery is a completion artifact: it describes the accepted final state for a reader who did not see the session and separates delivered scope from pending decisions.

## Boundaries

- A dispatcher relay is not approval for work outside the ticket.
- The merged status line names the dispatcher, not the owner, when a decision is awaited.
- A ticket never overrides a repository rule; a conflicting ticket fact returns to the dispatcher.
- A direct instruction from the owner inside the session still wins.
