const fs = require("node:fs");

const requiredGates = [
  { name: "Reuse Check", pattern: /Reuse Check/i },
  { name: "Ponytail Rung", pattern: /Ponytail Rung/i },
  { name: "Native Check", pattern: /Native Check/i },
  { name: "Overbuild Check", pattern: /Overbuild Check/i },
  { name: "Diff Check", pattern: /Diff Check/i },
  { name: "Scope Check", pattern: /Scope Check/i }
];

function usage() {
  console.log("Usage: node scripts/devflow-review.js [plan-or-diff-file] [--self-test] [--json]");
  console.log("Checks whether each of the six DevFlow anti-overengineering gates carries concrete evidence text (bare labels or placeholders fail).");
}

const placeholderEvidence = new Set(["none", "n/a", "ok", "pass"]);

/** Collects text on a gate's own line plus non-heading continuation lines that do not start another gate. */
function gateEvidence(body, gate) {
  const lines = String(body || "").split(/\r?\n/);
  const parts = [];
  for (let i = 0; i < lines.length; i++) {
    if (!gate.pattern.test(lines[i])) continue;
    parts.push(lines[i]);
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j];
      if (/^\s*#/.test(next) || requiredGates.some((other) => other.pattern.test(next))) break;
      parts.push(next);
    }
  }
  if (parts.length === 0) return "";
  const labelRe = new RegExp(gate.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig");
  return parts
    .join("\n")
    .replace(/^#{1,6}[ \t]*/gm, "")
    .replace(labelRe, " ")
    .replace(/^[ \t:：—*\-]+/gm, "")
    .trim();
}

function reviewText(body) {
  const hasEvidence = (gate) => {
    const compact = gateEvidence(body, gate).replace(/\s+/g, "");
    return compact.length >= 4 && !placeholderEvidence.has(compact.toLowerCase());
  };
  const present = requiredGates.filter(hasEvidence);
  const missing = requiredGates.filter((gate) => !hasEvidence(gate));

  return {
    present,
    missing,
    ok: missing.length === 0
  };
}

function report(body, json) {
  const result = reviewText(body);
  const judgment = result.ok ? "PASS" : "FAIL";

  if (json) {
    console.log(JSON.stringify({ checker: "review", present: result.present.map((gate) => gate.name), missing: result.missing.map((gate) => gate.name), judgment }));
    return result.ok ? 0 : 1;
  }

  console.log("DevFlow review gate report");
  console.log(`Present gates: ${result.present.map((gate) => gate.name).join(", ") || "none"}`);
  console.log(`Missing gates: ${result.missing.map((gate) => gate.name).join(", ") || "none"}`);

  if (!result.ok) {
    console.log("Judgment: FAIL");
    return 1;
  }

  console.log("Judgment: PASS");
  return 0;
}

function readInput(args) {
  const targetArg = args.find((arg) => !arg.startsWith("-"));
  if (targetArg) {
    return fs.readFileSync(targetArg, "utf8");
  }
  return fs.readFileSync(0, "utf8");
}

function selfTest() {
  const validPlan = [
    "Reuse Check: searched existing helpers",
    "Ponytail Rung: one-line/config",
    "Native Check: standard library not enough",
    "Overbuild Check: no new abstraction",
    "Diff Check: README only",
    "Scope Check: no extra features"
  ].join("\n");
  const invalidPlan = "Reuse Check: searched existing helpers";

  if (!reviewText(validPlan).ok) {
    throw new Error("Self-test expected valid plan to pass");
  }
  const invalidResult = reviewText(invalidPlan);
  if (invalidResult.ok || invalidResult.missing.length !== 5) {
    throw new Error("Self-test expected invalid plan to fail with 5 missing gates");
  }

  const emptyHeadings = requiredGates.map((gate) => `## ${gate.name}`).join("\n");
  const bareResult = reviewText(emptyHeadings);
  if (bareResult.ok || bareResult.missing.length !== 6 || bareResult.present.length !== 0) {
    throw new Error("Self-test regression review-empty-gates: six bare headings must FAIL with 6 missing and 0 present");
  }

  const placeholderBody = requiredGates
    .map((gate, index) => `${gate.name}: ${["none", "n/a", "ok", "pass", "NONE", "   "][index]}`)
    .join("\n");
  const placeholderResult = reviewText(placeholderBody);
  if (placeholderResult.ok || placeholderResult.present.length !== 0) {
    throw new Error("Self-test regression review-placeholder-gates: placeholder values must FAIL with 0 present");
  }

  const headingWithEvidence = requiredGates
    .map((gate, index) => `## ${gate.name}\nSearched scripts/check-${index}.js and found no reusable helper\n`)
    .join("\n");
  const evidenceResult = reviewText(headingWithEvidence);
  if (!evidenceResult.ok || evidenceResult.present.length !== 6) {
    throw new Error("Self-test regression review-evidence-headings: headings with concrete following evidence must PASS");
  }

  console.log("DevFlow review self-test passed");
  console.log("Checked required gate detection, missing gate reporting, bare-heading and placeholder rejection, and evidence-bearing headings");
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(0);
}

if (args.includes("--self-test")) {
  selfTest();
  process.exit(0);
}

const body = readInput(args);
process.exitCode = report(body, args.includes("--json"));
