# DevFlow-Core

DevFlow-Core is a practical AI development workflow framework. It turns the strongest usable methods from Ponytail, Agent Skills, Superpowers, PUA-Driven Spec Engineering, and PUA into one native, lightweight flow developers can install and use every day.

It is not a link collection. The useful parts are built into this repo as rules, skills, commands, checklists, platform entries, and validation.

## What It Gives Developers

- A hybrid default flow: Brainstorm owns explicit A/B/C selection, deterministic success edges flow directly, and Core routes only non-unique, failure, recovery, or scope-change states
- A Fast / Design-lite / Design / Build / Recovery router with clear small-request gates and user route choice when the boundary is unclear
- A Method Lens selector for choosing Root Cause, Working Backwards, First Principles Cut, Data/Proof, or Operational Owner strategy when the route needs more than generic process
- A Ponytail-style ladder that prefers no-change, reuse existing code, available environment skill, standard library, native platform, installed dependency, one-line/config, then minimum new code
- Brainstorming that confirms request fields and re-echoes changed understanding, while Spec compares real options and records the reviewable design contract
- Anti-overengineering gates before dependencies, abstractions, config, folders, framework layers, and generic engines
- Karpathy-style minimal change rules so every changed line traces to the user goal
- Implementation slices with per-slice verification when work spans multiple steps
- Completion proof with actual command output and `PASS / FAIL / BLOCKED`
- Recovery rules for failures: re-read facts, list 3 hypotheses, switch approach, verify again
- Multi-platform entry files for Codex, Claude Code, opencode, CodeBuddy, WorkBuddy, Copilot, Gemini-style extension metadata, and command-capable hosts — per-platform setup in [docs/platform-setup.md](docs/platform-setup.md)

## Quick Start

One runtime pack, every platform reads its own entry:

| Platform | Entry it reads |
|---|---|
| Codex / opencode / shared agents | `AGENTS.md` |
| Claude Code | `CLAUDE.md` + `.claude/settings.json` (SessionStart hook) |
| CodeBuddy IDE | `.codebuddy/rules/devflow-core/RULE.mdc` |
| GitHub Copilot / VS Code | `.github/copilot-instructions.md` + `.github/instructions/` |
| WorkBuddy | GUI project instructions + imported `skills/` (manual, see guide) |
| Skill-capable hosts | `.agents/skills/devflow-*/SKILL.md` |
| Command-capable hosts | `commands/*.toml` |

Install the pack into a target project with one command:

```bash
npm run onboard:target -- ../my-project            # runtime + docs map + checks
npm run onboard:target -- ../my-project --dry-run  # preview only
```

The shortcut installs the runtime, scaffolds `PROGRESS.md`, a `Makefile` command entry, a layered `docs/ARCHITECTURE.md` skeleton, and a derived `docs/specs/INDEX.md` when missing, creates `docs/INDEX.md` plus the `docs/requirements.md` / `docs/hotfix-log.md` ledger skeletons when the map is new, then verifies the map and the installed indexes. It never overwrites existing files and is safe to rerun.

Or run the steps individually:

```bash
npm run install:target -- ../my-project
npm run install:target -- ../my-project --write
npm run install:target -- ../my-project --check
npm run install:target -- ../my-project --migrate   # upgrade an older skills/ layout (review changed files first)
npm run doctor:target -- ../my-project               # check .agents/skills and legacy leftovers
node scripts/devflow-docs.js --init
node scripts/devflow-docs.js --check
```

The installer copies runtime entry files, hook files, skills (to `.agents/skills/`), commands, and the target-runtime checkers. It does not copy product docs or validation harness files. Existing files are skipped unless `--force` is passed; use `--check` later to detect drift. `--migrate` implies `--write` and removes only legacy `<project>/skills/` copies whose bytes match the installed pack; it stops without deleting while any installed file is missing or differs, and a legacy copy with different bytes stays for review.

For personal global access, install user-level skills, commands, and scripts:

```bash
npm run install:user -- --write                 # ~/.codex by default
npm run install:user -- --home ~/.claude --write
npm run install:user -- --home ~/.codebuddy --write
```

The user installer never installs `AGENTS.md`, `CLAUDE.md`, or project-specific host rule files — those stay project-level.

**Per-platform setup, sync scope, and daily usage: [docs/platform-setup.md](docs/platform-setup.md).**

### Sync Scope And Merge Policy

Use user-level sync for reusable agent capabilities and project sync for repository rules. The agent must ask which target project to use before syncing project-scoped files; do not infer a project from the current shell directory.

| Surface | Scope | Sync policy |
|---|---|---|
| `skills/`, generic `commands/`, and `scripts/devflow-*.js` | User level: `~/.codex`; optionally `~/.claude` | Run the user installer with a dry-run first. Existing files are skipped by default; use `--write --force` only when replacing the user-level runtime is intentional. |
| `.github/`, `.claude/`, `.codebuddy/`, and `.codex/` rule surfaces | Target project | Merge the DevFlow rule block into the target's existing host rule. Preserve local rules and host-specific configuration; do not copy these directories into a global user home. |
| `commands/`, `scripts/`, `hooks/`, `AGENTS.md`, and `CLAUDE.md` | Target project selected by the user | Run `npm run install:target -- <project>` first. The installer checks an existing `AGENTS.md` before any write: local headings (`##`-`######`) are merged into the new contract, while a difference it cannot map is a conflict that fails the install and leaves the file untouched. `--force` never replaces `AGENTS.md`. |

The installer merges the DevFlow SessionStart entry into an existing `.claude/settings.json` on every write, including with `--force`, so custom keys such as `permissions` survive. `AGENTS.md` is checked first: local H2 sections are preserved in a merge; an unmappable difference is reported as a conflict and the file is left unchanged. Project skills install to `.agents/skills/`, the skill root skill-scanning hosts read; `--check` reports a legacy `skills/` tree from an older install as stale, and `--migrate` removes legacy copies whose bytes match the installed pack or the hash recorded by the previous manifest (line endings normalised), without touching differing files or project-owned skills. When merging `AGENTS.md`, preserve the target project's existing constraints and add the DevFlow route, Cut, Prove, and recovery rules without duplicating or contradicting local instructions.

If a host supports slash commands, use:

```text
/devflow          route a task through Fast / Design / Build / Recovery
/devflow-spec     create and validate a requirements spec before planning
/devflow-plan     create one reviewed, executable plan from a `CUT_PASS`-bounded approved design or spec
/devflow-review   review a diff or plan for overengineering and scope drift
/devflow-debt     harvest intentional devflow: simplification markers
/devflow-prove    verify before claiming done
/devflow-simplify simplify a change before review, behavior unchanged
/devflow-pua      recover when a result is wrong, challenged, or repeatedly misses the target
/devflow-learn    capture reusable corrections and pitfalls
/devflow-audit    audit a repository or scope for bugs, risk, load failures, missing tests, slowness, and every cut with its replacement
/devflow-grill    stress-test / 拷问 a request or plan with one-question clarification
```

When installed into a target project, only the target-runtime scripts are copied. These are the scripts a developer runs inside the target project:

| Script | Use inside target project |
|---|---|
| `node scripts/devflow-spec.js <spec-file>` | Check that a DevFlow spec has required sections, clear content, and the right `docs/specs/` landing path before planning. |
| `node scripts/devflow-plan.js <plan-file>` | Check a Plan Pack. v2 plans need a slim header, a valid `Status`, six fields per task (`Task` / `Files` / `Change` / `Acceptance` / `Verify` / `Not doing`), a `Cut` line with a non-empty `Rejected`, and a `## Progress` table whose `done` rows carry evidence; Chinese or English Change/Verify wording is accepted. Legacy plans that still carry `Task type`, `Change mechanics`, `Steps`, and `Prewalk` keep validating under the legacy rules. The checker validates structure rather than generating plans or judging architecture. |
| `node scripts/devflow-plan.js --index` | Check that `docs/plans/INDEX.md` and `docs/features/INDEX.md` match the filesystem: every plan has exactly one row, row status matches the file header, `done` rows carry landing evidence, and feature rows point at real files and plans. It also validates the `docs/requirements.md` ledger created by `--init`: status whitelist, terminal evidence, `opt-out` reasons, artifact paths, and table continuity (a requirement row after a blank line is reported as `outside the ledger table`). |
| `node scripts/devflow-plan.js --loop` | Print a read-only loop report: requirement status counts, plan landing rate, feature rows, and learning-card promotion candidates. |
| `node scripts/devflow-review.js <plan-or-diff-file>` | Check whether a plan or diff includes the required reuse, native, overbuild, diff, and scope gates before detailed review. |
| `node scripts/devflow-debt.js .` | Harvest intentional `devflow:` simplification markers into a debt report. |
| `node scripts/devflow-audit.js <target-directory>` | Run a repo-wide lean candidate scan for overengineering, missed reuse, stdlib/native replacements, and YAGNI abstractions. The full audit reads this as first-pass evidence and reports correctness, safety, load, and tests separately. |
| `node scripts/devflow-skills.js [--migrate] [--json]` | Check that project skills live under `.agents/skills/` and report legacy `skills/` copies; `--migrate` removes verified duplicates inside the project, without the DevFlow-Core package. |
| `node scripts/devflow-smallfix.js --check --declared-files 1 --declared-lines 8 --verify "npm test"` | Mechanically gate a Fast Small-fix: require the post-diagnosis declared budget, count actual files/lines, block protected paths, deletions, binaries, manifest changes, and run the verification itself. `NARROW_OK` permits narrow; `PROMOTE` uses `standard`; file/line counts are warnings, not hard caps. Projects can add protected substrings or warn thresholds in `.devflow/smallfix.json`. |
| `node scripts/devflow-docs.js --status` / `--init` / `--refresh` / `--check` / `--hotfix` | Inventory, scaffold, refresh the derived spec index, and verify. The master map stays a router (90-line limit); leaf specs live in the derived `docs/specs/INDEX.md`, rebuilt by `--refresh`. `--init` also creates the requirements and hotfix ledgers when it builds the map, never overwrites existing files, and marks unknown authority rows as `[待确认]`. `--hotfix` appends one formatted defect-fix row from `--symptom`/`--cause`/`--files`/`--test "file#case"`/`--verify` and creates the header when missing. |

Saved specs should land in the current target project's `docs/specs/YYYY-MM-DD-<short-kebab-name>.md` unless that project already documents another specs path. Saved implementation plans should land in the current target project's `docs/plans/YYYY-MM-DD-<short-kebab-name>.md`. `docs/features/` is for feature ledgers and the capability index, not generated specs or task plans.

`docs/rule-health.md` records each standing rule or check with its last real interception and a quarterly `keep`/`downgrade`/`remove` decision; a rule with no case for 90 days is downgraded or removed instead of accumulating.

`docs/features/INDEX.md` and `docs/plans/INDEX.md` are the one-hop entry for a new session: the feature index says what exists, where its entry point is, and how to verify it; the plan index says which plans are approved, in progress, or landed. Both are machine-checked by `node scripts/devflow-plan.js --index` and `npm run index:verify`. `docs/requirements.md` records one row per confirmed requirement from `open` to `landed`, keeps an explicit user skip as `opt-out` with a reason, and is validated by the same command; `node scripts/devflow-plan.js --loop` reports the loop state.

## Wiki publishing

The repository docs are the source of truth; the GitHub wiki is a generated, read-only view for humans. Skills never read the wiki, so it cannot become a second source of truth.

```sh
npm run wiki:check   # compare the local wiki clone with the generated pages
npm run wiki:write   # render the pages into the clone
node scripts/devflow-wiki.js --push   # commit and push them (explicit)
```

The generator renders `Home.md`, `_Sidebar.md`, and one page per source file (`docs/features/INDEX.md`, `docs/requirements.md`, `docs/plans/INDEX.md`, `docs/project-knowledge/AI-START-HERE.md`); every page carries a generated notice and its source path.

First-time setup: create any page in the GitHub wiki UI so the wiki repository exists, then clone it. `npm run wiki:check` prints the exact command when the local clone is missing and exits 0, so it never blocks local work. Set `DEVFLOW_WIKI_DIR` to use another clone location. Editing a wiki page by hand makes the next check report `wiki page out of date`, which is the intended drift alarm.

Specs and plans may carry an optional `Status: draft | approved | in-progress | done | abandoned` header for cross-session lifecycle tracking; `node scripts/devflow-spec.js` and `node scripts/devflow-plan.js` validate the value and treat a missing field as legacy. Long-term iteration planning for DevFlow-Core itself lives in [docs/iteration-plan.md](docs/iteration-plan.md).

All checker scripts accept `--json` for a single-line machine-readable summary. `npm run install:target -- <project> --write` records `.devflow-manifest.json` (package version + installed paths and hashes) in the target; skills are recorded under `.agents/skills/`, and `--check` then reports upstream version changes with an upgrade command.

Other `.js` files under `scripts/` are DevFlow-Core maintainer checks, installer tests, and coverage reports. They stay in this package and are not the daily runtime surface for target projects.

## Runtime Flow

Before editing a new direct request, the agent restates the problem, what success looks like and the most likely misunderstanding in a few plain sentences. This also covers small fixes. Clear work proceeds under the existing approval rules. A correction gets a fresh restatement. A request to restate only stops before tools or edits. Questions, unchanged continuations and dispatched tickets skip this step.

> 你想让账单在没有订单时也能打开。空账单应该显示 0，有订单时金额保持原样。我理解这次只改显示，结算规则照旧。

| Route | Use When | Flow |
|---|---|---|
| Fast | Pure Q&A, fact lookup, verification, or a Small-fix (explicit, post-diagnosis declared budget, reversible, local, no protected surface, one-command proof) | Sense/Diagnose -> Depth Ledger -> Fix -> Prove (`narrow`); promote to Design-lite/Build when the gate misses |
| Design-lite | Clear low-risk existing-feature change that passes the risk gate, not eligible for Small-fix | Sense -> Cut -> Build -> Prove (skip Brainstorm; Depth C; `standard`) |
| Design | Requirement, behavior change, feature, architecture change, unclear ask, or multi-solution decision | Sense -> Brainstorm clarification -> user-selected A/B/C: A `Spec -> Cut -> Plan -> Build -> Prove`; B `Cut -> Plan -> Build -> Prove`; C `Cut -> Build -> Prove` |
| Build | User asks to implement, fix, land, or execute a change | Approved work enters Cut; A/B `CUT_PASS` directly enters Plan, C `CUT_PASS` directly enters Build, and completed Build directly enters Prove (`standard` or `full`). Core routes only missing depth, non-success, scope drift, blocked, recovery, or changed-intent facts. |
| Recovery | Repeated dissatisfaction with the same result in one task lifecycle or explicit `/devflow-pua` | `devflow-pua` diagnoses recovery -> recovery facts return to Core -> Core selects the next route |

For a clear request in Brainstorm, the echo-back and recommended A/B/C choice can share one confirmation. An explicit grill keeps separate confirmation. During Build, investigate a failed check and correct it within scope. Core handles material scope drift and failures that remain after focused correction.

After diagnosis, before claiming `narrow`, run `node scripts/devflow-smallfix.js --check --declared-files <n> --declared-lines <n> --verify "npm test"`. Pass the post-diagnosis estimate; actual above it promotes, and file/line counts are warnings rather than hard caps. The checker counts the actual diff, blocks protected paths, deletions, binaries, manifest changes, and its own policy/checker/runtime files, and runs the verification itself; only `NARROW_OK` permits narrow, and a missing checker or `PROMOTE` uses `standard`.

Proof tiers: `narrow` (Fast Small-fix) runs the named check, one regression, and a diff review; `standard` (Design-lite/Build) adds the Simplify Pass, adversarial checklist, Code Review Report, and Learn review; `full` (protected, cross-module, irreversible, or explicitly reviewed) adds Recall evidence, Coverage, and plan/requirement writeback. No matching evidence, no completion.

### Depth Ledger

After diagnosis or discovery, record four factors before choosing a tier: blast radius (files, modules, callers, contracts, data/state), uncertainty (reproduction, hypotheses, test gap, open unknown), irreversibility (revertible, migration/delete/external/security), and history (prior hotfix rows, cards, repeated failures). All factors at most 1 with no protected surface and no open decision-impact unknown -> `narrow`; any factor 2 or total at least 3 -> `standard`; irreversibility 2 or security/data/permission/contract risk -> `full`. An open decision-impact unknown blocks narrow and Build until resolved or promoted. For a new feature, low depth does not mean Fast Small-fix: new behavior always goes through Brainstorm; low depth -> compact Brainstorm + Cut C -> Build -> standard, high depth -> deep Brainstorm/Spec/Plan/full. Lines are a scope warning, not the depth.

## Copyable Workflows

### Small-fix Workflow

Use when a fix request arrives; the agent diagnoses first, then declares a files/lines budget and decides whether the work is narrow:

```text
Fix the null check in OrderService.
```

Expected route: `Fast -> Sense/Diagnose -> Depth Ledger -> estimate (files/lines) -> Fix -> Prove (narrow)` only after `node scripts/devflow-smallfix.js --check --declared-files <n> --declared-lines <n> --verify "<command>"` returns `NARROW_OK`. If diagnosis shows a larger or protected fix, or the checker returns `PROMOTE`, the agent promotes to Design-lite or Build. The user does not need to estimate the size.

### Problem Investigation Workflow

Use this when you want facts before any edit:

```text
Problem report: the login flow looks wrong. Check what is wrong, do not fix yet.
```

Expected route: `Problem -> Sense -> Prove facts`.

Local proof:

```bash
npm run trigger:verify
```

### Requirement Implementation Workflow

Use this when you want the agent to land a feature without skipping design or cut gates:

```text
Requirement: implement CSV export for orders.
```

Expected route: `Build -> Brainstorm clarification -> user selects C -> devflow-cut -> CUT_PASS -> devflow-build -> devflow-prove`.

Select A for `Spec -> Cut -> Plan -> Build`, B for `Cut -> Plan -> Build`, or C for `Cut -> Build`. Core resumes ownership only when an artifact has no unique successor.

Local proof:

```bash
npm run trigger:verify
npm run scenario:coverage
```

### Bug Fix Workflow

Use this when a defect needs a root-cause fix:

```text
Bug report: order totals sometimes render as NaN. Fix the bug.
```

Keep one named automated regression per defect, including a Fast Small-fix. Use the failing input, check that the test fails for the original reason, repair the code and rerun the same test. Keep it in the project's regular suite.

For earlier fixes, ask “把订单模块修过的 bug 补成自动回归测试”. DevFlow traces each bug to its report or fix, reuses matching tests and adds missing cases. It lists each bug with its test and observed results. Missing reproduction evidence stays visible as a gap.

After proof, record a new fix with an existing project-relative test file, its case name and the command that runs it. For example, in a project with that test:

```bash
node scripts/devflow-docs.js --hotfix --symptom "Empty order shows NaN" --cause "Missing default" --files "src/total.js" --test "test/total.test.js#empty order" --verify "node --test test/total.test.js"
```

The recorder requires `--test` and checks the file path and case format. It stores both values in the existing verification column. Prove checks the actual case and results. The recorder never executes the supplied command.

### Target Install Verification Workflow

Use this when you want to prove a target project received the runtime pack:

```text
Install DevFlow into a target project and verify the installed runtime did not drift.
```

Expected route: `Fast -> Prove`.

Local proof:

```bash
npm run install:target -- ../my-project --check
npm run install:verify
```

### Project Artifact Onboarding Workflow

Use this when a target project should answer the five repository questions from its own files.

```text
Inventory the project artifacts, install the runtime, initialize the docs map, and verify it.
```

Expected route: `Fast -> Prove`.

One command covers the install and verification steps:

```bash
npm run onboard:target -- ../my-project
```

It runs the sequence below internally and stops at the first failure: install the runtime pack, scaffold `PROGRESS.md`, a `Makefile`, a layered `docs/ARCHITECTURE.md`, and the derived spec index, create `docs/INDEX.md` when missing, run the map check, then run the index check. Reruns are idempotent because existing files are skipped and the map is never overwritten. Use `--dry-run` or `--preview` to inspect first.

The underlying steps, for troubleshooting:

```bash
# 1. Inventory (read-only; prints the next command for each missing artifact)
node scripts/devflow-docs.js --status --root ../my-project

# 2. Runtime pack (run from this repository)
npm run install:target -- ../my-project --write

# 3. Docs map (run inside the target project)
node scripts/devflow-docs.js --init
node scripts/devflow-docs.js --check

# 4. Index and ledger checks (--init creates the ledger skeletons)
node scripts/devflow-plan.js --index
```

The inventory covers twelve artifacts: `AGENTS.md`, `scripts/devflow-docs.js`, `skills/devflow-core/SKILL.md`, `docs/INDEX.md`, `PROGRESS.md`, `Makefile`, `docs/project-knowledge/AI-START-HERE.md`, `docs/requirements.md`, `docs/hotfix-log.md`, `docs/features/INDEX.md`, `docs/plans/INDEX.md`, and `.copilot/LEARNING_INDEX.md`. The first three may resolve at user level instead of project level.

`--init` generates the map from the detected tree and marks any authority row it cannot confirm as `[待确认]`; review those rows before relying on it. When it builds the map, it also creates the `docs/requirements.md` and `docs/hotfix-log.md` ledger skeletons, so a later fix has a record target; an existing map leaves ledger creation to the record node on first use. The knowledge pack, both indexes, and the learning index are created by the lifecycle after the first landed requirement.

## Core Skills

| Skill | Responsibility |
|---|---|
| `devflow-core` | Route the work, load the right next skill, preserve the output contract. |
| `devflow-brainstorm` | 通过 Semantic Echo-Back、Understanding Revision Rule 和逐项澄清确认 Goal、Scope、Out of scope、Constraints、Acceptance 与 Open questions；输出 `Confirmed request` 后停止。 |
| `devflow-spec` | For user-selected A, compare real options, write the reviewable design contract and saved spec, wait for approval, then directly enter Cut; non-success facts return to Core. |
| `devflow-plan` | From A/B `CUT_PASS`, write one reviewed v2 Plan Pack: slim header, per-task six fields (`Task` / `Files` / `Change` / `Acceptance` / `Verify` / `Not doing`), `## Recon` evidence, and `## Progress`; on approval record execution mode, update the plan index and requirement ledger, then directly enter Build while scope-drift facts return to Core. |
| `devflow-cut` | Apply reuse ladder, root-cause check, platform-native checklist, overbuild gate, cut intensity, and delete-list review. |
| `devflow-build` | Execute the smallest approved change in verifiable slices. |
| `devflow-prove` | Run the proof command or scenario, including Skill Activation Check for rule/skill changes; run the simplify pass on code changes before the adversarial and quality reviews, then report command/result/judgment. |
| `devflow-pua` | Stop wrong-path recovery when the same function, result, or requested capability is repeatedly reported as wrong, incomplete, or missing; re-ask or infer the desired result, switch approach, and return recovery facts plus any Brainstorm re-confirmation need to Core. |
| `devflow-learn` | Capture reusable corrections and pitfalls into `.copilot` learning cards. |
| `devflow-audit` | Run a repo-wide quality audit — bug, risk, scale, test, speed, lean — without applying fixes. Quality findings keep the 20-finding cap; every confirmed lean finding prints as a one-line cut with a concrete replacement, never as a count. The report adds `Apply next`: every safe anchor grouped by handoff path, with no cap — `/devflow-simplify` for behavior-preserving cuts, `devflow-core -> cut -> build -> prove` for structural cuts. The user confirms before anything is applied. Lean-only when the user asks only what can be cut. |

## DevFlow Brainstorm Interview Discipline

Development requests still start at `devflow-core`. The one-question interview behavior is core `devflow-brainstorm`, not a separate concept.

| Need | DevFlow behavior |
|---|---|
| Clarify a request | `devflow-brainstorm` sends a Semantic Echo-Back, applies its Understanding Revision Rule when needed, asks one question at a time, then stops at `Confirmed request`. |
| Preserve requirements and design | Brainstorm asks the user to choose A/B/C after clarification. A enters `devflow-spec`; after approval, its sole successor is Cut. |
| Preserve decisions/history | Core selects the relevant lifecycle owner only after exceptions or non-unique facts; feature ledgers preserve capability history. |

## Design Output Contract

Every design or plan must include:

```text
Goal: what to solve
Smallest useful plan: why this is the smallest useful solution now
Not doing: what is explicitly cut
Impact: modules/files/behavior involved
Verification: command or scenario that proves it
```

## Completion Output Contract

Every completion claim must include:

```text
Command: <actual command run>
Result: <key output summary>
Adversarial review: <acceptance criteria, regressions, activation paths, and proof coverage checked>
Judgment: PASS / FAIL / BLOCKED
```

If verification is partial, say what is not covered. If verification cannot run, report `BLOCKED` and name the missing condition.

## Native Capabilities Integrated

| Source Strength | DevFlow-Core Native Capability |
|---|---|
| Ponytail | Minimal Solution Ladder, platform-native checklist, root-cause fix check, overengineering review tags, cut intensity, debt markers, ledger command, and a repo-wide quality audit that always prints the full lean cut list with replacements and a grouped `Apply next` handoff. |
| Agent Skills | Skill anatomy, lifecycle commands, anti-rationalization tables, context/source discipline. |
| Superpowers | Brainstorm-to-spec-to-plan-to-build handoff, `devflow-spec`, date-prefixed specs under `docs/specs/`, delivery-unit tasks, `Source` tracing with command-level evidence, and verification-before-completion gate. |
| PUA-Driven Spec Engineering | Fast/Design/Recovery gating, project memory checks, skill activation evidence, Codex proof contract, and Method Lens routing. |
| PUA | `devflow-pua` pressure recovery, verifier role, multi-platform packaging, explicit command routing, and lightweight local flavor-method routing without full persona theater. |
| Harness-inspired context governance | A three-layer runtime contract: host adapters identify the route and provide their fallback, `devflow-core` loads shared routing methods, and the selected lifecycle owner loads only its local reference. |

Host entry files are startup interfaces, not copies of the full lifecycle. This keeps no-auto-load hosts executable while detailed method ownership and runtime context remain with the selected skill.

## Product Direction

The product and iteration PRD lives in [docs/PRD.md](docs/PRD.md). It defines the developer audience, architecture model, requirements, roadmap, release gates, and immediate backlog for making DevFlow-Core easier to adopt and iterate.

The PRD is a product artifact. Runtime method source still lives in `skills/*/references/*`.

Feature iteration ledgers live in [docs/features/](docs/features/). Start with [docs/features/devflow-core.md](docs/features/devflow-core.md) before changing existing DevFlow Core runtime behavior.

## Verify The Pack

Run the built-in zero-dependency validation:

```bash
npm run verify:all
```

Or run the individual checks:

```bash
npm test
npm run learn:verify
npm run scenario:coverage
npm run trigger:verify
npm run host:verify
npm run install:verify
npm run user:verify
npm run debt:verify
npm run review:verify
npm run spec:verify
npm run plan:verify
npm run index:verify
npm run docs:verify
npm run audit:verify
npm run doctor:verify
```

The scripts check required files, the PRD, skill frontmatter, output contracts, command entries, learning-card schema, Learning closure, learning-loop recall, Scenario Coverage Report, Skill Trigger Verification Report, Host Adapter Verification Report, Installer validation, path consistency, and required method terms.

`npm run docs:verify` runs `scripts/devflow-docs.js --self-test` and checks map initialization, unregistered-document detection, and dangling-path detection. Inside a target project, `node scripts/devflow-docs.js --check` is the gate and `--status` is a read-only inventory that prints the next command for each missing artifact.

`npm run verify:all` runs the full local matrix in sequence: package validation, learning-loop validation, scenario coverage, trigger verification, host adapter verification, installer safety verification, debt scanner verification, review gate verification, spec checker verification, plan-pack verification, audit scanner verification, docs map verification, and doctor self-test.

`npm run learn:verify` prints `Learning loop validation passed` when the repeated-correction scenario can route from `devflow-core` to `devflow-prove`, recall the matched `.copilot` card, and verify the next-time intercept.

`npm run scenario:coverage` runs `scripts/report-scenario-coverage.js` and reports which self-test scenarios cover Prompt Surface, Loop/Recovery, Harness/Validation, Context, Memory/Learning, Eval/Verifier, and Orchestration/Slices. It also prints Weak layers and Suggested next scenarios so maintainers know what to add next.
The self-tests include a target project install check scenario that exercises post-install `--check` proof.

`npm run trigger:verify` runs `scripts/validate-skill-triggers.js` and checks that common problem, requirement, bug, completion, and learning inputs can be traced to the intended DevFlow route and skill path. It also checks direct command trigger coverage for `/devflow-spec`, `/devflow-plan`, `/devflow-review`, `/devflow-debt`, and `/devflow-audit`.

`npm run host:verify` runs `scripts/validate-host-adapters.js` and checks that Codex/shared agents, Claude, Copilot, VS Code, CodeBuddy, plugin metadata, and Gemini metadata preserve the same DevFlow contract.

`npm run install:verify` runs `scripts/validate-installer.js` and checks dry-run, create, skip-existing, force-overwrite, manifest coverage, and installed runtime self-containment against temporary target projects. It prints `Installer validation passed` when those modes work.
It also checks `--check` mode for matching, missing, and changed target runtime files.

`npm run user:verify` runs `scripts/validate-user-installer.js` and checks user-level dry-run, create, check, skip-existing, force-overwrite, and scope boundaries. It prints `User installer validation passed` when the user installer contract works.

`npm run debt:verify` runs `scripts/devflow-debt.js --self-test` and checks marker discovery, ceiling detection, revisit trigger detection, and example-template filtering. It prints `DevFlow debt self-test passed` when the scanner contract works.

`npm run review:verify` runs `scripts/devflow-review.js --self-test` and checks required gate detection plus missing-gate reporting. It prints `DevFlow review self-test passed` when the scanner contract works.

`npm run spec:verify` runs `scripts/devflow-spec.js --self-test` and checks required section detection, vague spec blocking, and Spec landing guidance. It prints `DevFlow spec self-test passed` when the checker contract works.

`npm run plan:verify` runs `scripts/devflow-plan.js --self-test` and checks v2 and legacy plan headers, status values including `abandoned`, Chinese and English Change/Verify wording, categorized file operations with precise locations, legacy task types and code-task fields, proof-ready verification expectations, the `Documentation-only` exception, and plan landing guidance. It prints `DevFlow plan self-test passed` when the checker contract works. It does not score architecture or generate plans.

`npm run audit:verify` runs `scripts/devflow-audit.js --self-test` and checks reuse, stdlib, native, YAGNI, and delete candidate detection. It prints `DevFlow audit self-test passed` when the scanner contract works.

`node scripts/devflow-doctor.js` checks every existing user-level runtime home (`~/.dsh`, `~/.codex`, `~/.claude`, `~/.codebuddy`, `~/.workbuddy`, `~/.zcode`) for missing or changed DevFlow files by reusing `install-devflow-user.js --check`. `npm run doctor:verify` runs its `--self-test`, which proves both the clean and the missing detection states against a temp home and prints `DevFlow doctor self-test passed`.

## 审查怎么选（audit / adversarial / find-fault / cut）

先看对象，再看问题；一次只选一个 owner。`devflow-prove` 内置的 adversarial review 是完成门的一部分，不加载独立技能。

| 入口 | 对象 | 回答的问题 | 输出 | 门禁 |
|---|---|---|---|---|
| `devflow-prove` 内置 adversarial review | 本次改动 | 最可能错在哪？ | 完成块里的 `Adversarial review:` 一行 | 是；真缺口 → FAIL |
| `devflow-adversarial` | 当前结论 / 方案 / 改动 | 它还站得住吗？哪里会被打穿？ | 五角度覆盖 + 分级发现 + 证据 / 置信度 | 否 |
| `devflow-find-fault` | 当前需求 / 实现 / 材料 | 我漏了什么？哪里没确认？ | 三问 + unease check + 必要调整清单 | 否 |
| `devflow-audit` | 仓库 / 目录 / 文件集 | 哪里坏 / 哪里慢 / 哪里能删？ | 六维 finding + Lean 清单 | 否 |
| `/devflow-review`（cut） | 当前 diff / plan | 有没有过度设计 / scope drift？ | 8 标签删减行 | 否 |

一句话记忆：audit = 仓库体检；adversarial = 结论红队；find-fault = 需求找漏；prove 内置 = 完成门。

说不清对象和问题时，只问一个四选一：A 整仓质量 / B 当前结果是否站得住 / C 当前需求漏了什么 / D diff/plan 过度设计。用户明确说两个都要时，先 adversarial 再 find-fault，报告分开，不合并输出。

adversarial 和 find-fault 都按轮执行：每轮只完成一个审查单元并先汇报该轮结果与进度，再进入下一轮（对抗审查一个角度一轮；找茬一个问题或不安感检查一轮），全部轮次后输出完整报告。

拿到审查结论后怎么修：Critical 或 High 发现带回 DevFlow 主流程按正常修复链处理；Medium 级未确认业务决定先按输出里的确认问题问用户再改；每条 next step 是最小的人工动作；Context limitations 说明缺材料时先补齐材料再动手。

## Reference Map

Runtime reference material lives beside the skill that uses it:

- [skills/devflow-core/references/core-methods.md](skills/devflow-core/references/core-methods.md): shared method invariants, routing rules, and owner map
- [skills/devflow-core/SKILL.md](skills/devflow-core/SKILL.md): Core route table and selected-reference loading map
- [skills/devflow-cut/references/cut-methods.md](skills/devflow-cut/references/cut-methods.md): Cut-specific reuse, native, root-cause, and scope gates
- [skills/devflow-spec/references/spec-plan-methods.md](skills/devflow-spec/references/spec-plan-methods.md): Spec and Plan method details
- [skills/devflow-build/references/build-methods.md](skills/devflow-build/references/build-methods.md): Build minimal-change and slice discipline
- [skills/devflow-prove/references/proof-recovery-methods.md](skills/devflow-prove/references/proof-recovery-methods.md): Proof and recovery method details
- [skills/devflow-cut/references/native-capability-checklist.md](skills/devflow-cut/references/native-capability-checklist.md): platform/stdlib alternatives before new code
- [skills/devflow-prove/references/flow-self-test.md](skills/devflow-prove/references/flow-self-test.md): end-to-end scenario tests
- [skills/devflow-core/references/skill-guide.md](skills/devflow-core/references/skill-guide.md): how skills are structured

Product and generated project artifacts live under `docs/`, including [docs/PRD.md](docs/PRD.md). Runtime method source must stay in `skills/*/references/*`.

Source-package reference material such as `skills/devflow-core/references/reference-projects.md` is validated in this repository, but is not copied by `npm run install:target`.
