"use strict";

// Checks delivery receipt contracts (completion / confirmation / learn) on real message text.
// Exit codes: 0 contract PASS, 1 contract FAIL, 2 usage or input error.

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const MODES = ["completion", "confirmation", "learn"];
const PLACEHOLDER_WORDS = new Set(["none", "n/a", "tbd", "todo", "ok", "pass"]);

function usage() {
  console.log("Usage: node scripts/devflow-receipt.js [--mode completion|confirmation|learn|auto] [file] [--json] [--self-test]");
  console.log("Checks required fields and evidence markers in delivery receipt text (file or stdin).");
  console.log("Modes: completion (Command/Result/Judgment), confirmation (Confirmed request + A/B/C), learn (Learning closure).");
  console.log("Exit codes: 0 PASS, 1 contract FAIL, 2 invalid arguments or unreadable input.");
}

function isPlaceholder(value) {
  const t = value.trim().toLowerCase();
  return t.length < 3 || PLACEHOLDER_WORDS.has(t);
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Returns trimmed non-empty field value from a `Field: value` or `- Field: value` line, or null. */
function fieldValue(body, name) {
  const re = new RegExp("^[ \\t>*-]*(?:\\*\\*)?" + escapeRegExp(name) + "(?:\\*\\*)?[ \\t]*[:：][ \\t]*([^\\r\\n]*)$", "m");
  const match = body.match(re);
  return match ? match[1].replace(/\*/g, "").trim() : null;
}

function hasField(body, name, requireNonPlaceholder) {
  const value = fieldValue(body, name);
  if (value === null || value.length === 0) return false;
  return requireNonPlaceholder ? !isPlaceholder(value) : true;
}

/** Extracts `Judgment: PASS` (allowing bold or trailing note, rejecting option lists like PASS / FAIL). */
function judgmentValue(body) {
  const re = /^[ \t>*-]*(?:\*\*)?Judgment(?:\*\*)?[ \t]*[:：][ \t]*(?:\*\*)?([^\r\n]+)$/m;
  const match = body.match(re);
  if (!match) return null;
  const raw = match[1].replace(/\*/g, "").trim();
  if (/[\/|]/.test(raw)) return null;
  const word = raw.split(/[\s（(，,·—-]/)[0];
  return ["PASS", "FAIL", "BLOCKED"].includes(word) ? word : null;
}

function hasAdversarialField(body) {
  const re = /^[ \t>*-]*(?:\*\*)?(?:Adversarial review|对抗审查)(?:\*\*)?[ \t]*[:：][ \t]*(\S[^\r\n]*)$/m;
  const match = body.match(re);
  return Boolean(match && match[1].replace(/\*/g, "").trim().length >= 2);
}

function hasAbcOptions(body) {
  if (/A\s*\/\s*B\s*\/\s*C/.test(body)) return true;
  const hasOption = (letter) => new RegExp("(?:^|\\n)\\s*(?:[-*]\\s*)?(?:\\*\\*)?" + letter + "(?:\\*\\*)?(?:[：:（(\\s]|$)", "m").test(body);
  return hasOption("A") && hasOption("B") && hasOption("C");
}

function checkCompletion(body) {
  const missing = [];
  if (!hasField(body, "Command", false)) missing.push("Command");
  if (!hasField(body, "Result", false)) missing.push("Result");
  const judgment = judgmentValue(body);
  if (!judgment) {
    missing.push("Judgment");
    return { mode: "completion", ok: false, missing };
  }
  if (judgment === "PASS") {
    if (fieldValue(body, "Command") !== null && isPlaceholder(fieldValue(body, "Command") || "")) missing.push("Command evidence");
    if (fieldValue(body, "Result") !== null && isPlaceholder(fieldValue(body, "Result") || "")) missing.push("Result evidence");
    if (!hasAdversarialField(body)) missing.push("Adversarial review");
  }
  return { mode: "completion", ok: missing.length === 0, missing };
}

function checkConfirmation(body) {
  const missing = [];
  if (!/^[ \t>*-]*(?:\*\*)?Confirmed request(?:\*\*)?[ \t]*[:：]/m.test(body)) missing.push("Confirmed request");
  for (const name of ["Goal", "Scope", "Acceptance", "Required behaviors"]) {
    if (!hasField(body, name, false)) missing.push(name);
  }
  if (!/^[ \t>*-]*(?:\*\*)?Status(?:\*\*)?[ \t]*[:：][ \t]*(?:\*\*)?clarified\b/m.test(body)) {
    missing.push("Status: clarified");
  }
  if (!hasAbcOptions(body)) missing.push("A/B/C options");
  return { mode: "confirmation", ok: missing.length === 0, missing };
}

function checkLearn(body) {
  const missing = [];
  if (!/^[ \t>*-]*(?:\*\*)?Learning closure(?:\*\*)?[ \t]*[:：]/m.test(body)) missing.push("Learning closure");
  for (const name of ["Learning signal", "Review result", "New sediment", "Next intercept"]) {
    if (!hasField(body, name, false)) missing.push(name);
  }
  return { mode: "learn", ok: missing.length === 0, missing };
}

function inferMode(body) {
  if (/Judgment[ \t]*[:：]/.test(body)) return "completion";
  if (/Confirmed request[ \t]*[:：]/.test(body)) return "confirmation";
  if (/Learning closure[ \t]*[:：]/.test(body)) return "learn";
  return null;
}

function validateReceipt(body, mode) {
  const text = String(body || "");
  const resolved = mode && mode !== "auto" ? mode : inferMode(text);
  if (!MODES.includes(resolved)) return { mode: resolved || "unknown", ok: false, missing: ["mode"] };
  if (resolved === "completion") return checkCompletion(text);
  if (resolved === "confirmation") return checkConfirmation(text);
  return checkLearn(text);
}

function selfTest() {
  const validCompletion = [
    "Command: npm test",
    "Result: exit 0, 21 checks passed",
    "Adversarial review: strongest challenge addressed with replay evidence",
    "Judgment: PASS"
  ].join("\n");
  const validConfirmation = [
    "Confirmed request:",
    "- Goal: export visible CSV rows",
    "- Scope: src/results.js export function",
    "- Acceptance: filtered CSV matches visible columns",
    "- Required behaviors: B1 filter rows, B2 visible columns",
    "- Status: clarified",
    "Choose A, B, or C (A/B/C depth gate):",
    "- A: Spec + Plan",
    "- B: Plan only",
    "- C: Cut C"
  ].join("\n");
  const validLearn = [
    "Learning closure:",
    "- Learning signal: PASS review",
    "- Review result: no useful record",
    "- New sediment: none",
    "- Next intercept: next time run the named checker"
  ].join("\n");

  for (const [mode, body] of [["completion", validCompletion], ["confirmation", validConfirmation], ["learn", validLearn]]) {
    const r = validateReceipt(body, mode);
    if (!r.ok) throw new Error(`Self-test expected valid ${mode} to pass, missing: ${r.missing.join(", ")}`);
  }

  // Negative: PASS missing evidence or placeholder command, illegal judgment, template option judgment.
  const negCompletion = [
    [validCompletion.replace("Adversarial review: strongest challenge addressed with replay evidence\n", ""), "Adversarial review"],
    [validCompletion.replace("Command: npm test", "Command: none"), "Command evidence"],
    [validCompletion.replace("Result: exit 0, 21 checks passed", "Result: ok"), "Result evidence"],
    [validCompletion.replace("Judgment: PASS", "Judgment: MAYBE"), "Judgment"],
    [validCompletion.replace("Judgment: PASS", "Judgment: PASS / FAIL / BLOCKED"), "Judgment"]
  ];
  for (const [body, expected] of negCompletion) {
    const r = validateReceipt(body, "completion");
    if (r.ok || !r.missing.includes(expected)) throw new Error(`Self-test expected completion failure naming ${expected}, got ${JSON.stringify(r)}`);
  }

  const negConf = [
    validConfirmation.replace(/\n- Required behaviors:[^\r\n]*/, ""),
    validConfirmation.replace("- Status: clarified", "- Status: draft"),
    validConfirmation.replace(/\nChoose A[\s\S]*$/, "")
  ];
  if (negConf.some((body) => validateReceipt(body, "confirmation").ok)) {
    throw new Error("Self-test expected incomplete confirmation samples to fail");
  }

  const negLearn = validLearn.replace(/\n- Next intercept:[^\r\n]*/, "");
  const emptyLineCmd = validCompletion.replace("Command: npm test", "Command:") + "\nResult: second line should not be captured";
  if (validateReceipt(emptyLineCmd, "completion").ok) throw new Error("Self-test must not capture the next line as an empty field value");
  if (validateReceipt(negLearn, "learn").ok) throw new Error("Self-test expected learn without Next intercept to fail");

  // CLI round-trip via spawnSync (stdin, file, --json, exit codes 0/1/2, auto mode).
  const scriptPath = path.join(__dirname, "devflow-receipt.js");
  const runCli = (args, input) => spawnSync(process.execPath, [scriptPath, ...args], { input: input || "", encoding: "utf8" });
  const passCli = runCli(["--mode", "completion", "--json"], validCompletion);
  if (passCli.status !== 0 || JSON.parse(passCli.stdout).judgment !== "PASS") throw new Error("Self-test expected CLI PASS exit 0");
  const autoCli = runCli([], validCompletion);
  if (autoCli.status !== 0) throw new Error("Self-test expected auto mode to infer completion from Judgment");
  const failCli = runCli(["--mode", "completion"], validCompletion.replace("Command: npm test\n", ""));
  if (failCli.status !== 1 || !failCli.stdout.includes("Command")) throw new Error("Self-test expected CLI FAIL exit 1 naming missing field");
  if (runCli(["--mode", "bogus"], "x").status !== 2) throw new Error("Self-test expected invalid --mode to exit 2");
  if (runCli(["/nonexistent-devflow-receipt-file.txt"], "").status !== 2) throw new Error("Self-test expected missing file to exit 2");
  if (runCli([], "plain prose without any receipt marker").status !== 2) throw new Error("Self-test expected uninferable auto mode to exit 2");

  const tmpFile = path.join(require("node:os").tmpdir(), `devflow-receipt-selftest-${process.pid}.txt`);
  try {
    fs.writeFileSync(tmpFile, validLearn, "utf8");
    if (runCli(["--mode", "learn", tmpFile]).status !== 0) throw new Error("Self-test expected file input to pass");
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }

  console.log("DevFlow receipt self-test passed");
  console.log("Checked completion, confirmation, and learn modes, placeholder and template-judgment rejection, auto inference, and CLI exit codes 0/1/2");
}

function main(argv) {
  const args = argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    usage();
    return 0;
  }
  if (args.includes("--self-test")) {
    selfTest();
    return 0;
  }

  let mode = "auto";
  let file = null;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--json") continue;
    if (arg === "--mode") {
      mode = args[++i];
      if (!mode) {
        console.error("--mode requires a value");
        return 2;
      }
      continue;
    }
    if (arg.startsWith("-")) {
      console.error(`Unknown flag: ${arg}`);
      return 2;
    }
    if (file !== null) {
      console.error(`Unexpected extra argument: ${arg}`);
      return 2;
    }
    file = arg;
  }
  if (mode !== "auto" && !MODES.includes(mode)) {
    console.error(`Invalid --mode: ${mode} (expected completion, confirmation, learn, or auto)`);
    return 2;
  }

  let body;
  try {
    body = file ? fs.readFileSync(path.resolve(file), "utf8") : fs.readFileSync(0, "utf8");
  } catch (error) {
    console.error(`Cannot read input: ${error.message}`);
    return 2;
  }

  const resolved = mode === "auto" ? inferMode(body) : mode;
  if (!resolved) {
    console.error("Cannot infer receipt mode from text; pass --mode explicitly");
    return 2;
  }

  const result = validateReceipt(body, resolved);
  const judgment = result.ok ? "PASS" : "FAIL";
  if (args.includes("--json")) {
    console.log(JSON.stringify({ checker: "receipt", mode: result.mode, ok: result.ok, missing: result.missing, judgment }));
  } else {
    console.log(`Receipt check (${result.mode})`);
    if (result.missing.length) console.log(`Missing: ${result.missing.join(", ")}`);
    console.log(`Judgment: ${judgment}`);
  }
  return result.ok ? 0 : 1;
}

module.exports = { validateReceipt, selfTest };

if (require.main === module) {
  process.exitCode = main(process.argv);
}
