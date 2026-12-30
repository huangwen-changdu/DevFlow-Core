// Evaluates versioned local capability contracts and command evidence; it is not a model-quality, cost, latency, or live-host benchmark.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const manifestRel = "scripts/capability-eval-scenarios.json";
const forbiddenScenarioFile = "skills/devflow-prove/references/flow-self-test.md";
const packageRel = "package.json";
const requiredScenarioFields = [
  "id",
  "scenario",
  "layers",
  "expectedRoute",
  "command",
  "fileChecks",
  "commandEvidence"
];
const architectureLayers = [
  "Prompt Surface",
  "Loop/Recovery",
  "Harness/Validation",
  "Context",
  "Memory/Learning",
  "Eval/Verifier",
  "Orchestration/Slices"
];

const commandPattern = /^[a-zA-Z0-9][a-zA-Z0-9:_-]*$/;

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function hasStrings(value) {
  return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string" && item.length > 0);
}

/** Returns null when a string array is omitted, false when malformed, true when an array of non-empty strings. */
function optionalStringArray(value) {
  if (value === undefined) return null;
  return Array.isArray(value) && value.every((item) => typeof item === "string" && item.length > 0) ? true : false;
}

function isValidFileCheck(check) {
  if (!check || typeof check !== "object" || Array.isArray(check)) return false;
  if (typeof check.path !== "string" || check.path.length === 0) return false;
  if (path.isAbsolute(check.path) || check.path.split(/[\\/]/).includes("..")) return false;
  const inc = optionalStringArray(check.includes);
  const exc = optionalStringArray(check.excludes);
  if (inc === false || exc === false) return false;
  const incCount = Array.isArray(check.includes) ? check.includes.length : 0;
  const excCount = Array.isArray(check.excludes) ? check.excludes.length : 0;
  return incCount + excCount > 0;
}

/** Validates one manifest entry and returns scenario-local contract failures without stopping other scenarios. */
function validateEntry(entry, entries, readTarget, scripts) {
  const issues = [];
  const missingFields = requiredScenarioFields.filter((field) => entry?.[field] === undefined || entry[field] === null || entry[field] === "");

  if (missingFields.length > 0) {
    issues.push(`missing fields: ${missingFields.join(", ")}`);
  }

  for (const field of ["id", "scenario", "expectedRoute", "command"]) {
    if (entry?.[field] !== undefined && (typeof entry[field] !== "string" || entry[field].length === 0)) {
      issues.push(`${field} must be a non-empty string`);
    }
  }

  for (const field of ["layers", "commandEvidence"]) {
    if (entry?.[field] !== undefined && !hasStrings(entry[field])) {
      issues.push(`${field} must be a non-empty string array`);
    }
  }

  if (entry?.fileChecks !== undefined && (!Array.isArray(entry.fileChecks) || entry.fileChecks.length === 0 || !entry.fileChecks.every(isValidFileCheck))) {
    issues.push("fileChecks must be a non-empty array of { path, includes?, excludes? } with at least one string item");
  }

  if (typeof entry?.id === "string" && entries.filter((candidate) => candidate?.id === entry.id).length > 1) {
    issues.push(`duplicate id: ${entry.id}`);
  }

  if (typeof entry?.command === "string" && !commandPattern.test(entry.command)) {
    issues.push(`invalid npm command: ${entry.command}`);
  }

  if (typeof entry?.command === "string" && !scripts?.[entry.command]) {
    issues.push(`unregistered npm command: ${entry.command}`);
  }

  if (Array.isArray(entry?.layers)) {
    for (const layer of entry.layers) {
      if (!architectureLayers.includes(layer)) {
        issues.push(`unknown architecture layer: ${layer}`);
      }
    }
  }

  if (Array.isArray(entry?.fileChecks)) {
    for (const check of entry.fileChecks) {
      if (!isValidFileCheck(check)) continue;
      if (check.path === forbiddenScenarioFile || path.basename(check.path) === path.basename(forbiddenScenarioFile)) {
        issues.push(`path not allowed in fileChecks: ${forbiddenScenarioFile}`);
        continue;
      }
      let body = null;
      try {
        body = readTarget(check.path);
      } catch {
        body = null;
      }
      if (typeof body !== "string") {
        issues.push(`fileChecks target unreadable: ${check.path}`);
        continue;
      }
      for (const text of check.includes || []) {
        if (!body.includes(text)) issues.push(`missing file evidence in ${check.path}: ${text}`);
      }
      for (const text of check.excludes || []) {
        if (body.includes(text)) issues.push(`forbidden file content in ${check.path}: ${text}`);
      }
    }
  }

  return { issues };
}

// Runs one npm script once per evaluation and returns the exit status plus compact diagnostic output.
function runNpmScript(command) {
  const result = process.platform === "win32"
    ? spawnSync(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `npm run ${command}`], {
        cwd: root,
        encoding: "utf8"
      })
    : spawnSync("npm", ["run", command], {
        cwd: root,
        encoding: "utf8"
      });
  if (result.error) {
    throw new Error(`cannot run npm command ${command}: ${result.error.message}`);
  }

  const output = [result.stdout, result.stderr].filter(Boolean).join("\n").trim();

  return {
    status: Number.isInteger(result.status) ? result.status : 1,
    output: output || "no command output",
    error: null
  };
}

function summarize(output) {
  const lines = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.slice(-8).join(" | ");
}

// Aggregates manifest, target-file contract checks, and cached command results into one independently reportable status.
function evaluate({ entries, scripts, readTarget = read, runCommand = runNpmScript }) {
  const commands = new Map();
  const fileCache = new Map();
  const cachedRead = (rel) => {
    if (!fileCache.has(rel)) {
      try {
        fileCache.set(rel, readTarget(rel));
      } catch {
        fileCache.set(rel, null);
      }
    }
    return fileCache.get(rel);
  };

  for (const entry of entries) {
    if (typeof entry?.command === "string" && commandPattern.test(entry.command) && scripts?.[entry.command] && !commands.has(entry.command)) {
      commands.set(entry.command, runCommand(entry.command));
    }
  }

  const results = entries.map((entry, index) => {
    const validation = validateEntry(entry, entries, cachedRead, scripts);
    const commandResult = typeof entry?.command === "string" ? commands.get(entry.command) : undefined;
    const issues = [...validation.issues];

    if (commandResult && commandResult.status !== 0) {
      issues.push(`command failed: npm run ${entry.command} (exit ${commandResult.status})`);
    }

    if (commandResult && hasStrings(entry?.commandEvidence)) {
      for (const evidence of entry.commandEvidence) {
        if (!commandResult.output.includes(evidence)) {
          issues.push(`missing command evidence: ${evidence}`);
        }
      }
    }

    return {
      id: typeof entry?.id === "string" && entry.id ? entry.id : `invalid-entry-${index + 1}`,
      scenario: entry?.scenario || "missing scenario",
      expectedRoute: entry?.expectedRoute || "missing route",
      layers: Array.isArray(entry?.layers) ? entry.layers : [],
      command: entry?.command || "missing command",
      status: issues.length === 0 ? "PASS" : "FAIL",
      issues,
      commandResult
    };
  });

  return { results, commands };
}

function printReport(report) {
  console.log("# DevFlow Capability Evaluation Report");
  console.log("");
  console.log("> Boundary: verifies local capability contracts on runtime target files and evidence commands only; it does not benchmark model quality, token, latency, cost, or live host loading. Scenario prose files are not used as evidence.");
  console.log("");
  console.log("## Scenario results");

  for (const result of report.results) {
    console.log("");
    console.log(`### ${result.status} — ${result.id}`);
    console.log(`- Scenario label: ${result.scenario}`);
    console.log(`- Expected route: ${result.expectedRoute}`);
    console.log(`- Layers: ${result.layers.join(", ") || "missing"}`);
    console.log(`- Evidence command: \`npm run ${result.command}\``);
    console.log(`- Reproduce: \`npm run ${result.command}\``);

    if (result.commandResult) {
      console.log(`- Command exit: ${result.commandResult.status}`);
      console.log(`- Command output: ${summarize(result.commandResult.output)}`);
    }

    if (result.issues.length > 0) {
      console.log("- Gaps:");
      for (const issue of result.issues) {
        console.log(`  - ${issue}`);
      }
    } else {
      console.log("- Gaps: none");
    }
  }

  console.log("");
  console.log("## Layer coverage");
  for (const layer of architectureLayers) {
    const covered = report.results.filter((result) => result.layers.includes(layer));
    const passed = covered.filter((result) => result.status === "PASS");
    console.log(`- ${layer}: ${passed.length}/${covered.length} PASS`);
  }

  const failures = report.results.filter((result) => result.status !== "PASS");
  console.log("");
  console.log("## Gaps");
  if (failures.length === 0) {
    console.log("- none");
  } else {
    for (const result of failures) {
      console.log(`- ${result.id}: ${result.issues.join("; ")}`);
    }
  }

  console.log("");
  console.log(`**Judgment:** ${failures.length === 0 ? "PASS" : "FAIL"}`);
}

function createValidEntry(overrides = {}) {
  return {
    id: "valid-entry",
    scenario: "label without markdown heading dependency",
    layers: ["Harness/Validation"],
    expectedRoute: "Fast",
    command: "alpha",
    fileChecks: [{ path: "AGENTS.md", includes: ["Route: Fast", "keep proof"] }],
    commandEvidence: ["alpha passed"],
    ...overrides
  };
}

function selfTest() {
  const virtualFiles = new Map([
    ["AGENTS.md", "Route: Fast\nkeep proof\nbad-marker-X\n"],
    ["runtime/owner.md", "Route: Fast\nreal owner contract\n"],
    [forbiddenScenarioFile, "scenario prose wording that must be ignored by capability evaluation"]
  ]);
  const readTarget = (rel) => {
    if (!virtualFiles.has(rel)) throw new Error(`ENOENT: ${rel}`);
    return virtualFiles.get(rel);
  };
  const scripts = { alpha: "node alpha.js", beta: "node beta.js" };
  const callCount = new Map();
  const successRunner = (command) => {
    callCount.set(command, (callCount.get(command) || 0) + 1);
    return { status: 0, output: `${command} passed`, error: null };
  };
  const runEval = (entries, runCommand = successRunner) =>
    evaluate({ entries, scripts, readTarget, runCommand });

  const success = runEval([createValidEntry(), createValidEntry({ id: "shared-command-entry" })]);
  assert(success.results.every((result) => result.status === "PASS"), "Self-test expected valid entries to pass even with non-heading scenario label");
  assert(callCount.get("alpha") === 1, "Self-test expected duplicate command execution to be cached");

  const missingField = runEval([createValidEntry({ fileChecks: [] })]);
  assert(missingField.results[0].status === "FAIL", "Self-test expected empty fileChecks to fail");

  const missingInclude = runEval([createValidEntry({ fileChecks: [{ path: "AGENTS.md", includes: ["absent-contract-phrase"] }] })]);
  assert(missingInclude.results[0].status === "FAIL" && missingInclude.results[0].issues.some((i) => i.includes("missing file evidence")), "Self-test expected absent includes to fail");

  const presentExclude = runEval([createValidEntry({ fileChecks: [{ path: "AGENTS.md", excludes: ["bad-marker-X"] }] })]);
  assert(presentExclude.results[0].status === "FAIL" && presentExclude.results[0].issues.some((i) => i.includes("forbidden file content")), "Self-test expected present excludes to fail");

  const forbiddenTarget = runEval([createValidEntry({ fileChecks: [{ path: forbiddenScenarioFile, includes: ["scenario prose"] }] })]);
  assert(forbiddenTarget.results[0].status === "FAIL" && forbiddenTarget.results[0].issues.some((i) => i.includes("path not allowed in fileChecks")), "Self-test expected scenario prose file target to be rejected");

  const missingTargetFile = runEval([createValidEntry({ fileChecks: [{ path: "does/not/exist.md", includes: ["x"] }] })]);
  assert(missingTargetFile.results[0].status === "FAIL" && missingTargetFile.results[0].issues.some((i) => i.includes("unreadable")), "Self-test expected unreadable target to fail");

  const traversalTarget = runEval([createValidEntry({ fileChecks: [{ path: "../outside.md", includes: ["x"] }] })]);
  assert(traversalTarget.results[0].status === "FAIL", "Self-test expected parent-traversal fileChecks path to be rejected");

  const failedCommand = runEval([createValidEntry()], () => ({ status: 7, output: "alpha exploded", error: null }));
  assert(failedCommand.results[0].status === "FAIL", "Self-test expected command failure to fail");

  const duplicateId = runEval([createValidEntry(), createValidEntry()]);
  assert(duplicateId.results.every((result) => result.status === "FAIL"), "Self-test expected duplicate IDs to fail");

  // Decoupling proof: rewriting the scenario prose file must not change any entry result.
  virtualFiles.set(forbiddenScenarioFile, "");
  const afterProseRewrite = runEval([createValidEntry()]);
  assert(afterProseRewrite.results[0].status === "PASS", "Self-test expected scenario prose changes to have zero effect on capability results");

  console.log("DevFlow capability evaluation self-test passed");
  console.log("Checked fileChecks includes/excludes, forbidden scenario-prose target guard, decoupling from scenario prose, missing fields, command failure, duplicate IDs, and command de-duplication");
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    selfTest();
    return 0;
  }

  const entries = JSON.parse(read(manifestRel));
  assert(Array.isArray(entries), `${manifestRel} must contain a JSON array`);
  const packageJson = JSON.parse(read(packageRel));
  const report = evaluate({
    entries,
    scripts: packageJson.scripts || {}
  });
  printReport(report);
  return report.results.every((result) => result.status === "PASS") ? 0 : 1;
}

module.exports = { evaluate, validateEntry, selfTest };

try {
  if (require.main === module) process.exitCode = main();
} catch (error) {
  console.log("# DevFlow Capability Evaluation Report");
  console.log("");
  console.log("> Boundary: verifies local capability contracts on runtime target files and evidence commands only; it does not benchmark model quality, token, latency, cost, or live host loading.");
  console.log("");
  console.log("## Blocked");
  console.log(`- ${error.message}`);
  console.log("");
  console.log("**Judgment:** BLOCKED");
  process.exitCode = 1;
}
