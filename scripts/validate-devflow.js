const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/** Protects the hybrid boundary: only deterministic A/B/C successes bypass Core. */
function assertHybridLifecycleContract(core) {
  for (const edge of [
    "Skip-Brainstorm Design-lite success: Cut -> Build -> Prove",
    "A direct success: Brainstorm -> Spec -> Cut -> Plan -> Build -> Prove",
    "B direct success: Brainstorm -> Cut -> Plan -> Build -> Prove",
    "C direct success: Brainstorm -> Cut -> Build -> Prove"
  ]) {
    assert(core.includes(edge), `Core flow map missing direct success edge: ${edge}`);
  }

  for (const exception of ["CUT_REDUCE", "CUT_REUSE", "CUT_BLOCKED", "scope drift", "BUILD_BLOCKED", "Proof FAIL or BLOCKED", "PUA recovery"]) {
    assert(core.includes(exception), `Core flow map missing exception return: ${exception}`);
  }
}

/** Runs a focused sibling verifier so package validation proves cross-file contracts. */
function runVerifier(rel, args = []) {
  const result = spawnSync(process.execPath, [path.join(root, rel), ...args], { cwd: root, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${[rel, ...args].join(" ")} failed:\n${result.stdout}\n${result.stderr}`);
}

/** Returns cards linked by the index; card bodies are checked only after index selection. */
function linkedCards(index) {
  return [...index.matchAll(/\]\((cards\/[^)]+\.md)\)/g)].map((match) => `.copilot/${match[1]}`);
}

const requiredFiles = [
  "AGENTS.md",
  "CLAUDE.md",
  "README.md",
  "docs/PRD.md",
  "package.json",
  "plugin.json",
  "gemini-extension.json",
  "skills/devflow-core/SKILL.md",
  "skills/devflow-core/references/core-methods.md",
  "skills/devflow-core/references/depth-ledger.md",
  "skills/devflow-core/references/dispatched-work.md",
  "skills/devflow-cut/references/cut-methods.md",
  "skills/devflow-audit/references/full-quality-audit.md",
  "skills/devflow-spec/references/spec-plan-methods.md",
  "skills/devflow-build/references/build-methods.md",
  "skills/devflow-prove/references/proof-recovery-methods.md",
  "scripts/validate-host-adapters.js",
  "scripts/validate-skill-triggers.js",
  "scripts/validate-learning-loop.js",
  "scripts/install-devflow.js",
  "scripts/install-devflow-user.js",
  "scripts/devflow-smallfix.js"
];

for (const rel of requiredFiles) assert(fs.existsSync(path.join(root, rel)), `missing required runtime file: ${rel}`);

const agents = read("AGENTS.md");
assert(Buffer.byteLength(agents, "utf8") <= 8 * 1024, `AGENTS.md must be 8 KiB or smaller, found ${Buffer.byteLength(agents, "utf8")} bytes`);
assert(agents.toLowerCase().includes("harness contract"), "AGENTS.md must identify its startup-only harness boundary");
assert(agents.includes("When skills are unavailable"), "AGENTS.md must retain portable fallback");
assert(!agents.includes("Method 0 (Architect Mindset) through Method 15"), "AGENTS.md must not require every lifecycle method");

/** Guards the process kernel: AGENTS.md must stay an ordered procedure, not drift back into a signal table. */
const processStages = ["**Sense**", "**Route**", "**Gate**", "**Contract**", "**Change**", "**Prove**", "**Record**"];
const stagePositions = processStages.map((stage) => agents.indexOf(stage));
assert(stagePositions.every((position) => position >= 0), `AGENTS.md must keep every process stage: ${processStages.join(", ")}`);
assert(
  stagePositions.every((position, index) => index === 0 || position > stagePositions[index - 1]),
  "AGENTS.md process stages must stay in lifecycle order"
);

/** Guards the knowledge-pack loop: a missing pack is created, structure refreshes automatically, semantics stay gated. */
assert(
  fs.existsSync(path.join(root, "skills/devflow-project-knowledge/references/auto-loop.md")),
  "project-knowledge auto loop reference is missing"
);
assert(
  read("skills/devflow-project-knowledge/SKILL.md").includes("references/auto-loop.md"),
  "project-knowledge must point at the auto loop reference"
);
assert(agents.includes("Keep the knowledge pack current"), "AGENTS.md must require keeping the knowledge pack current");
assert(agents.includes("docs/INDEX.md"), "AGENTS.md must route Sense to the docs map");
// 闭环可执行性：AGENTS.md 是唯一的无 skill 回退程序，回看踩坑与写 hotfix 行必须在这里也成立。
assert(agents.includes("Recall learning cards"), "AGENTS.md must make pitfall recall a Prove duty");
assert(agents.includes("Append one `docs/hotfix-log.md` row per landed defect fix"), "AGENTS.md must route landed defect fixes to the hotfix log");
assert(agents.includes("create a missing ledger from its header, never skip"), "AGENTS.md must create a missing ledger instead of skipping the record");
assert(
  read("skills/devflow-learn/SKILL.md").includes("refresh code-evidenced structure"),
  "devflow-learn must hand structural facts to the knowledge pack"
);

/** Guards progressive disclosure: the map routes, the derived spec index owns leaf specs, and the map stays a router. */
const docsMap = read("docs/INDEX.md");
const docsMapLines = docsMap.split(/\r?\n/).length;
assert(docsMapLines <= 90, `docs/INDEX.md must stay at or below 90 lines, found ${docsMapLines}`);
for (const entry of fs.readdirSync(path.join(root, "docs"), { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".md") || entry.name === "INDEX.md") continue;
  assert(docsMap.includes(entry.name), `docs/INDEX.md must register docs/${entry.name}`);
}
const specIndexRel = "docs/specs/INDEX.md";
const specIndex = fs.existsSync(path.join(root, specIndexRel)) ? read(specIndexRel) : null;
for (const name of fs.readdirSync(path.join(root, "docs/specs"))) {
  if (!name.endsWith(".md") || name === "INDEX.md") continue;
  const registered = specIndex ? specIndex.includes(`docs/specs/${name}`) : docsMap.includes(name);
  assert(registered, `spec ${name} must be registered in ${specIndex ? specIndexRel : "docs/INDEX.md"}`);
}
for (const rel of ["docs/specs/INDEX.md", "docs/plans/INDEX.md", "docs/features/INDEX.md"]) {
  if (!fs.existsSync(path.join(root, rel))) continue;
  assert(docsMap.includes(rel), `docs/INDEX.md must route to ${rel}`);
}
for (const match of docsMap.matchAll(/`([^`]+\.md)`/g)) {
  const rel = match[1].replace(/^\.\.\//, "");
  if (rel.includes("*")) continue;
  const candidates = [
    path.join(root, rel),
    path.join(root, "docs", rel),
    path.join(root, "docs", "specs", rel),
    path.join(root, "docs", "project-knowledge", rel)
  ];
  assert(candidates.some((file) => fs.existsSync(file)), `docs/INDEX.md references a missing file: ${match[1]}`);
}

const core = read("skills/devflow-core/SKILL.md");
for (const reference of [
  "cut-methods.md",
  "spec-plan-methods.md",
  "build-methods.md",
  "proof-recovery-methods.md"
]) {
  assert(core.includes(reference), `Core loading map missing ${reference}`);
}
assert(!core.includes("Method 0-15 + Capability Matrix"), "Core must not require full lifecycle methods at route start");
assertHybridLifecycleContract(core);
for (const evidence of [
  "explicit independent review -> investigation or pure inquiry -> approved scope -> risk gate",
  "clear goal, existing local behavior, one plausible path, local impact, reversible change",
  "no security/data-loss/permission/contract risk, and quick proof",
  "Skipping Brainstorm compresses analysis only; it never skips Cut or Prove",
  "Unapproved edits never use Fast",
  "Brainstorm required:",
  "Depth hint:",
  "Design-lite contract and Depth C"
]) {
  assert(core.includes(evidence), `Core risk-adaptive contract missing: ${evidence}`);
}
assert(!read("commands/devflow.toml").includes("Use Design-lite only after Brainstorm"), "Design-lite must not wait for Brainstorm after a risk-gate skip");
assert(read("skills/devflow-cut/SKILL.md").includes("Design-lite contract"), "Cut must accept a Core-selected Design-lite skip contract");
assert(read("commands/devflow.toml").includes("Unapproved edits are not Fast"), "Generic /devflow must keep unapproved edits out of Fast");

/** Guards the meta-skill capability contract: specialist roles stay bounded and result-bearing, never guidance-only. */
function assertCapabilityContract(coreMethods, handoffSurfaces) {
  assert(coreMethods.includes("Owner: current DevFlow node"), "core-methods.md must own the capability-call record");
  assert(coreMethods.includes("Role: bounded specialist work"), "core-methods.md must define the bounded specialist role");
  assert(coreMethods.includes("Return: result / not-applicable / failure facts"), "core-methods.md must define specialist return facts");
  for (const [rel, body] of handoffSurfaces) {
    assert(!body.includes("(role: guides execution)"), `${rel} must not fix External Skills to guidance-only`);
  }
  for (const [rel, evidence] of [
    ["AGENTS.md", "Load only the selected DevFlow lifecycle reference. Load matching external skills"],
    ["skills/devflow-core/SKILL.md", "applies only to DevFlow lifecycle references"],
    ["skills/devflow-core/references/core-methods.md", "matching external skill content is outside the project-file read budget"],
    ["skills/devflow-brainstorm/SKILL.md", "load matching external skills"],
    ["skills/devflow-spec/SKILL.md", "Before comparing approaches, load matching external skills"],
    ["skills/devflow-plan/SKILL.md", "before settling technical choices"],
    ["skills/devflow-build/SKILL.md", "Match the task even if the header is absent or `none`"],
    ["skills/devflow-build/references/build-methods.md", "Send recommendations outside the approved scope to Core as scope-drift facts"],
    ["CLAUDE.md", "load matching external skills through the host"],
    [".github/copilot-instructions.md", "load matching external skills through the host"],
    [".codebuddy/rules/devflow-core/RULE.mdc", "loads matching external skills through the host"],
    ["plugins/devflow/README.md", "load matching external skills through the host"]
  ]) {
    assert(read(rel).includes(evidence), `External skill loading: ${rel} missing ${evidence}`);
  }

  // Shared execution receipt: one definition in core-methods.md; owners cite it instead of redefining a form.
  assert(coreMethods.includes("Execution receipt (执行回执)"), "core-methods.md must define the shared execution receipt");
  assert(coreMethods.includes("已加载/已执行/不适用/受阻/未执行"), "core-methods.md must define the receipt states");
  assert(coreMethods.includes("never relabel it 不适用"), "core-methods.md must forbid relabeling a missed run as not-applicable");
  for (const [rel, evidence] of [
    ["AGENTS.md", "执行回执"],
    ["skills/devflow-core/SKILL.md", "execution receipt"],
    ["skills/devflow-cut/SKILL.md", "execution receipt"],
    ["skills/devflow-build/references/build-methods.md", "execution receipt"],
    ["skills/devflow-plan/references/plan-methods.md", "returned facts"],
    ["skills/devflow-prove/SKILL.md", "cite their receipts"],
    ["skills/devflow-prove/references/proof-recovery-methods.md", "execution receipt"],
    ["skills/devflow-learn/SKILL.md", "closure receipt"],
    ["skills/devflow-docs-followup/SKILL.md", "execution receipt"],
    ["skills/devflow-project-knowledge/SKILL.md", "执行回执"]
  ]) {
    assert(read(rel).includes(evidence), `${rel} must reference the shared execution receipt: ${evidence}`);
  }
}

/** Keeps scanning bounded by the current question rather than by an approval at a file count. */
function assertReadBudgetContract(coreMethods, coreSkill) {
  assert(coreMethods.includes("without asking permission to read more"), "Sense must follow relevant evidence without a user gate");
  assert(coreMethods.includes("Stop exploring when the decision is supported"), "Sense must stop exploratory reads once the decision is supported");
  assert(coreSkill.includes("Use Method 1 to guide discovery"), "Core must route discovery to the shared read guidance");
  assert(!coreMethods.includes("When the budget is exhausted, stop"), "Sense must not stop because of file count");
}

const coreMethods = read("skills/devflow-core/references/core-methods.md");
assertCapabilityContract(coreMethods, [
  ["skills/devflow-cut/SKILL.md", read("skills/devflow-cut/SKILL.md")],
  ["skills/devflow-plan/SKILL.md", read("skills/devflow-plan/SKILL.md")],
  ["commands/devflow-plan.toml", read("commands/devflow-plan.toml")],
  ["skills/devflow-build/SKILL.md", read("skills/devflow-build/SKILL.md")]
]);

assertReadBudgetContract(coreMethods, read("skills/devflow-core/SKILL.md"));

/** Protects Brainstorm from regressing to either premature completion or category-by-category interrogation. */
function assertBrainstormFollowUpContract(skill, discipline) {
  for (const body of [skill, discipline]) {
    for (const evidence of [
      "decision-impact gap",
      "could change scope, a constraint, acceptance, or a subsequent problem-space decision",
      "introduces a load-bearing assumption, exposes a contradiction",
      "no decision-impact gap remains"
    ]) {
      assert(body.includes(evidence), `Brainstorm follow-up contract missing: ${evidence}`);
    }
  }

  assert(skill.includes("If exploration exposes a new decision-impact gap, ask before proceeding"), "Brainstorm must resolve material gaps before approval");
  assert(discipline.includes("If an angle exposes a new decision-impact gap, return to One-Question Discipline"), "Interview discipline must return multi-angle gaps to one-question clarification");
}

/** Protects the visible-reasoning duty: conclusions carry their source, their inference label, and the user's fill-in. */
function assertBrainstormReasoningContract(skill, discipline) {
  for (const body of [skill, discipline]) {
    for (const evidence of ["What I read", "Where your terms or facts seem off", "What I infer", "What I do not know"]) {
      assert(body.includes(evidence), `Brainstorm visible-reasoning field missing: ${evidence}`);
    }
  }

  assert(skill.includes("visible working evidence"), "Brainstorm must own visible working evidence");
  assert(discipline.includes("## Visible Reasoning"), "Interview discipline must define the visible reasoning contract");
  assert(discipline.includes("Never silently adopt a wrong premise"), "Discipline must forbid silently adopting a wrong premise");
}

/** Ensures Brainstorm never chooses depth but can follow its predefined success edge after explicit selection. */
function assertBrainstormSelectionContract(skill) {
  const frontmatter = skill.slice(0, skill.indexOf("---", 3) + 3);
  assert(frontmatter.includes("explicit A/B/C depth gate"), "Brainstorm frontmatter must expose the A/B/C gate");
  assert(frontmatter.includes("user-selected predefined direct branch"), "Brainstorm frontmatter must preserve user-selected direct branching");
  assert(skill.includes("Recommend one depth and explain why"), "Brainstorm must make a reasoned recommendation");
  assert(skill.includes("combine the echo-back, findings, and A/B/C gate"), "Brainstorm must allow one confirmation for a clear request");
  assert(skill.includes("wait for one explicit user selection"), "Brainstorm must not select depth for the user");
  assert(skill.indexOf("## A/B/C Gate") > skill.indexOf("## Fixed Output Contract"), "Brainstorm must present A/B/C after the fixed summary");
}

/** Guards the explicit grill entry: the direct request must keep every clarification gate. */
function assertGrillEntryContract() {
  for (const [rel, evidence] of [
    ["AGENTS.md", "explicit grill/stress-test request"],
    ["skills/devflow-core/SKILL.md", "Explicit grill/stress-test request"],
    ["skills/devflow-core/references/core-methods.md", "counts as user-selected Brainstorm clarification"],
    ["skills/devflow-brainstorm/SKILL.md", "or when the user explicitly asks to stress-test"],
    ["skills/devflow-brainstorm/SKILL.md", "structured question tool"],
    ["skills/devflow-brainstorm/SKILL.md", "For an explicit grill or stress-test, keep the separate echo-back confirmation"],
    ["commands/devflow-grill.toml", "Run DevFlow Grill"],
    ["commands/devflow.toml", "拷问我"]
  ]) {
    assert(read(rel).includes(evidence), `Grill entry contract missing: ${rel} must include ${evidence}`);
  }
  assert(read("skills/devflow-brainstorm/SKILL.md").includes("## A/B/C Gate"), "Grill entry must keep the A/B/C gate");
}

const brainstorm = read("skills/devflow-brainstorm/SKILL.md");
const interviewDiscipline = read("skills/devflow-brainstorm/references/interview-discipline.md");
assert(brainstorm.includes("Core supplies a depth hint"), "Brainstorm must consume Core-selected depth");
assert(brainstorm.includes("`compact`"), "Brainstorm must define compact clarification");
assert(brainstorm.includes("ask no clarification question"), "Brainstorm must avoid questions when no decision-impact gap remains");
assert(!brainstorm.includes("There is no fast lane"), "Brainstorm must not prohibit adaptive clarification");
assertBrainstormFollowUpContract(brainstorm, interviewDiscipline);
assertBrainstormReasoningContract(brainstorm, interviewDiscipline);
assertBrainstormSelectionContract(brainstorm);
assertGrillEntryContract();

const prove = read("skills/devflow-prove/SKILL.md");
const proofMethods = read("skills/devflow-prove/references/proof-recovery-methods.md");
assert(prove.includes("Context loading is conditional"), "Prove must define conditional context loading");
assert(agents.includes("Fast Small-fix"), "AGENTS.md must publish the Fast Small-fix lane");
assert(core.includes("Fast Small-fix"), "devflow-core must publish the Fast Small-fix lane");
assert(prove.includes("Proof Tiers"), "devflow-prove must publish proof tiers");
assert(prove.includes("No matching evidence, no completion"), "devflow-prove must replace absolute proof with matching evidence");
assert(prove.includes("`narrow`") && prove.includes("`standard`") && prove.includes("`full`"), "devflow-prove must expose all three proof tiers");
assert(agents.includes("NARROW_OK"), "AGENTS.md must require the mechanical Small-fix checker");
assert(core.includes("NARROW_OK"), "devflow-core must require the mechanical Small-fix checker");
assert(prove.includes("NARROW_OK"), "devflow-prove must require the mechanical Small-fix checker");
assert(prove.includes("devflow-smallfix.js"), "devflow-prove must name the Small-fix checker");
assert(core.includes("Depth Ledger"), "devflow-core must publish the Depth Ledger");
assert(core.includes("depth-ledger.md"), "devflow-core must point at the shared Depth Ledger");
assert(read("skills/devflow-brainstorm/references/interview-discipline.md").includes("## Depth Ledger"), "Brainstorm must consume the Depth Ledger");
assert(read("skills/devflow-plan/references/plan-methods.md").includes("## Depth Ledger"), "Plan must consume the Depth Ledger");
assert(read("skills/devflow-cut/references/cut-methods.md").includes("## Depth Ledger"), "Cut must consume the Depth Ledger");
assert(read("skills/devflow-build/references/build-methods.md").includes("## Depth Ledger"), "Build must consume the Depth Ledger");
assert(prove.includes("Depth Ledger"), "devflow-prove must publish the Depth Ledger");
assert(read("skills/devflow-core/references/depth-ledger.md").includes("Risk debt"), "the shared Depth Ledger must publish risk debt");
assert(prove.includes("risk_debt"), "devflow-prove must carry risk debt in the completion output");
assert(prove.includes("do not maximize a score"), "devflow-prove must forbid score maximization");
assert(prove.includes("only when the change touches DevFlow runtime rules"), "Prove must limit framework self-test loading");
assert(proofMethods.includes("## Proof Context Selection"), "Proof methods must define context selection");
assert(proofMethods.includes("Narrow context does not weaken diff review"), "Proof methods must retain proof safeguards");

/**
 * Guards the dispatched entry: a coordinator ticket is the contract, its missing authorization is
 * returned instead of guessed, and every owner still runs Cut, Prove, and Record. A read-only
 * ticket must stay evidence-only, and the open/stale push assertions above must not weaken.
 */
const dispatchedRef = read("skills/devflow-core/references/dispatched-work.md");
for (const field of ["Task nature", "Granted scope", "Acceptance and evidence", "Decided and open facts", "Return path"]) {
  assert(dispatchedRef.includes(field), `dispatched-work.md must require the ticket field ${field}`);
}
for (const marker of ["Return To The Dispatcher", "read-only", "CUT_REDUCE", "`BUILD_BLOCKED`", "Proof FAIL or BLOCKED", "Delivery Format"]) {
  assert(dispatchedRef.includes(marker), `dispatched-work.md must publish the dispatcher contract marker ${marker}`);
}
assert(dispatchedRef.includes("Cut, Prove, and Record are never skipped"), "dispatched-work.md must keep Cut, Prove, and Record");
assert(dispatchedRef.includes("Proof tier is unchanged"), "dispatched-work.md must not lower proof tiers");
for (const [rel, evidence] of [
  ["AGENTS.md", "`Dispatched` is a coordinator ticket"],
  ["AGENTS.md", "returns facts and options to the dispatcher, not to the owner"],
  ["AGENTS.md", "skills/devflow-core/references/dispatched-work.md"],
  ["skills/devflow-core/SKILL.md", "### Dispatched Entry"],
  ["skills/devflow-core/SKILL.md", "never the owner"],
  ["skills/devflow-core/SKILL.md", "references/dispatched-work.md"],
  ["skills/devflow-core/references/core-methods.md", "## Method 2B: Dispatched Entry"],
  ["skills/devflow-core/references/core-methods.md", "never to the owner"],
  ["skills/devflow-core/references/depth-ledger.md", "returns to the dispatcher"],
  ["skills/devflow-core/references/depth-ledger.md", "enters Cut/Build directly"],
  ["skills/devflow-cut/SKILL.md", "confirm with the dispatcher"],
  ["skills/skill-call-diagram.md", "Dispatched ticket"],
  ["commands/devflow.toml", "dispatched coordinator ticket"],
  ["CLAUDE.md", "`Dispatched`"],
  [".claude/commands/devflow-core.md", "`Dispatched`"],
  [".github/copilot-instructions.md", "`Dispatched`"],
  [".github/instructions/devflow.instructions.md", "`Dispatched`"],
  [".github/prompts/devflow.prompt.md", "`Dispatched`"],
  [".codebuddy/rules/devflow-core/RULE.mdc", "`Dispatched`"],
  ["hooks/devflow-session-start.js", "dispatched coordinator ticket"],
  ["dsh/agent-presets/devflow-2/agent.cordis.yml", "dispatched coordinator ticket"]
]) {
  assert(read(rel).includes(evidence), `Dispatched entry contract missing: ${rel} must include ${evidence}`);
}
assert(
  read("AGENTS.md").includes("a passing Small-fix has no STOP"),
  "AGENTS.md must keep the Small-fix no-STOP rule next to the dispatcher STOP routing"
);

const planSkill = read("skills/devflow-plan/SKILL.md");
const planMethods = read("skills/devflow-plan/references/plan-methods.md");
const buildSkill = read("skills/devflow-build/SKILL.md");
for (const [rel, body] of [
  ["skills/devflow-plan/SKILL.md", planSkill],
  ["skills/devflow-plan/references/plan-methods.md", planMethods],
  ["skills/devflow-build/SKILL.md", buildSkill]
]) {
  assert(body.includes("local plan adjustment"), `${rel} must carry the same bounded adjustment rule`);
  assert(body.includes("broad"), `${rel} must prohibit broad rediscovery`);
}
const buildMethods = read("skills/devflow-build/references/build-methods.md");
assert(buildMethods.includes("approved touch set"), "Build adjustments must preserve the approved touch set");
assert(buildMethods.includes("rerun the relevant verification"), "Build must verify its adjustment");
assert(buildMethods.includes("Ruling:"), "Build must record its evidence-backed adjustment");

for (const [rel, evidence] of [
  ["skills/devflow-brainstorm/SKILL.md", "only by the user-selected direct branch"],
  ["skills/devflow-spec/SKILL.md", "approved A-branch Spec directly enters `devflow-cut`"],
  ["skills/devflow-cut/SKILL.md", "A/B directly enter `devflow-plan`; C directly enters `devflow-build`"],
  ["skills/devflow-plan/SKILL.md", "approved A/B Plan directly enters `devflow-build`"],
  ["skills/devflow-build/SKILL.md", "completed Build directly enters `devflow-prove`"],
  ["skills/devflow-prove/SKILL.md", "Exception Return Boundary"]
]) {
  assert(read(rel).includes(evidence), `${rel} missing hybrid lifecycle evidence: ${evidence}`);
}

/** Guards the single-source ladder: SKILL.md owns the rungs and the Ponytail term; cut-methods.md points at it. */
const cutSkill = read("skills/devflow-cut/SKILL.md");
const cutMethods = read("skills/devflow-cut/references/cut-methods.md");
assert(cutSkill.includes("canonical ladder"), "cut SKILL.md must own the canonical Minimal Solution Ladder");
assert(cutSkill.includes("Ponytail"), "cut SKILL.md must define the Ponytail term used by the Required Gates");
assert(cutMethods.includes("canonical Minimal Solution Ladder lives in `skills/devflow-cut/SKILL.md`"), "cut-methods.md must point at the canonical ladder");
assert(!cutMethods.includes("1. No change."), "cut-methods.md must not define a second ladder");

/** Guards the lifecycle receipt/status rule on both always-visible surfaces. */
assert(agents.includes("one fenced receipt"), "AGENTS.md must require the single fenced receipt");
assert(core.includes("merge it into the same fenced receipt block"), "devflow-core must require merging the status into the fenced receipt");
assert(agents.includes("changes no action does not appear"), "AGENTS.md must forbid a status line that changes no action");
assert(agents.includes("maintain a `todo_write` list with one item per active work unit"), "AGENTS.md must require todo/goal status visibility");
assert(core.includes("maintain a `todo_write` list with one item per active work unit"), "devflow-core must require todo/goal status visibility");

/** Guards delivery-surface hygiene: the accepted-final-state rule must stay wired into all six carrying surfaces or the rule silently drifts away. */
assert(read("AGENTS.md").includes("accepted final state"), "AGENTS.md must publish the accepted-final-state delivery rule");
assert(read("skills/devflow-core/SKILL.md").includes("accepted final state"), "devflow-core must publish the accepted-final-state delivery rule");
assert(read("skills/devflow-build/references/build-methods.md").includes("accepted final state"), "build-methods must publish the accepted-final-state delivery rule");
assert(read("skills/devflow-prove/references/proof-recovery-methods.md").includes("accepted final state"), "proof-recovery-methods must publish the accepted-final-state delivery rule");
assert(read("skills/devflow-spec/references/spec-plan-methods.md").includes("accepted final state"), "spec-plan-methods must publish the accepted-final-state delivery rule");
assert(read("skills/devflow-docs-followup/SKILL.md").includes("accepted final state"), "devflow-docs-followup must publish the accepted-final-state delivery rule");

/** Collects repo-relative file paths under a repo-relative directory, so a copy gate compares whole trees instead of the one file a change touched. */
function filesUnder(rel) {
  return fs.readdirSync(path.join(root, rel), { withFileTypes: true }).flatMap((entry) => {
    const child = `${rel}/${entry.name}`;
    return entry.isDirectory() ? filesUnder(child) : [child];
  });
}

/**
 * Guards the v2 plan contract against drift. A removed plan field must not reappear on a live surface, because the
 * plan-authoring path reads those surfaces and two contracts in one path is how the 2026-09-16 drift happened.
 * A line may still name one while it explains the legacy split — that mention is the rule, not a leak.
 */
const removedPlanFields = [
  "Prewalk",
  "Current behavior",
  "Target behavior",
  "Change mechanics",
  "Call impact",
  "Task type",
  "File Structure",
  "Spec coverage"
];
const legacyFieldContext = /legacy|v1|no longer|not part of/i;
const liveContractSurfaces = [
  ...filesUnder("skills").filter((file) => file.endsWith(".md")),
  ...fs
    .readdirSync(path.join(root, "commands"))
    .filter((name) => name.endsWith(".toml"))
    .map((name) => `commands/${name}`),
  "AGENTS.md",
  "README.md"
];
for (const surface of liveContractSurfaces) {
  read(surface)
    .split(/\r?\n/)
    .forEach((line, lineIndex) => {
      for (const field of removedPlanFields) {
        if (!line.includes(field)) continue;
        assert(
          legacyFieldContext.test(line),
          `${surface}:${lineIndex + 1} still references the removed plan field "${field}" without a legacy explanation — fix the surface or state the legacy split`
        );
      }
    });
}

/** Fails on a missing, stale, or orphaned mirror, so a distribution copy cannot silently diverge from its repo-root source. */
function assertMirrorTree(sourceRoot, copyRoot, hint) {
  const sources = filesUnder(sourceRoot);
  const copies = filesUnder(copyRoot);
  for (const source of sources) {
    const copy = `${copyRoot}/${source.slice(sourceRoot.length + 1)}`;
    assert(copies.includes(copy) && read(copy) === read(source), `${copyRoot} drifted from ${sourceRoot}: ${copy} — ${hint}`);
  }
  for (const orphan of copies.filter((copy) => !sources.includes(`${sourceRoot}/${copy.slice(copyRoot.length + 1)}`))) {
    assert(false, `${copyRoot} has no source in ${sourceRoot}: ${orphan} — ${hint}`);
  }
}

/** Guards the Codex plugin copy: neither npm test nor verify-plugin.js compares plugins/devflow/skills bytes with the repo-root skills tree. */
for (const directory of fs.readdirSync(path.join(root, "skills"), { withFileTypes: true })) {
  if (!directory.isDirectory() || !directory.name.startsWith("devflow-")) continue;
  assertMirrorTree(
    `skills/${directory.name}`,
    `plugins/devflow/skills/${directory.name}`,
    "refresh the Codex plugin copy and re-run plugins/devflow/scripts/verify-plugin.js"
  );
}

/** Guards the dsh preset copy: assertPackagedAssetParity covers skills and commands only, so a promoted preset can drift unnoticed. */
assertMirrorTree(
  "dsh/agent-presets/devflow-2",
  "dsh/plugins/dsh-devflow/assets/presets/devflow-2",
  "re-run node dsh/plugins/dsh-devflow/scripts/sync-assets.js"
);

/** Guards the promoted persona: instructionHint replaces the workspace AGENTS.md digest, so both preset copies must restate these AGENTS.md-owned clauses. */
for (const [label, agentsClause, personaClause] of [
  ["Independent Judgment false-premise check", "check for false premises, logical leaps, and material missing information", "check for false premises, logical leaps, and material missing information"],
  ["Independent Judgment evidence and alternatives", "state the evidence, risks, and plausible alternative explanations", "state the evidence, risks, and plausible alternative explanations"],
  ["Independent Judgment evidence boundary", "state the evidence boundary when verification is unavailable", "state the evidence boundary when verification is unavailable"],
  ["Independent Judgment overlooked variables", "overlooked variables, costs, constraints, and likely biases", "overlooked variables, costs, constraints, and likely biases"],
  ["Fallback design output contract", "Smallest useful plan", "Goal / Smallest useful plan / Not doing / Impact / Verification"],
  ["Fallback completion output contract", "Adversarial review", "Command / Result / Adversarial review / Judgment"]
]) {
  assert(agents.includes(agentsClause), `AGENTS.md must keep the ${label} clause: ${agentsClause}`);
  for (const rel of ["dsh/agent-presets/devflow-2/agent.cordis.yml", "dsh/plugins/dsh-devflow/assets/presets/devflow-2/agent.cordis.yml"]) {
    assert(read(rel).includes(personaClause), `${rel} must restate the AGENTS.md ${label} clause: ${personaClause}`);
  }
}

/**
 * Guards the senior-engineer persona family: four host formats plus the read-only subagent must restate the
 * authority order, while the Design/Completion contract stays AGENTS.md-owned. The 2026-10-26 dedup was verified
 * with a hand-picked grep, so .opencode and .codex kept their copies until this assertion existed.
 */
const personaFiles = [
  ".github/agents/senior-engineer.agent.md",
  ".opencode/agents/senior-engineer.md",
  ".opencode/agents/senior-engineer-investigate.md",
  ".codebuddy/agents/senior-engineer.md",
  ".codex/agents/senior-engineer.toml"
];
for (const rel of personaFiles) {
  const body = read(rel);
  assert(body.includes("不新增流程、不重写生命周期"), `${rel} must restate the DevFlow Core authority order`);
  assert(body.includes("Output Contracts"), `${rel} must point at the AGENTS.md Output Contracts instead of restating them`);
  for (const marker of ["Goal / Smallest useful plan", "Command / Result / Adversarial review"]) {
    assert(
      !body.includes(marker),
      `${rel} copies the output contract (${marker}); keep it single-sourced in AGENTS.md Output Contracts`
    );
  }
  // Notes addressed to the file's maintainer get recited as answers; keep them in HTML comments or the ledger.
  const spoken = body.replace(/<!--[\s\S]*?-->/g, "");
  for (const note of ["以上是取舍倾向", "不复制该契约", "改那份，别改这份", "归 DevFlow Core 所有"]) {
    assert(!spoken.includes(note), `${rel} states a maintenance note (${note}) that will be recited as an answer`);
  }
}

/**
 * The persona loads on every turn next to AGENTS.md's 8 KiB-capped contract, so it carries its own ceiling and growth
 * has to displace something. Host copies compare byte for byte after the legitimate deltas are stripped: a handful of
 * anchor phrases let .opencode and .codebuddy drift through the rest of the body for a whole release.
 */
const canonicalPersona = read(".github/agents/senior-engineer.agent.md");
assert(
  Buffer.byteLength(canonicalPersona, "utf8") <= 15 * 1024,
  `senior-engineer.agent.md must stay within 15 KiB, found ${Buffer.byteLength(canonicalPersona, "utf8")} bytes`
);
const personaBody = (rel) =>
  read(rel)
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/## 作为 CodeBuddy 子代理的额外约定[\s\S]*$/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
for (const rel of [".opencode/agents/senior-engineer.md", ".codebuddy/agents/senior-engineer.md"]) {
  assert(
    personaBody(rel) === personaBody(".github/agents/senior-engineer.agent.md"),
    `${rel} body drifted from the canonical persona; re-sync it instead of editing the copy`
  );
}
// The CodeBuddy rule file restates the standards without being a persona copy, so it is not body-compared; it must
// still point at the canonical contract, and no restatement may quietly re-add a rule the persona family ruled out.
const personaRule = ".codebuddy/rules/senior-engineer/RULE.mdc";
assert(read(personaRule).includes(".github/agents/senior-engineer.agent.md"), `${personaRule} must point at the canonical persona`);
for (const rel of [...personaFiles, personaRule]) {
  for (const ruledOut of ["至少 3 个可证伪假设", "没有这张图不动手", "先产出模块边界"]) {
    assert(!read(rel).includes(ruledOut), `${rel} re-adds a ruled-out rule (${ruledOut})`);
  }
}
// The subagent reads the canonical capability contract instead of forking a fifth copy of it, and stays read-only.
const investigateAgent = read(".opencode/agents/senior-engineer-investigate.md");
assert(
  investigateAgent.includes(".github/agents/senior-engineer.agent.md"),
  "senior-engineer-investigate must read the canonical capability contract rather than copy it"
);
assert(investigateAgent.includes("edit: deny"), "senior-engineer-investigate must stay read-only (edit: deny)");
assert(investigateAgent.includes("mode: subagent"), "senior-engineer-investigate must stay dispatchable (mode: subagent)");

for (const directory of fs.readdirSync(path.join(root, "skills"), { withFileTypes: true })) {
  if (!directory.isDirectory() || !directory.name.startsWith("devflow-")) continue;
  const rel = `skills/${directory.name}/SKILL.md`;
  const body = read(rel);
  assert(body.startsWith("---"), `${rel} missing frontmatter`);
  assert(body.includes("description:"), `${rel} missing trigger description`);
  assert(body.includes("Verification"), `${rel} missing verification boundary`);
}

const packageJson = JSON.parse(read("package.json"));
for (const script of ["test", "smallfix:verify", "learn:verify", "trigger:verify", "host:verify", "install:verify", "user:verify", "verify:all"]) {
  assert(packageJson.scripts?.[script], `package.json missing ${script} script`);
}

const plugin = JSON.parse(read("plugin.json"));
for (const entry of Object.values(plugin.entrypoints || {})) {
  assert(fs.existsSync(path.join(root, entry)), `plugin entrypoint missing: ${entry}`);
}

for (const installer of ["scripts/install-devflow.js", "scripts/install-devflow-user.js"]) {
  const body = read(installer);
  for (const reference of [
    "skills/devflow-cut/references/cut-methods.md",
    "skills/devflow-core/references/dispatched-work.md",
    "skills/devflow-audit/references/full-quality-audit.md",
    "skills/devflow-spec/references/spec-plan-methods.md",
    "skills/devflow-build/references/build-methods.md",
    "skills/devflow-prove/references/proof-recovery-methods.md",
    "skills/devflow-plan/references/plan-methods.md",
    "skills/devflow-prove/references/code-review-checklist.md",
    "skills/devflow-prove/references/prose-quality-checklist.md",
    "skills/devflow-prove/references/ui-slop-checklist.md"
  ]) {
    assert(body.includes(reference), `${installer} must install ${reference}`);
  }
}

const index = read(".copilot/LEARNING_INDEX.md");
const cards = linkedCards(index);
assert(cards.length > 0, "learning index must link at least one card");
for (const card of cards) {
  const body = read(card);
  for (const field of ["- Trigger:", "- Lesson:", "- Rejected:", "- Next action:", "- Scope:", "- Related:", "- Evidence:", "- Evidence Level:", "- Invalidation:"]) {
    assert(body.includes(field), `${card} missing learning-card field ${field}`);
  }
}

runVerifier("scripts/validate-host-adapters.js");
runVerifier("scripts/validate-skill-triggers.js");
runVerifier("scripts/devflow-budget.js");
runVerifier("scripts/validate-route-consistency.js");
// The new devflow: marker is gated only inside the two preset trees: a global scan still reports two pre-existing
// no-ceiling markers (dsh/plugins/*/scripts/sync-assets.js:10) that are outside this checker's write scope.
runVerifier("scripts/devflow-debt.js", ["dsh/agent-presets/devflow-2"]);
runVerifier("scripts/devflow-debt.js", ["dsh/plugins/dsh-devflow/assets/presets/devflow-2"]);

// v2 计划契约与双索引：契约文本、机检入口与索引文件必须同时存在，否则规则会与实现漂移。
const usabilityPlanSkill = read("skills/devflow-plan/SKILL.md");
for (const marker of ["## Progress", "Rejected", "Six fields per task", "Landed:", "one delivery unit", "one observable result", "fresh reviewer's gate", "cannot be inferred from the task's named anchors", "## Baseline", "## Coverage"]) {
  assert(usabilityPlanSkill.includes(marker), `devflow-plan must publish the v2 contract marker ${marker}`);
}
const usabilityPlanChecker = read("scripts/devflow-plan.js");
for (const marker of ["v2TaskFields", "detectV2", "checkIndexes", "--index", "multiResult", "baselineRowPattern", "coverageRowPattern"]) {
  assert(usabilityPlanChecker.includes(marker), `devflow-plan.js must implement the v2/index marker ${marker}`);
}
assert(read("commands/devflow-plan.toml").includes("## Baseline"), "devflow-plan command must carry the Baseline template");
assert(read("commands/devflow-plan.toml").includes("## Coverage"), "devflow-plan command must carry the Coverage template");
assert(read("skills/devflow-brainstorm/SKILL.md").includes("Required behaviors"), "devflow-brainstorm must publish the requirement baseline");
assert(read("skills/devflow-prove/SKILL.md").includes("B IDs"), "devflow-prove must map Coverage to B IDs");
for (const indexFile of ["docs/plans/INDEX.md", "docs/features/INDEX.md"]) {
  assert(fs.existsSync(path.join(root, indexFile)), `capability index missing: ${indexFile}`);
}
assert(read("AGENTS.md").includes("docs/features/INDEX.md"), "AGENTS.md must point Sense at the capability index");
assert(read("AGENTS.md").includes("--index --query"), "AGENTS.md must document the progressive index query mode");
assert(read("docs/features/INDEX.md").includes("触发词"), "docs/features/INDEX.md must publish a trigger-word column for progressive routing");
assert(read("skills/devflow-learn/SKILL.md").includes("docs/features/INDEX.md"), "devflow-learn must own the capability index row");
assert(read("skills/devflow-prove/SKILL.md").includes("Landed:"), "devflow-prove must write the landing record on PASS");

// 审计输出契约：20 条上限只管质量 finding，lean 清单必须全量打印，不能折成计数。
const auditSkill = read("skills/devflow-audit/SKILL.md");
for (const marker of ["At most 20 quality findings", "Always print the lean list", "never reduced to a count", "Lean: none", "Apply next:", "Nothing replaces it.", "Route by blast radius"]) {
  assert(auditSkill.includes(marker), `devflow-audit must publish the lean-list contract marker ${marker}`);
}
const auditCommand = read("commands/devflow-audit.toml");
for (const marker of ["Always print every confirmed lean finding", "mark every safe cut", "Apply next:"]) {
  assert(auditCommand.includes(marker), `devflow-audit command must publish the handoff marker ${marker}`);
}

// 需求闭环：台账、终态硬条件、循环报告与偏好应用必须同时存在，否则"需求落地"只剩声明。
const requirementLedger = read("docs/requirements.md");
for (const marker of ["证据或跳过", "opt-out", "landed"]) {
  assert(requirementLedger.includes(marker), `docs/requirements.md must publish the ledger marker ${marker}`);
}
assert(read("scripts/devflow-plan.js").includes("--loop"), "devflow-plan.js must implement the loop report");
assert(read("skills/devflow-prove/SKILL.md").includes("docs/requirements.md"), "devflow-prove must gate PASS on the requirement row");
assert(read("skills/devflow-docs-followup/SKILL.md").includes("opt-out"), "devflow-docs-followup must record an explicit skip");
assert(read("skills/devflow-learn/SKILL.md").includes("global"), "devflow-learn must record global preference cards");

// 踩坑闭环：Prove 的对抗审查必须回看既往踩坑，缺陷修复的改动点必须有落点，否则知识只写不读。
assert(read("skills/devflow-prove/SKILL.md").includes("Recall check"), "devflow-prove must consult prior pitfalls during adversarial review");
assert(read("skills/devflow-prove/SKILL.md").includes("Recall evidence"), "devflow-prove must require read evidence for pitfall recall, not a keyword-only rule");
assert(read("skills/devflow-prove/SKILL.md").includes("Method 15"), "devflow-prove must route mechanical pitfall recall from Process step 2");
assert(read("skills/devflow-prove/references/proof-recovery-methods.md").includes("Method 15: Mechanical Pitfall Recall At Proof"), "devflow-prove must carry the mechanical pitfall recall method");
assert(read("skills/devflow-prove/references/flow-self-test.md").includes("Recall Without Reading Is A Rubber-Stamp"), "flow self-test must carry the no-read reverse scenario");
assert(read("skills/devflow-prove/SKILL.md").includes("docs/hotfix-log.md"), "devflow-prove must require the hotfix row on a defect fix");
assert(read("skills/devflow-learn/SKILL.md").includes("docs/hotfix-log.md"), "devflow-learn must own the hotfix log row");
assert(
  read("skills/devflow-learn/SKILL.md").includes("create it with the standard header"),
  "devflow-learn must create a missing hotfix log from its header instead of skipping the record"
);
const hotfixLog = read("docs/hotfix-log.md");
for (const column of ["日期", "症状", "根因", "改动点", "涉及模块", "验证命令", "是否已沉淀"]) {
  assert(hotfixLog.includes(column), `docs/hotfix-log.md must publish the ${column} column`);
}
assert(docsMap.includes("hotfix-log.md"), "docs/INDEX.md must route defect fixes to the hotfix log");
assert(docsMap.includes("缺失时先建表头"), "docs/INDEX.md must say a missing ledger is created before appending");

console.log("Depth ledger contract: PASS");
console.log("DevFlow validation passed");
console.log(`Checked ${requiredFiles.length} runtime files, ${cards.length} learning cards, and selected host and trigger contracts`);
