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
  "scripts/devflow-smallfix.js",
  "scripts/devflow-receipt.js"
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

/** Checks conditional-loading pointers and the no-skill fallback rather than forcing duplicate prose. */
function assertReadBudgetContract(coreMethods, coreSkill) {
  assert(coreMethods.includes("without asking permission to read more"), "Sense must follow relevant evidence without a user gate");
  assert(coreMethods.includes("Stop exploring when the decision is supported"), "Sense must stop exploratory reads once the decision is supported");
  assert(!coreMethods.includes("When the budget is exhausted, stop"), "Sense must not stop because of file count");
  assert(
    coreSkill.includes("Pure Q&A, lookup, and read-only verification") && coreSkill.includes("Load no lifecycle owner reference"),
    "Core must route pure inquiry to project facts without loading lifecycle references"
  );
  assert(
    coreSkill.includes("Before a change route decision") && coreSkill.includes("Method 2 risk gate"),
    "Core must point change routes to the risk-gate method"
  );
  assert(
    coreSkill.includes("`Dispatched` tickets only") && coreSkill.includes("references/dispatched-work.md"),
    "Core must load dispatched ticket details only for Dispatched tickets"
  );
  assert(
    agents.includes("When skills are unavailable, this file is the whole procedure") && agents.includes("Load only the selected DevFlow lifecycle reference."),
    "AGENTS.md must keep the no-skill fallback and selected-reference rule"
  );

  // Gate conditions have one owner (AGENTS.md); core SKILL cites AGENTS.md Gate without re-listing seven conditions.
  const sevenNew = "clear goal, local existing behavior, one path, local impact, reversible, no protected risk, quick proof";
  const sevenOld = "clear goal, existing local behavior, one plausible path";
  const hasGateSingleSource = (agentsBody, coreBody) =>
    agentsBody.includes(sevenNew) &&
    agentsBody.includes("Skipping Brainstorm compresses analysis only; it never skips Cut or Prove") &&
    coreBody.includes("AGENTS.md Gate") &&
    !coreBody.includes(sevenNew) &&
    !coreBody.includes(sevenOld);
  assert(hasGateSingleSource(agents, coreSkill), "AGENTS.md Gate must own gate conditions and core SKILL must point to it without restating them");
  assert(!hasGateSingleSource(agents, coreSkill + "\n" + sevenNew + "\n"), "negative control: re-inserting seven-condition list into core SKILL must fail");
  assert(!hasGateSingleSource(agents, coreSkill + "\n" + sevenOld + "\n"), "negative control: re-inserting legacy seven-condition wording into core SKILL must fail");
  assert(!hasGateSingleSource(agents.replace(sevenNew, "low risk"), coreSkill), "negative control: deleting AGENTS.md seven low-risk gate conditions must fail");
  assert(!hasGateSingleSource(agents.replace("Skipping Brainstorm compresses analysis only; it never skips Cut or Prove", "skipping allowed"), coreSkill), "negative control: deleting AGENTS.md skip-never-skips-Cut/Prove clause must fail");
  assert(Buffer.byteLength(agents, "utf8") <= 6800, "AGENTS.md must stay within 6800-byte budget");
}

const coreMethods = read("skills/devflow-core/references/core-methods.md");
assertCapabilityContract(coreMethods, [
  ["skills/devflow-cut/SKILL.md", read("skills/devflow-cut/SKILL.md")],
  ["skills/devflow-plan/SKILL.md", read("skills/devflow-plan/SKILL.md")],
  ["commands/devflow-plan.toml", read("commands/devflow-plan.toml")],
  ["skills/devflow-build/SKILL.md", read("skills/devflow-build/SKILL.md")]
]);

assertReadBudgetContract(coreMethods, read("skills/devflow-core/SKILL.md"));

/** Protects Brainstorm from regressing to premature completion or interrogation while keeping single ownership. */
function assertBrainstormFollowUpContract(skill, discipline) {
  // Judgment definitions have one owner (interview-discipline.md); SKILL cites the owner for flow handoffs.
  for (const evidence of [
    "decision-impact gap",
    "could change scope, a constraint, acceptance, or a subsequent problem-space decision",
    "introduces a load-bearing assumption, exposes a contradiction",
    "no decision-impact gap remains"
  ]) {
    assert(discipline.includes(evidence), `One-Question Discipline owner missing: ${evidence}`);
  }

  assert(skill.includes("interview-discipline.md") && skill.includes("One-Question Discipline"), "Brainstorm SKILL must point to the One-Question Discipline owner");
  assert(skill.includes("If exploration exposes a new decision-impact gap, ask before proceeding"), "Brainstorm must resolve material gaps before approval");
  assert(discipline.includes("If an angle exposes a new decision-impact gap, return to One-Question Discipline"), "Interview discipline must return multi-angle gaps to one-question clarification");
  assert(skill.includes("- Identified gaps/risks: <holes") && !discipline.includes("- Identified gaps/risks: <holes"), "Confirmed request field template must live only in Brainstorm SKILL.md");
}

/** Protects the visible-reasoning duty with one owner (discipline) and a reference from SKILL. */
function assertBrainstormReasoningContract(skill, discipline) {
  for (const evidence of ["What I read", "Where your terms or facts seem off", "What I infer", "What I do not know"]) {
    assert(discipline.includes(evidence), `Visible Reasoning owner missing field: ${evidence}`);
  }
  assert(discipline.includes("## Visible Reasoning"), "Interview discipline must define the visible reasoning contract");
  assert(discipline.includes("Never silently adopt a wrong premise"), "Discipline must forbid silently adopting a wrong premise");
  assert(skill.includes("visible working evidence") && skill.includes("interview-discipline.md") && skill.includes("Visible Reasoning"), "Brainstorm SKILL must reference the Visible Reasoning owner");
  assert(!skill.includes("What I read"), "Brainstorm SKILL must not duplicate the four Visible Reasoning label definitions");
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
  assert(
    skill.includes("is not a user selection") && skill.includes("Outside DSH, list A/B/C as text options"),
    "Brainstorm must not turn cancelled/non-interactive question-tool output into depth selection"
  );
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

/** Keeps Small-fix callers on the checker's real CLI contract instead of copied half-commands. */
function assertSmallfixCallerContract() {
  const help = spawnSync(process.execPath, [path.join(root, "scripts/devflow-smallfix.js"), "--help"], { encoding: "utf8" });
  assert(help.status === 0, "devflow-smallfix.js --help must succeed");
  const usageLine = help.stdout.split(/\r?\n/).find((line) => line.startsWith("Usage: ")) || "";
  const requiredPart = usageLine.replace(/\[[^\]]*\]/g, "");
  for (const flag of ["--check", "--declared-files <n>", "--declared-lines <n>", "--verify"]) {
    assert(requiredPart.includes(flag), `devflow-smallfix.js usage must require ${flag} outside optional brackets: ${usageLine}`);
  }
  for (const rel of ["skills/devflow-core/SKILL.md", "skills/devflow-prove/SKILL.md", "commands/devflow-prove.toml"]) {
    const body = read(rel);
    assert(body.includes("devflow-smallfix.js") && body.includes("--help"), `${rel} must delegate Small-fix flags to devflow-smallfix.js --help`);
    assert(body.includes("--declared-files") && body.includes("--declared-lines") && body.includes("NARROW_OK"), `${rel} must pass declared budgets and require NARROW_OK`);
    assert(!/--check\s+--verify/.test(body), `${rel} still carries a half Small-fix command missing declared budgets`);
    for (const match of body.matchAll(/`[^`]*devflow-smallfix\.js[^`]*--check[^`]*`/g)) {
      assert(match[0].includes("--declared-files") && match[0].includes("--declared-lines"), `${rel} inline checker command omits declared budgets: ${match[0]}`);
    }
  }
}
assertSmallfixCallerContract();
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
/** Proves Prove loads checklists by line range, runs deterministic commands instead of scenario prose, and reuses Build prose receipts. */
function assertProofLoadingContract() {
  const buildMethods = read("skills/devflow-build/references/build-methods.md");
  const hasLoadingContract = (proveBody, methodsBody, buildBody) => {
    const codeReviewRule =
      "first running Grep for `^## ` heading line numbers, then Read with offset/limit line ranges only for How to Use (optional), General Engineering Review";
    const proseReuseRule =
      "when that Build receipt exists, Prove cites the receipt and does not read prose-quality-checklist.md again, loading it only when Build did not run";
    return (
      !proveBody.includes("flow-self-test.md") &&
      !methodsBody.includes("flow-self-test.md") &&
      proveBody.includes("Context loading is conditional") &&
      proveBody.includes("proof-recovery-methods.md") &&
      proveBody.includes("simplify-pass.md") &&
      proveBody.includes("package.json") &&
      proveBody.includes(codeReviewRule) &&
      proveBody.includes("never read code-review-checklist.md whole") &&
      methodsBody.includes("## Proof Context Selection") &&
      methodsBody.includes("Always load this reference") &&
      methodsBody.includes("Narrow context does not weaken diff review") &&
      methodsBody.includes("accepted final state") &&
      methodsBody.includes("execution receipt") &&
      methodsBody.includes("package.json") &&
      methodsBody.includes(codeReviewRule) &&
      methodsBody.includes("never read code-review-checklist.md whole") &&
      methodsBody.includes("code-readability-checklist.md") &&
      proveBody.includes(proseReuseRule) &&
      methodsBody.includes(proseReuseRule) &&
      proveBody.includes("commit or PR text or a newly created external document") &&
      methodsBody.includes("commit or PR text or a newly created external document") &&
      buildBody.includes("Build handoff receipt so Prove cites that receipt instead of re-reading it")
    );
  };
  const m = read("skills/devflow-prove/references/proof-recovery-methods.md");
  assert(hasLoadingContract(prove, m, buildMethods), "Prove/Proof methods must enforce line-range checklist loading, deterministic checks, and Build prose receipt reuse");
  assert(!hasLoadingContract(prove + "\nRead skills/devflow-prove/references/flow-self-test.md\n", m, buildMethods), "negative control: re-adding flow-self-test.md to Prove must fail");
  assert(!hasLoadingContract(prove, m.replace("never read code-review-checklist.md whole", "read code-review-checklist.md in full"), buildMethods), "negative control: replacing line-range ban with whole-file read must fail");
  assert(!hasLoadingContract(prove.replace("when that Build receipt exists, Prove cites the receipt and does not read prose-quality-checklist.md again", "always re-read prose-quality-checklist.md"), m, buildMethods), "negative control: removing Build prose receipt reuse must fail");
}
assertProofLoadingContract();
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
for (const script of ["test", "smallfix:verify", "learn:verify", "trigger:verify", "host:verify", "install:verify", "user:verify", "receipt:verify", "verify:all"]) {
  assert(packageJson.scripts?.[script], `package.json missing ${script} script`);
}
assert(packageJson.scripts["verify:all"].includes("npm run receipt:verify"), "verify:all must run receipt:verify");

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
runVerifier("scripts/devflow-budget.js", ["--entry"]);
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

/** Proves the hotfix writer creates, escapes, previews, and appends; template fallback matches its header byte for byte. */
function assertHotfixWriterContract() {
  const os = require("node:os");
  const { HOTFIX_LOG_SKELETON } = require("./devflow-docs.js");
  const templateRel = "skills/devflow-learn/references/hotfix-log-template.md";
  assert(fs.existsSync(path.join(root, templateRel)), `${templateRel} must exist for no-script hosts`);
  assert(read(templateRel) === HOTFIX_LOG_SKELETON, `${templateRel} must match HOTFIX_LOG_SKELETON byte for byte`);
  for (const rel of ["skills/devflow-learn/SKILL.md", "commands/devflow-learn.toml"]) {
    const body = read(rel);
    assert(body.includes("devflow-docs.js") && body.includes("--hotfix"), `${rel} must delegate hotfix rows to devflow-docs.js --hotfix`);
    assert(body.includes("hotfix-log-template.md"), `${rel} must name the no-script fallback template`);
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "devflow-validate-hotfix-"));
  try {
    fs.mkdirSync(path.join(tmp, "tests"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "tests", "ok.test.js"), "x", "utf8");
    const ledger = path.join(tmp, "docs", "hotfix-log.md");
    const runCli = (extra) => spawnSync(process.execPath, [path.join(root, "scripts/devflow-docs.js"), "--hotfix", "--root", tmp, ...extra], { encoding: "utf8" });
    const missing = runCli(["--symptom", "s", "--cause", "c", "--files", "f", "--test", "tests/missing.js#c", "--verify", "npm test"]);
    assert(missing.status === 1 && !fs.existsSync(ledger), "missing regression file must exit 1 without creating the ledger");
    const dry = runCli(["--symptom", "s", "--cause", "c", "--files", "f", "--test", "tests/ok.test.js#c", "--verify", "npm test", "--dry-run"]);
    assert(dry.status === 0 && !fs.existsSync(ledger), "dry-run must exit 0 without creating the ledger");

    const args1 = ["--symptom", "a | b", "--cause", "c1", "--files", "f1", "--test", "tests/ok.test.js#case | one", "--verify", "npm test", "--date", "2026-12-30"];
    const r1 = runCli(args1);
    assert(r1.status === 0, `first hotfix append failed: ${r1.stderr}`);
    const first = fs.readFileSync(ledger, "utf8");
    assert(first.startsWith(HOTFIX_LOG_SKELETON) && first.includes("a \\| b"), "writer must create the standard header and escape pipes");

    const r2 = runCli(["--symptom", "s2", "--cause", "c2", "--files", "f2", "--test", "tests/ok.test.js#case2", "--verify", "npm test", "--date", "2026-12-31"]);
    assert(r2.status === 0, `second hotfix append failed: ${r2.stderr}`);
    const second = fs.readFileSync(ledger, "utf8");
    const rows = second.split(/\r?\n/).filter((line) => line.startsWith("| ") && !line.startsWith("| 日期"));
    assert(second.startsWith(first) && rows.length === 2 && second.split("| 日期 | 症状").length === 2, "second append must preserve earlier bytes under a single header");

    // Fallback-created ledger is byte-identical at the header and accepted by the writer afterwards.
    fs.writeFileSync(ledger, HOTFIX_LOG_SKELETON, "utf8");
    const r3 = runCli(["--symptom", "s3", "--cause", "c3", "--files", "f3", "--test", "tests/ok.test.js#case3", "--verify", "npm test"]);
    assert(r3.status === 0 && fs.readFileSync(ledger, "utf8").startsWith(HOTFIX_LOG_SKELETON), "writer must append cleanly to a template-created ledger");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  const hotfixLog = read("docs/hotfix-log.md");
  assert(hotfixLog.includes("| 日期 | 症状 | 根因 | 改动点 | 涉及模块 | 关联学习卡 | 验证命令 | 是否已沉淀 |"), "docs/hotfix-log.md must publish the standard header row");
}
assertHotfixWriterContract();
assert(docsMap.includes("hotfix-log.md"), "docs/INDEX.md must route defect fixes to the hotfix log");
assert(docsMap.includes("缺失时先建表头"), "docs/INDEX.md must say a missing ledger is created before appending");

/** Proves the receipt checker runs on real text via CLI and stays byte-identical in the Codex plugin copy. */
function assertReceiptCheckerContract() {
  const scriptRel = "scripts/devflow-receipt.js";
  const pluginRel = "plugins/devflow/scripts/devflow-receipt.js";
  assert(fs.readFileSync(path.join(root, scriptRel), "utf8") === fs.readFileSync(path.join(root, pluginRel), "utf8"), `${pluginRel} must be byte-identical to ${scriptRel}`);
  const scriptPath = path.join(root, scriptRel);
  const run = (args, input) => spawnSync(process.execPath, [scriptPath, ...args], { input: input || "", encoding: "utf8" });
  const good = "Command: npm test\nResult: exit 0\nAdversarial review: none found after diff review\nJudgment: PASS";
  assert(run(["--mode", "completion"], good).status === 0, "receipt CLI must pass a complete completion receipt");
  const missingEvidence = run(["--mode", "completion", "--json"], good.replace("Result: exit 0\n", ""));
  assert(missingEvidence.status === 1 && JSON.parse(missingEvidence.stdout).missing.includes("Result"), "receipt CLI must fail exit 1 naming missing Result");
  assert(run(["--mode", "completion"], good.replace("Judgment: PASS", "Judgment: PASS / FAIL / BLOCKED")).status === 1, "receipt CLI must reject unfilled Judgment option placeholder");
  assert(run(["--mode", "completion"], good.replace("Adversarial review: none found after diff review\n", "")).status === 1, "receipt CLI must require adversarial review field on PASS");
  assert(run(["--mode", "invalid"], good).status === 2, "receipt CLI must exit 2 on invalid --mode");
}
assertReceiptCheckerContract();

/** Proves receipt-checker users call the checker with their mode, 12 target skills dropped Anti-Rationalization, and negative mutations fail. */
function assertReceiptCheckerWired() {
  const targetDirs = [
    "devflow-prove", "devflow-brainstorm", "devflow-learn", "devflow-cut",
    "devflow-build", "devflow-plan", "devflow-spec", "devflow-pua",
    "devflow-audit", "devflow-find-fault", "devflow-project-knowledge", "devflow-docs-followup"
  ];
  const loadBodies = () => Object.fromEntries(targetDirs.map((d) => [d, read(`skills/${d}/SKILL.md`)]));
  const isWired = (bodies) =>
    bodies["devflow-prove"].includes("devflow-receipt.js") &&
    bodies["devflow-prove"].includes("`node scripts/devflow-receipt.js --mode completion`") &&
    bodies["devflow-brainstorm"].includes("devflow-receipt.js") &&
    bodies["devflow-brainstorm"].includes("`node scripts/devflow-receipt.js --mode confirmation`") &&
    bodies["devflow-learn"].includes("devflow-receipt.js") &&
    bodies["devflow-learn"].includes("`node scripts/devflow-receipt.js --mode learn`") &&
    ["devflow-prove", "devflow-brainstorm", "devflow-learn"].every((d) =>
      bodies[d].includes("without a script environment") || bodies[d].includes("Without a script environment")
    ) &&
    targetDirs.every((d) => !bodies[d].includes("## Anti-Rationalization"));

  const real = loadBodies();
  assert(isWired(real), "receipt checker must be wired into prove/brainstorm/learn with no-script fallback and removed from Anti-Rationalization");
  assert(!isWired({ ...real, "devflow-prove": real["devflow-prove"].replace(/`node scripts\/devflow-receipt\.js --mode completion`/g, "self-check") }), "negative control: removing prove devflow-receipt.js call must fail");
  assert(!isWired({ ...real, "devflow-brainstorm": real["devflow-brainstorm"].replace(/`node scripts\/devflow-receipt\.js --mode confirmation`/g, "self-check") }), "negative control: removing brainstorm --mode confirmation call must fail");
  assert(!isWired({ ...real, "devflow-learn": real["devflow-learn"].replace(/`node scripts\/devflow-receipt\.js --mode learn`/g, "self-check") }), "negative control: removing learn --mode learn call must fail");
  assert(!isWired({ ...real, "devflow-cut": real["devflow-cut"] + "\n## Anti-Rationalization\n\n| Excuse | Reality |\n" }), "negative control: re-inserting Anti-Rationalization into cut must fail");
}
assertReceiptCheckerWired();

/** Proves description byte budget holds, trigger/Not-for phrases survive, and review descriptions stay byte-identical. */
// Task 9 pre-registered blind ablation R1 withdrew Task 8 description edits; budget pinned at restored 5886 B baseline.
function assertDescriptionTriggerContract(maxBytes = 5886, overrides = {}) {
  const crypto = require("node:crypto");
  const reviewHashes = {
    "devflow-adversarial": "45475163f50154764e90dac90b366b35b5f4d7ed9906b44cafa2c41cbbc1fd01",
    "devflow-audit": "cd153a346d889763bac95c8c7220be6600d7953ee4ccce9db1a2e5c5b9ce4b8a",
    "devflow-find-fault": "b2ec0c3c82a5e6e12f13b6d218b05e7a3e71f2626b12aae8fcc3809e930900e4",
    "loop-engineering": "43495c0229a6c4a940b103a3d59c008e913f0216c6d40b8d98a05c6a6f60dc4c"
  };
  const requiredBySkill = {
    "devflow-brainstorm": [
      "Use when devflow-core sends ambiguous or materially risky creative work",
      "or when the user explicitly asks to stress-test",
      "grill",
      "拷问",
      "压力测试",
      "problem-directed change",
      "explicit A/B/C depth gate",
      "Do NOT use",
      "user-selected predefined direct branch"
    ],
    "devflow-prove": ["Use before saying done", "done, fixed, complete, working, passed, resolved, ready, or candidate_pass", "PASS/FAIL/BLOCKED"],
    "devflow-core": ["Use when starting development work", "Problem, Fast, Design-lite, Design, Build, or Recovery", "bugs"],
    "devflow-cut": ["Use before adding code", "YAGNI", "'review for over-engineering'", "'simplify review'", "'/devflow-cut'"],
    "devflow-docs-followup": [
      "Use when the user explicitly asks to create or discuss completion documentation",
      "actual source-behavior or interface-contract change",
      "Do not automatically ask for documentation after validation-only"
    ],
    "devflow-build": ["Use when implementing an approved plan", "fixing code", "refactoring narrowly", "keeping every diff tied to the user goal"]
  };
  const check = (descMap, budget) => {
    let sum = 0;
    for (const [dir, desc] of Object.entries(descMap)) {
      sum += Buffer.byteLength(desc, "utf8");
      if (reviewHashes[dir] && crypto.createHash("sha256").update(desc).digest("hex") !== reviewHashes[dir]) return false;
    }
    if (sum > budget) return false;
    return Object.entries(requiredBySkill).every(([dir, phrases]) => phrases.every((p) => (descMap[dir] || "").includes(p)));
  };

  const extractDesc = (body) => {
    const m = body.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const dm = m && m[1].match(/description:\s*([\s\S]*?)(?:\r?\n[a-zA-Z_-]+:|$)/);
    assert(Boolean(dm), "SKILL.md frontmatter must contain a description field");
    return dm[1].replace(/\s+/g, " ").trim();
  };
  const descMap = {};
  for (const d of fs.readdirSync(path.join(root, "skills"))) {
    const rel = `skills/${d}/SKILL.md`;
    if (fs.existsSync(path.join(root, rel))) descMap[d] = extractDesc(read(rel));
  }
  Object.assign(descMap, overrides);

  assert(check(descMap, maxBytes), "description byte budget, trigger phrase, or pinned review description hash failed");
  let realSum = 0;
  for (const desc of Object.values(descMap)) realSum += Buffer.byteLength(desc, "utf8");
  assert(!check(descMap, realSum - 1), "negative control: budget one byte below current total must fail");
  assert(!check({ ...descMap, "devflow-audit": descMap["devflow-audit"].replace("Use when", "Use Whenever") }, maxBytes), "negative control: changing one review description must fail hash pin");
  assert(!check({ ...descMap, "devflow-brainstorm": descMap["devflow-brainstorm"].replace("or when the user explicitly asks to stress-test", "") }, maxBytes), "negative control: dropping brainstorm stress-test trigger must fail");
}
assertDescriptionTriggerContract();

/** Proves review checker rejects bare headings on repo, plugin, and synced DSH home copies. */
function assertReviewEvidenceContract() {
  const os = require("node:os");
  const { pathToFileURL } = require("node:url");
  const source = read("scripts/devflow-review.js");
  assert(fs.readFileSync(path.join(root, "plugins/devflow/scripts/devflow-review.js"), "utf8") === source, "plugin review script must be byte-identical to scripts/devflow-review.js");
  assert(read("dsh/plugins/dsh-devflow/assets/scripts/devflow-review.js") === source, "DSH packaged review script must be byte-identical to scripts/devflow-review.js");

  const bare = ["Reuse Check", "Ponytail Rung", "Native Check", "Overbuild Check", "Diff Check", "Scope Check"].map((g) => `## ${g}`).join("\n");
  const checkBareExit1 = (scriptPath) => {
    const r = spawnSync(process.execPath, [scriptPath, "--json"], { input: bare, encoding: "utf8" });
    assert(r.status === 1, `${scriptPath} must exit 1 on six bare headings, stderr=${r.stderr}`);
    const parsed = JSON.parse(r.stdout);
    assert(parsed.judgment === "FAIL" && parsed.present.length === 0 && parsed.missing.length === 6, `${scriptPath} must report 0 present and 6 missing on bare headings`);
  };
  checkBareExit1(path.join(root, "scripts/devflow-review.js"));
  checkBareExit1(path.join(root, "plugins/devflow/scripts/devflow-review.js"));

  // DSH assets are installed into <DSH home>/scripts (outside the ESM plugin package), so exercise that real path.
  const dshHome = fs.mkdtempSync(path.join(os.tmpdir(), "devflow-validate-dsh-"));
  try {
    const syncCode = [
      `import { syncAllAssets } from ${JSON.stringify(pathToFileURL(path.join(root, "dsh/plugins/dsh-devflow/lib/sync.js")).href)};`,
      `const r = syncAllAssets(${JSON.stringify(path.join(root, "dsh/plugins/dsh-devflow/assets"))}, process.argv[1]);`,
      `if (r.failed.length) { console.error(JSON.stringify(r.failed)); process.exit(1); }`
    ].join("\n");
    const syncRun = spawnSync(process.execPath, ["--input-type=module", "-e", syncCode, dshHome], { encoding: "utf8" });
    assert(syncRun.status === 0, `DSH asset sync into temp home failed: ${syncRun.stderr}`);
    for (const name of ["devflow-review.js", "devflow-receipt.js"]) {
      const installedPath = path.join(dshHome, "scripts", name);
      assert(fs.readFileSync(installedPath, "utf8") === read(`scripts/${name}`), `synced DSH ${name} must match repo source bytes`);
      const st = spawnSync(process.execPath, [installedPath, "--self-test"], { encoding: "utf8" });
      assert(st.status === 0, `synced DSH ${name} self-test must pass in installed home: ${st.stderr}`);
    }
    checkBareExit1(path.join(dshHome, "scripts", "devflow-review.js"));
  } finally {
    fs.rmSync(dshHome, { recursive: true, force: true });
  }
}
assertReviewEvidenceContract();

/** Proves capability manifest checks runtime files only and never derives results from scenario prose. */
function assertCapabilityEvalDecoupled() {
  const manifest = JSON.parse(read("scripts/capability-eval-scenarios.json"));
  assert(Array.isArray(manifest) && manifest.length > 0, "capability manifest must be a non-empty array");
  for (const entry of manifest) {
    assert(!("scenarioEvidence" in entry) && !("negativeConstraints" in entry), `${entry.id} still carries prose-scenario fields`);
    assert(Array.isArray(entry.fileChecks) && entry.fileChecks.length > 0, `${entry.id} must declare non-empty fileChecks`);
    for (const chk of entry.fileChecks) {
      assert(!chk.path.replace(/\\/g, "/").endsWith("flow-self-test.md"), `${entry.id} fileChecks must not target scenario prose: ${chk.path}`);
      assert(fs.existsSync(path.join(root, chk.path)), `${entry.id} fileChecks target must exist: ${chk.path}`);
    }
  }
  const evalSource = read("scripts/capability-eval.js");
  assert(evalSource.split("flow-self-test.md").length === 2, "capability-eval.js may mention flow-self-test.md only in its single forbidden-target constant");

  // Fast in-memory behavioral proof: changing scenario prose cannot change results, and forbidden target fails.
  const { evaluate } = require("./capability-eval.js");
  const fakeFiles = new Map([["AGENTS.md", "Route: Design"], ["skills/devflow-prove/references/flow-self-test.md", "version one prose"]]);
  const fakeEntry = {
    id: "decoupled-probe",
    scenario: "any label",
    layers: ["Harness/Validation"],
    expectedRoute: "Design",
    command: "fake",
    fileChecks: [{ path: "AGENTS.md", includes: ["Route: Design"] }],
    commandEvidence: ["ok"]
  };
  const opts = {
    entries: [fakeEntry],
    scripts: { fake: "noop" },
    readTarget: (rel) => {
      if (!fakeFiles.has(rel)) throw new Error("missing " + rel);
      return fakeFiles.get(rel);
    },
    runCommand: () => ({ status: 0, output: "ok", error: null })
  };
  assert(evaluate(opts).results[0].status === "PASS", "in-memory capability probe should pass on real target");
  fakeFiles.set("skills/devflow-prove/references/flow-self-test.md", "completely rewritten prose without any phrases");
  assert(evaluate(opts).results[0].status === "PASS", "capability result must be unchanged when scenario prose is rewritten");
  const badTarget = { ...fakeEntry, fileChecks: [{ path: "skills/devflow-prove/references/flow-self-test.md", includes: ["rewritten"] }] };
  assert(evaluate({ ...opts, entries: [badTarget] }).results[0].status === "FAIL", "capability evaluate must reject scenario prose as fileChecks target");
}
assertCapabilityEvalDecoupled();

/** Proves pitfall recall instructions require keyword Grep plus matched-card Read rather than full-file browsing. */
function assertRetrievalRecallContract() {
  const hasRetrievalRecall = (proveBody, method15Text, coreMethodsBody) => {
    const m1Start = coreMethodsBody.indexOf("## Method 1: Context Map");
    const m1End = coreMethodsBody.indexOf("## Method 2:", m1Start + 5);
    const method1 = coreMethodsBody.slice(m1Start, m1End > m1Start ? m1End : undefined);
    return (
      proveBody.includes("Recall check") &&
      proveBody.includes("Recall evidence") &&
      proveBody.includes("Method 15") &&
      proveBody.includes("run keyword Grep searches over `.copilot/LEARNING_INDEX.md` and `docs/hotfix-log.md`") &&
      proveBody.includes("never call Read on docs/hotfix-log.md or .copilot/LEARNING_INDEX.md without offset/limit") &&
      !proveBody.includes("read `.copilot/LEARNING_INDEX.md` and `docs/hotfix-log.md` for matching pitfalls") &&
      method15Text.includes("## Method 15: Mechanical Pitfall Recall At Proof") &&
      method15Text.includes("- Grep .copilot/LEARNING_INDEX.md and docs/hotfix-log.md") &&
      method15Text.includes("Never call Read on either file without offset/limit") &&
      !method15Text.includes("actually open") &&
      !method15Text.includes("- Read .copilot/LEARNING_INDEX.md") &&
      !method15Text.includes("- Read docs/hotfix-log.md") &&
      method1.includes("Grep") &&
      !method1.includes("3. `.copilot/LEARNING_INDEX.md`: match `Scope: global`")
    );
  };
  const proveBody = read("skills/devflow-prove/SKILL.md");
  const prm = read("skills/devflow-prove/references/proof-recovery-methods.md");
  const m15Start = prm.indexOf("## Method 15: Mechanical Pitfall Recall At Proof");
  const method15Text = prm.slice(m15Start);
  const cm = read("skills/devflow-core/references/core-methods.md");
  assert(hasRetrievalRecall(proveBody, method15Text, cm), "pitfall recall must be grep-first with matched-card Read lines");

  assert(!hasRetrievalRecall(proveBody.replace("run keyword Grep searches", "read fully"), method15Text, cm), "negative control: reverting Prove to full-read must fail contract");
  assert(!hasRetrievalRecall(proveBody, method15Text.replace("- Grep .copilot/LEARNING_INDEX.md and docs/hotfix-log.md", "- Read everything"), cm), "negative control: removing Method 15 Grep line must fail contract");
  assert(!hasRetrievalRecall(proveBody, method15Text, cm.replace("search it with the host Grep tool", "read it fully")), "negative control: reverting Core index guidance must fail contract");
  assert(!hasRetrievalRecall(proveBody.replace("never call Read on docs/hotfix-log.md", "avoid browsing docs/hotfix-log.md"), method15Text, cm), "negative control: softening unconditional Read ban back to browse-only ban must fail contract");
}
assertRetrievalRecallContract();

console.log("Depth ledger contract: PASS");
console.log("DevFlow validation passed");
console.log(`Checked ${requiredFiles.length} runtime files, ${cards.length} learning cards, and selected host and trigger contracts`);
