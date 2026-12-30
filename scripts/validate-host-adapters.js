const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/** Verifies that one host can route, locate an owner, load or fall back, and prove completion. */
function assertHostContract(contract) {
  const body = read(contract.file);
  for (const [capability, terms] of Object.entries(contract.capabilities)) {
    assert(
      terms.some((term) => body.includes(term)),
      `${contract.name} is missing ${capability}; expected one of: ${terms.join(", ")}`
    );
  }
}

const hosts = [
  {
    name: "Codex/shared fallback",
    file: "AGENTS.md",
    capabilities: {
      route: ["risk gate", "clear low-risk"],
      brainstorm: ["Brainstorm", "material risk"],
      owner: ["skills/devflow-core/SKILL.md"],
      loadOrFallback: ["When skills are unavailable"],
      directSuccess: ["A/B/C", "direct success"],
      coreReturn: ["return facts to Core", "return Core"],
      proof: ["devflow-prove", "Judgment: PASS / FAIL / BLOCKED"],
      dispatched: ["`Dispatched`", "dispatched"]
    }
  },
  {
    name: "Claude Code",
    file: "CLAUDE.md",
    capabilities: {
      route: ["AGENTS.md"],
      brainstorm: ["risk gate", "devflow-brainstorm"],
      owner: ["skill root"],
      loadOrFallback: ["selected lifecycle reference"],
      directSuccess: ["A/B/C", "directly"],
      coreReturn: ["return to Core"],
      proof: ["devflow-prove"],
      dispatched: ["`Dispatched`", "dispatched"]
    }
  },
  {
    name: "Claude command",
    file: ".claude/commands/devflow-core.md",
    capabilities: {
      route: ["Core routes request entry"],
      brainstorm: ["ambiguous", "devflow-brainstorm"],
      owner: ["skill root"],
      loadOrFallback: ["AGENTS.md"],
      directSuccess: ["A/B/C", "directly"],
      coreReturn: ["return to Core"],
      proof: ["devflow-prove"],
      dispatched: ["`Dispatched`", "dispatched"]
    }
  },
  {
    name: "Claude SessionStart",
    file: "hooks/devflow-session-start.js",
    capabilities: {
      route: ["devflow-core", "AGENTS.md"],
      brainstorm: ["Brainstorm", "risk gate"],
      owner: ["devflow-core"],
      loadOrFallback: ["required reference"],
      directSuccess: ["A/B/C", "direct"],
      coreReturn: ["return Core"],
      proof: ["Prove"],
      dispatched: ["dispatched coordinator ticket", "dispatcher"]
    }
  },
  {
    name: "GitHub Copilot",
    file: ".github/copilot-instructions.md",
    capabilities: {
      route: ["AGENTS.md"],
      brainstorm: ["risk gate", "devflow-brainstorm"],
      owner: ["skill root"],
      loadOrFallback: ["fallback"],
      directSuccess: ["A/B/C", "directly"],
      coreReturn: ["return to Core"],
      proof: ["Prove"],
      dispatched: ["`Dispatched`", "dispatched"]
    }
  },
  {
    name: "VS Code instruction",
    file: ".github/instructions/devflow.instructions.md",
    capabilities: {
      route: ["AGENTS.md"],
      brainstorm: ["risk gate", "devflow-brainstorm"],
      owner: ["skill root"],
      loadOrFallback: ["host capability"],
      directSuccess: ["A/B/C", "direct"],
      coreReturn: ["return to Core"],
      proof: ["Prove before completion"],
      dispatched: ["`Dispatched`", "dispatched"]
    }
  },
  {
    name: "VS Code prompt",
    file: ".github/prompts/devflow.prompt.md",
    capabilities: {
      route: ["Problem, Fast, Design-lite, Design, Build, or Recovery"],
      brainstorm: ["risk gate", "devflow-brainstorm"],
      owner: ["skill root"],
      loadOrFallback: ["skill root"],
      directSuccess: ["A/B/C", "direct successes"],
      coreReturn: ["return to Core"],
      proof: ["devflow-prove"],
      dispatched: ["`Dispatched`", "dispatched"]
    }
  },
  {
    name: "CodeBuddy",
    file: ".codebuddy/rules/devflow-core/RULE.mdc",
    capabilities: {
      route: ["AGENTS.md"],
      brainstorm: ["risk gate", "devflow-brainstorm"],
      owner: ["skill root"],
      loadOrFallback: ["Without skills"],
      directSuccess: ["A/B/C", "directly"],
      coreReturn: ["return Core"],
      proof: ["Prove before completion"],
      dispatched: ["`Dispatched`", "dispatched"]
    }
  }
];

for (const host of hosts) assertHostContract(host);

const core = read("skills/devflow-core/SKILL.md");
for (const boundary of [
  "A direct success",
  "B direct success",
  "C direct success",
  "CUT_REDUCE",
  "scope drift",
  "BUILD_BLOCKED",
  "recovery facts",
  "Core selects only after"
]) {
  assert(core.includes(boundary), `Core is missing return boundary: ${boundary}`);
}

for (const file of [
  "AGENTS.md",
  ".claude/commands/devflow-core.md",
  ".github/copilot-instructions.md",
  ".github/prompts/devflow.prompt.md"
]) {
  const body = read(file);
  assert(
    body.includes("devflow-adversarial") || body.includes("independent reviews") || body.includes("independent-review"),
    `${file} must expose or delegate independent review routing`
  );
}

const plugin = JSON.parse(read("plugin.json"));
assert(plugin.entrypoints?.agents === "AGENTS.md", "plugin must expose the shared startup prompt");
assert(plugin.entrypoints?.claude === "CLAUDE.md", "plugin must expose Claude startup prompt");
assert(read("hooks/hooks.json").includes("SessionStart"), "plugin hook config must register SessionStart");
assert(read(".codex/hooks.json").includes("node hooks/devflow-session-start.js"), "Codex must register SessionStart");
assert(read(".claude/settings.json").includes("node hooks/devflow-session-start.js"), "Claude must register SessionStart");

/** Runs SessionStart and checks the actual injected orientation payload stays small and pointer-only. */
function assertSessionStartInjection() {
  const os = require("node:os");
  const { spawnSync } = require("node:child_process");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "devflow-host-hook-"));
  try {
    const run = spawnSync(process.execPath, [path.join(root, "hooks/devflow-session-start.js")], {
      cwd: tmp,
      env: { ...process.env, DEVFLOW_OBSERVE: "0" },
      encoding: "utf8"
    });
    assert(run.status === 0, `SessionStart hook must exit 0, got ${run.status}: ${run.stderr}`);
    const parsed = JSON.parse(run.stdout);
    const context = parsed.hookSpecificOutput?.additionalContext || "";
    assert(parsed.hookSpecificOutput?.hookEventName === "SessionStart", "SessionStart hook must emit hookEventName SessionStart");
    assert(Buffer.byteLength(context, "utf8") < 700, `SessionStart injection must stay pointer-only under 700 bytes, got ${Buffer.byteLength(context, "utf8")}`);
    assert(context.includes("AGENTS.md") && context.includes("devflow-core"), "SessionStart injection must point to AGENTS.md and devflow-core");
    assert(!context.includes("--declared-") && !context.includes("declared budget"), "SessionStart injection must not restate Small-fix rule details");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
assertSessionStartInjection();

console.log("Host Adapter Verification Report");
console.log(`Adapters checked: ${hosts.length}`);
console.log("Capabilities: route, brainstorm, owner, load-or-fallback, proof");
console.log("Judgment: PASS");
      proof: ["devflow-prove"]