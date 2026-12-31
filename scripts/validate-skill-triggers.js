const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/** Checks that a scenario remains discoverable from a startup signal to its runtime owner. */
function assertScenario(scenario) {
  for (const [file, term] of scenario.evidence) {
    assert(read(file).includes(term), `${scenario.name}: ${file} missing ${term}`);
  }
}

/** Recursively returns absolute file paths under dir. */
function filesUnder(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...filesUnder(full));
    else out.push(full);
  }
  return out;
}

/** Fails loudly when a packaged dsh skill or command asset drifts from its repo-root source. */
function assertPackagedAssetParity() {
  const assetRoot = path.join(root, "dsh", "plugins", "dsh-devflow", "assets");
  const skillDirs = fs.readdirSync(path.join(root, "skills")).filter((name) => name.startsWith("devflow-"));
  for (const dir of skillDirs) {
    const srcDir = path.join(root, "skills", dir);
    for (const full of filesUnder(srcDir)) {
      const rel = path.relative(srcDir, full);
      const dst = path.join(assetRoot, "skills", dir, rel);
      assert(fs.existsSync(dst) && fs.readFileSync(dst).equals(fs.readFileSync(full)),
        `dsh packaged asset drifted from source: skills/${dir}/${rel} — re-run node dsh/plugins/dsh-devflow/scripts/sync-assets.js`);
    }
  }
  for (const name of fs.readdirSync(path.join(root, "commands")).filter((n) => n.startsWith("devflow") && n.endsWith(".toml"))) {
    const src = path.join(root, "commands", name);
    const dst = path.join(assetRoot, "commands", name);
    assert(fs.existsSync(dst) && fs.readFileSync(dst).equals(fs.readFileSync(src)),
      `dsh packaged asset drifted from source: commands/${name} — re-run node dsh/plugins/dsh-devflow/scripts/sync-assets.js`);
  }
}

const scenarios = [
  {
    name: "purpose and decision boundaries without an extra approval",
    route: "Direct -> existing route",
    input: "以后每修一个 bug 都留下自动测试。只改通用流程。",
    evidence: [
      ["AGENTS.md", "purpose, observable success"],
      ["skills/devflow-core/SKILL.md", "purpose and decision boundaries"],
      ["skills/devflow-core/references/core-methods.md", "Could every requested step succeed while the user's problem remains?"],
      ["skills/devflow-core/references/core-methods.md", "No extra approval"],
      ["skills/devflow-brainstorm/SKILL.md", "what the user wants to achieve and why"],
      ["skills/devflow-brainstorm/references/interview-discipline.md", "只改通用流程"],
      ["skills/devflow-cut/SKILL.md", "Never invent an alternative"],
      ["skills/devflow-build/references/build-methods.md", "Decide and report"],
      ["skills/devflow-core/references/dispatched-work.md", "inherit the ticket's purpose"],
      ["skills/devflow-prove/SKILL.md", "compare the observed result with the original purpose"],
      ["skills/devflow-prove/references/flow-self-test.md", "A faster build cannot prove a faster export"]
    ]
  },
  {
    name: "focused discovery and one confirmation",
    route: "Design -> Brainstorm",
    input: "Add CSV export with the existing filters, permission checks, and visible columns.",
    evidence: [
      ["skills/devflow-core/references/core-methods.md", "without asking permission to read more"],
      ["skills/devflow-brainstorm/SKILL.md", "load matching external skills"],
      ["skills/devflow-brainstorm/SKILL.md", "combine the echo-back, findings, and A/B/C gate"],
      ["skills/devflow-brainstorm/SKILL.md", "that A/B/C choice is the single confirmation request"],
      ["skills/devflow-brainstorm/SKILL.md", "For an explicit grill or stress-test, keep the separate echo-back confirmation"],
      ["skills/devflow-brainstorm/SKILL.md", "Understanding Revision Rule"],
      ["skills/devflow-brainstorm/SKILL.md", "A previous depth selection does not authorize the changed scope"],
      ["skills/devflow-brainstorm/SKILL.md", "wait for one explicit user selection"],
      ["skills/devflow-prove/references/flow-self-test.md", "Scenario 1I: Focused Discovery And One Confirmation"]
    ]
  },
  {
    name: "creative-work clarification",
    route: "Design",
    input: "Add an order export feature and modify its delivery behavior.",
    evidence: [
      ["AGENTS.md", "creative work with ambiguity, material risk, or explicit grill/stress-test request"],
      ["skills/devflow-core/SKILL.md", "Brainstorm is required when any material risk"],
      ["skills/devflow-core/references/core-methods.md", "Brainstorm is required for new behavior"],
      ["skills/devflow-brainstorm/SKILL.md", "Use when devflow-core sends ambiguous or materially risky creative work"],
      ["skills/devflow-brainstorm/SKILL.md", "Confirmed request"],
      ["commands/devflow.toml", "When Brainstorm is selected"]
    ]
  },
  {
    name: "clear low-risk direct Cut path",
    route: "Design-lite -> Cut",
    input: "Rename an existing local label in one file; behavior is clear, reversible, and has a text-search proof.",
    evidence: [
      ["AGENTS.md", "clear low-risk existing behavior change"],
      ["skills/devflow-core/SKILL.md", "select `devflow-cut` directly"],
      ["skills/devflow-core/SKILL.md", "Depth hint: skip"],
      ["skills/devflow-cut/SKILL.md", "Design-lite contract"],
      ["commands/devflow.toml", "may go directly to Cut"],
      ["commands/devflow.toml", "Unapproved edits are not Fast"],
      ["skills/skill-call-diagram.md", "Skip-Brainstorm Design-lite success"]
    ]
  },
  {
    name: "problem-directed creative change clarification",
    route: "Design",
    input: "The export delivery behavior is wrong; define the needed change.",
    evidence: [
      ["AGENTS.md", "unapproved problem-directed change"],
      ["skills/devflow-core/SKILL.md", "unapproved problem-directed change"],
      ["skills/devflow-brainstorm/SKILL.md", "problem-directed change"],
      ["commands/devflow.toml", "unapproved problem-directed change"]
    ]
  },
  {
    name: "investigation-only problem exception",
    route: "Problem",
    input: "Problem report: check what is wrong without fixing it.",
    evidence: [
      ["AGENTS.md", "investigation-only problem report"],
      ["skills/devflow-core/SKILL.md", "Investigation-only reports"],
      ["skills/devflow-prove/SKILL.md", "Process"],
      ["commands/devflow.toml", "investigation-only problem report"]
    ]
  },
  {
    name: "implementation with Cut",
    route: "Build",
    input: "Implement the approved export change.",
    evidence: [
      ["AGENTS.md", "approved scope"],
      ["skills/devflow-core/SKILL.md", "devflow-cut"],
      ["skills/devflow-cut/SKILL.md", "cut-methods.md"],
      ["skills/devflow-cut/references/cut-methods.md", "Minimal Solution Ladder"],
      ["skills/devflow-build/SKILL.md", "build-methods.md"],
      ["commands/devflow.toml", "already approved scope"]
    ]
  },
  {
    name: "A/B/C direct-success branches",
    route: "Design",
    input: "Confirm the request, then I choose A, B, or C.",
    evidence: [
      ["skills/devflow-brainstorm/SKILL.md", "A/B/C Gate"],
      ["skills/devflow-brainstorm/SKILL.md", "only by the user-selected direct branch"],
      ["skills/devflow-spec/SKILL.md", "approved A-branch Spec directly enters `devflow-cut`"],
      ["skills/devflow-cut/SKILL.md", "A/B directly enter `devflow-plan`; C directly enters `devflow-build`"],
      ["skills/devflow-plan/SKILL.md", "approved A/B Plan directly enters `devflow-build`"],
      ["skills/devflow-build/SKILL.md", "completed Build directly enters `devflow-prove`"]
    ]
  },
  {
    name: "hybrid exception return",
    route: "Recovery",
    input: "Cut reduces scope, the plan drifts, Build blocks, or Proof fails.",
    evidence: [
      ["skills/devflow-core/SKILL.md", "Core Return Boundaries"],
      ["skills/devflow-cut/SKILL.md", "CUT_REDUCE`, `CUT_REUSE`, and `CUT_BLOCKED` return facts to `devflow-core`"],
      ["skills/devflow-plan/SKILL.md", "scope-drift facts return to `devflow-core`"],
      ["skills/devflow-build/SKILL.md", "return `BUILD_BLOCKED` with facts to `devflow-core`"],
      ["skills/devflow-prove/SKILL.md", "Exception Return Boundary"],
      ["skills/devflow-pua/SKILL.md", "PUA never selects the replacement execution skill"]
    ]
  },
  {
    name: "contextual engineering quality",
    route: "Build",
    input: "Implement an approved order-history change that matches project conventions and uses caching only when justified.",
    evidence: [
      ["skills/devflow-core/references/core-methods.md", "Optimize for local understanding"],
      ["skills/devflow-cut/references/cut-methods.md", "Contextual Design Quality Check"],
      ["skills/devflow-build/references/build-methods.md", "Readability Outcome Check"],
      ["skills/devflow-prove/references/code-review-checklist.md", "A maintainer can identify business intent"],
      ["skills/devflow-prove/references/flow-self-test.md", "Scenario 5B: Contextual Engineering Quality"]
    ]
  },
  {
    name: "first principles architecture problem",
    route: "Build",
    input: "The service layer is too complicated. Redesign the architecture and fix the timeout issue.",
    evidence: [
      ["skills/devflow-core/references/core-methods.md", "First Principles Cut"],
      ["skills/devflow-core/SKILL.md", "devflow-cut"],
      ["skills/devflow-prove/references/flow-self-test.md", "Scenario 1C-A: First Principles Cut"]
    ]
  },
  {
    name: "saved spec",
    route: "Design",
    input: "Write a spec doc for the export change.",
    evidence: [
      ["AGENTS.md", "spec doc"],
      ["skills/devflow-spec/SKILL.md", "spec-plan-methods.md"],
      ["skills/devflow-spec/references/spec-plan-methods.md", "Spec Document And Plan Pack"]
    ]
  },
  {
    name: "plan construction after Cut",
    route: "Build",
    input: "Create implementation slices from this approved design after Cut passes.",
    evidence: [
      ["skills/devflow-core/SKILL.md", "Spec or Plan"],
      ["skills/devflow-plan/SKILL.md", "approved A/B Plan"],
      ["skills/devflow-plan/SKILL.md", "spec-plan-methods.md"],
      ["skills/devflow-spec/references/spec-plan-methods.md", "Plan Pack"]
    ]
  },
  {
    name: "plan-owned handoff and diff-first proof",
    route: "Build -> Prove",
    input: "Implement the approved export plan, then verify the actual change before calling it ready.",
    evidence: [
      ["skills/devflow-plan/SKILL.md", "## Progress"],
      ["skills/devflow-plan/SKILL.md", "Rejected"],
      ["skills/devflow-plan/SKILL.md", "Six fields per task"],
      ["skills/devflow-plan/SKILL.md", "one delivery unit"],
      ["skills/devflow-plan/SKILL.md", "fresh reviewer's gate"],
      ["skills/devflow-plan/SKILL.md", "without broad repository rediscovery"],
      ["skills/devflow-build/SKILL.md", "evidence-backed local plan adjustment"],
      ["skills/devflow-build/references/build-methods.md", "rerun the relevant verification"],
      ["scripts/devflow-plan.js", "maximumWorklistItems"],
      ["scripts/devflow-plan.js", "--index"],
      ["scripts/devflow-plan.js", "multiResult"],
      ["skills/devflow-prove/SKILL.md", "actual implementation diff"],
      ["skills/devflow-prove/SKILL.md", "Context loading is conditional"],
      ["skills/devflow-prove/SKILL.md", "unresolved Blocker or Warning"],
      ["skills/devflow-prove/references/flow-self-test.md", "Scenario 5C: Diff-First Prove Quality Gate"],
      ["skills/devflow-prove/references/flow-self-test.md", "Scope drift or a failing check after focused correction returns `BUILD_BLOCKED`"]
    ]
  },
  {
    name: "completion claim",
    route: "Fast",
    input: "Is this ready?",
    evidence: [
      ["AGENTS.md", "ready"],
      ["skills/devflow-core/SKILL.md", "devflow-prove"],
      ["skills/devflow-prove/SKILL.md", "proof-recovery-methods.md"],
      ["skills/devflow-prove/references/proof-recovery-methods.md", "Proof Before Done"]
    ]
  },
  {
    name: "same-target recovery",
    route: "Recovery",
    input: "The same export remains wrong after the correction.",
    evidence: [
      ["AGENTS.md", "repeated same-target miss"],
      ["skills/devflow-core/SKILL.md", "devflow-pua"],
      ["skills/devflow-pua/SKILL.md", "proof-recovery-methods.md"],
      ["skills/devflow-pua/references/methodology-router.md", "Starting Route"]
    ]
  },
  {
    name: "repeated same-function problem pressure recovery",
    route: "Recovery",
    input: "The same export remains wrong after prior correction.",
    evidence: [
      ["AGENTS.md", "repeated same-target miss"],
      ["skills/devflow-core/SKILL.md", "devflow-pua"],
      ["skills/devflow-pua/SKILL.md", "Changed approach"]
    ]
  },
  {
    name: "docs follow-up only after implementation change",
    route: "Learn -> Docs",
    input: "A feature implementation with a source-behavior or interface-contract change passes proof.",
    evidence: [
      ["skills/devflow-learn/SKILL.md", "Do not automatically hand off validation-only, documentation-only, rule-only, skill-only, or no-diff `PASS` results."],
      ["skills/devflow-docs-followup/SKILL.md", "Do not automatically ask about documentation for validation-only, documentation-only, rule-only, skill-only, or no-diff `PASS` results."],
      ["skills/skill-call-diagram.md", "verified feature implementation with source-behavior or interface-contract change"]
    ]
  },
  {
    name: "post-implementation unease check",
    route: "Independent manual",
    input: "Run an unease check on the completed feature: which requirements details remain unconfirmed?",
    evidence: [
      ["skills/devflow-find-fault/SKILL.md", "不安感检查"],
      ["skills/devflow-find-fault/SKILL.md", "Unease Risk Classification"],
      ["commands/devflow-find-fault.toml", "post-implementation unease check"],
      ["skills/devflow-prove/references/flow-self-test.md", "post-implementation unease check"]
    ]
  },
  {
    name: "independent manual review",
    route: "Independent review",
    input: "Run a deep adversarial review without lifecycle completion.",
    evidence: [
      ["AGENTS.md", "devflow-adversarial"],
      ["skills/devflow-adversarial/SKILL.md", "do not read, require, or alter `devflow-prove`"],
      ["skills/devflow-find-fault/SKILL.md", "do not read, require, or alter `devflow-prove`"]
    ]
  },
  {
    name: "review selector without double load",
    route: "Independent review",
    input: "帮我审查一下，看看有没有问题。",
    evidence: [
      ["skills/devflow-core/references/skill-guide.md", "## Review Selector"],
      ["skills/devflow-core/references/skill-guide.md", "Do not start two owners by default"],
      ["skills/devflow-adversarial/SKILL.md", "ask one selector question"],
      ["skills/devflow-find-fault/SKILL.md", "ask one selector question"]
    ]
  },
  {
    name: "find-fault necessary adjustments and fixes",
    route: "Independent manual",
    input: "Finish a find-fault review and ask which adjustments or fixes are required.",
    evidence: [
      ["skills/devflow-find-fault/SKILL.md", "Necessary adjustments and fixes"],
      ["skills/devflow-find-fault/SKILL.md", "derive every item from a reported finding or unease decision"],
      ["commands/devflow-find-fault.toml", "necessary adjustments and fixes list"]
    ]
  },
  {
    name: "explicit grill entry",
    route: "Design",
    input: "Grill me on this plan before I commit to it.",
    evidence: [
      ["AGENTS.md", "explicit grill/stress-test request"],
      ["skills/devflow-core/SKILL.md", "Explicit grill/stress-test request"],
      ["skills/devflow-core/references/core-methods.md", "counts as user-selected Brainstorm clarification"],
      ["skills/devflow-brainstorm/SKILL.md", "or when the user explicitly asks to stress-test"],
      ["commands/devflow-grill.toml", "Run DevFlow Grill"],
      ["commands/devflow.toml", "拷问我"],
      ["skills/devflow-prove/references/flow-self-test.md", "Scenario 1H"]
    ]
  },
  {
    name: "external skill result continuity",
    route: "Spec/Cut -> Plan -> Build -> Prove",
    input: "Plan an order export backed by SqlSugar, then resume an approved Plan Pack without External Skills. Apply matching specialist checks and carry their results to proof.",
    evidence: [
      ["skills/devflow-spec/SKILL.md", "Before comparing approaches, load matching external skills via the host"],
      ["skills/devflow-cut/SKILL.md", "Before deciding scope or reuse, load matching external skills via the host"],
      ["skills/devflow-cut/SKILL.md", "inherited by the Plan Pack and loaded by Build"],
      ["skills/devflow-plan/SKILL.md", "Load matching external skills via the host per `plan-methods.md` before settling technical choices"],
      ["skills/devflow-plan/SKILL.md", "the plan header `External Skills` line is the carrier into Build and Prove"],
      ["commands/devflow-plan.toml", "Before drafting tasks, load matching external skills via the host"],
      ["skills/devflow-plan/references/plan-methods.md", "returned facts"],
      ["skills/devflow-build/SKILL.md", "matching undeclared external skills via the host"],
      ["skills/devflow-build/references/build-methods.md", "including older plans with no declarations"],
      ["skills/devflow-build/SKILL.md", "External skill results: <facts/blocked/none>"],
      ["skills/devflow-build/references/build-methods.md", "a specialist that cannot run records 受阻, not 不适用 or a silent skip"],
      ["skills/devflow-prove/references/proof-recovery-methods.md", "execution receipt"]
    ]
  },
  {
    name: "single correction versus repeated recovery",
    route: "Recovery boundary",
    input: "One correction on the export result; later the same export is flagged wrong again after the fix.",
    evidence: [
      ["skills/devflow-prove/SKILL.md", "Single correction: failure facts -> devflow-core; no automatic PUA"],
      ["skills/devflow-core/SKILL.md", "Ordinary single correction: failure facts return to Core"],
      ["skills/devflow-pua/SKILL.md", "A single ordinary correction is not an entry"],
      ["skills/devflow-prove/references/proof-recovery-methods.md", "Method 13B: Ordinary Correction Versus Pressure Recovery"]
    ]
  },
  {
    name: "post-write quality receipt",
    route: "Build -> Prove",
    input: "Finish the change and report the prose and UI quality checks with their objects and results.",
    evidence: [
      ["skills/devflow-build/references/build-methods.md", "execution receipt"],
      ["skills/devflow-prove/references/prose-quality-checklist.md", "execution receipt"],
      ["skills/devflow-prove/references/ui-slop-checklist.md", "execution receipt"],
      ["skills/devflow-prove/SKILL.md", "cite their receipts"],
      ["skills/devflow-prove/references/proof-recovery-methods.md", "an earlier 无命中 does not carry over"]
    ]
  },
  {
    name: "post-implementation simplify pass before review",
    route: "Build -> Prove",
    input: "Simplify this change before the code review: remove the duplication and prune the comments and tests it added.",
    evidence: [
      ["commands/devflow-simplify.toml", "Run DevFlow Simplify"],
      ["skills/devflow-prove/SKILL.md", "simplify-pass.md"],
      ["skills/devflow-prove/SKILL.md", "cite the Simplify pass receipt"],
      ["skills/devflow-prove/references/simplify-pass.md", "Keep List"],
      ["skills/devflow-prove/references/simplify-pass.md", "Re-proof"],
      ["skills/devflow-prove/references/simplify-pass.md", "Naming and Readability"],
      ["skills/devflow-prove/references/code-review-checklist.md", "Added names are clear on one read"],
      ["skills/devflow-build/references/build-methods.md", "Name economy"],
      ["skills/skill-call-diagram.md", "simplify pass"],
      ["docs/features/INDEX.md", "命名过长"]
    ]
  },
  {
    name: "readability pass over AI-drafted code",
    route: "Build -> Prove",
    input: "AI 生成的代码读起来费劲：命名冗长、嵌套很深、参数是裸字符串，帮我让人看得更清晰。",
    evidence: [
      ["skills/devflow-prove/references/code-readability-checklist.md", "First-read test"],
      ["skills/devflow-prove/references/code-readability-checklist.md", "R1 Flow reads top-down"],
      ["skills/devflow-prove/references/code-readability-checklist.md", "R5 Failure and side effects stay visible"],
      ["skills/devflow-build/references/build-methods.md", "code-readability-checklist.md"],
      ["skills/devflow-prove/references/code-review-checklist.md", "code-readability-checklist.md"],
      ["skills/devflow-prove/references/simplify-pass.md", "code-readability-checklist.md"],
      ["docs/features/INDEX.md", "代码可读性"]
    ]
  }
];

for (const scenario of scenarios) assertScenario(scenario);

for (const [command, owner] of [
  ["commands/devflow.toml", "DevFlow Core"],
  ["commands/devflow-spec.toml", "DevFlow spec"],
  ["commands/devflow-plan.toml", "devflow-plan"],
  ["commands/devflow-prove.toml", "Run DevFlow Prove"],
  ["commands/devflow-pua.toml", "Run DevFlow PUA"],
  ["commands/devflow-simplify.toml", "Run DevFlow Simplify"]
]) {
  assert(read(command).includes(owner), `${command} must identify ${owner}`);
}

for (const [rel, evidence] of [
  ["AGENTS.md", "Fast Small-fix"],
  ["skills/devflow-core/SKILL.md", "Fast Small-fix"],
  ["skills/devflow-core/references/core-methods.md", "## Method 2: Route Precedence And Risk Gate"],
  ["skills/devflow-prove/SKILL.md", "Proof Tiers"],
  ["skills/devflow-prove/SKILL.md", "No matching evidence"],
  ["commands/devflow.toml", "Small-fix gate"],
  ["commands/devflow-prove.toml", "Proof tier"]
]) {
  assert(read(rel).includes(evidence), `${rel} missing Small-fix/proof-tier evidence: ${evidence}`);
}

assertPackagedAssetParity();

console.log("Fast Small-fix lane: Sense -> Diagnose -> Fix -> Prove (narrow); promote on gate miss");
console.log("Skill Trigger Verification Report");
console.log(`Scenario cases: ${scenarios.length}`);
console.log("Command cases: 6");
for (const scenario of scenarios) console.log(`- ${scenario.name}: ${scenario.route}`);
console.log("Packaged asset parity: PASS");
console.log("Judgment: PASS");
