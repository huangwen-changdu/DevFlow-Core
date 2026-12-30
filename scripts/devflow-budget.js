const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

// 预算门禁：保护 DevFlow 自身的 context engineering——skill 主体膨胀会侵蚀"渐进式上下文"卖点。
// 单 skill 上限取现状最大 UTF-8 字节 14,715（devflow-project-knowledge/SKILL.md）向上取整到 15 KiB；
// 总量上限给现状 131,874（SKILL.md 主体合计）留约 2.1 倍余量，防整体失控。
const MAX_SKILL_BYTES = 15 * 1024;
const MAX_TOTAL_BYTES = 280000;

// --entry 固定文件口径：4 个入口核心文件须 < 31,500 B；加 Brainstorm 两文件共 6 个须 < 58,000 B。
const ENTRY_CORE_FILES = [
  "AGENTS.md",
  "skills/devflow-core/SKILL.md",
  "skills/devflow-core/references/core-methods.md",
  "skills/devflow-core/references/depth-ledger.md"
];
const ENTRY_BRAINSTORM_FILES = [
  "skills/devflow-brainstorm/SKILL.md",
  "skills/devflow-brainstorm/references/interview-discipline.md"
];
const MAX_ENTRY_CORE_BYTES = 31500;
const MAX_ENTRY_BRAINSTORM_BYTES = 58000;

function usage() {
  console.log("Usage: node scripts/devflow-budget.js [--json] [--entry] [--self-test]");
  console.log("Checks the skill context budget: each SKILL.md body byte limit and the skills/ total byte budget.");
  console.log("  --entry   report the fixed 4-file core-entry set, 6-file set with Brainstorm, and hook SessionStart injection bytes");
}

/** Measures UTF-8 bytes on disk for a list of repo-relative files. */
function measureFiles(root, rels) {
  return rels.map((rel) => {
    const full = path.join(root, rel);
    return { rel, bytes: fs.existsSync(full) ? fs.statSync(full).size : 0 };
  });
}

/** Collect SKILL.md byte sizes under root/skills, one entry per skill directory. */
function scan(root) {
  const skillsDir = path.join(root, "skills");
  if (!fs.existsSync(skillsDir)) return [];

  const rels = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join("skills", entry.name, "SKILL.md").replaceAll("\\", "/"));

  return measureFiles(root, rels).filter((item) => item.bytes > 0);
}

/** Runs the SessionStart hook in root and measures additionalContext UTF-8 bytes without observing state. */
function measureHookInjection(root) {
  const hook = path.join(root, "hooks", "devflow-session-start.js");
  if (!fs.existsSync(hook)) return { bytes: 0, present: false };
  const result = spawnSync(process.execPath, [hook], {
    cwd: root,
    env: { ...process.env, DEVFLOW_OBSERVE: "0" },
    encoding: "utf8"
  });
  if (result.status !== 0) throw new Error(`SessionStart hook failed (exit ${result.status}): ${result.stderr || ""}`);
  const parsed = JSON.parse(result.stdout);
  const context = parsed?.hookSpecificOutput?.additionalContext || "";
  return { bytes: Buffer.byteLength(context, "utf8"), present: true };
}

function collectEntry(root) {
  const coreFiles = measureFiles(root, ENTRY_CORE_FILES);
  const brainstormFiles = measureFiles(root, ENTRY_BRAINSTORM_FILES);
  const coreBytes = coreFiles.reduce((sum, f) => sum + f.bytes, 0);
  const withBrainstormBytes = coreBytes + brainstormFiles.reduce((sum, f) => sum + f.bytes, 0);
  const hook = measureHookInjection(root);
  const overCore = coreBytes >= MAX_ENTRY_CORE_BYTES;
  const overBrainstorm = withBrainstormBytes >= MAX_ENTRY_BRAINSTORM_BYTES;
  return {
    checker: "budget-entry",
    coreEntry: { files: coreFiles, bytes: coreBytes, mustBeBelow: MAX_ENTRY_CORE_BYTES },
    entryPlusBrainstorm: { files: [...coreFiles, ...brainstormFiles], bytes: withBrainstormBytes, mustBeBelow: MAX_ENTRY_BRAINSTORM_BYTES },
    hookInjection: hook,
    overCore,
    overBrainstorm,
    judgment: !overCore && !overBrainstorm ? "PASS" : "FAIL"
  };
}

function entryReport(root, json) {
  const result = collectEntry(root);
  if (json) {
    console.log(JSON.stringify(result));
    return result.judgment === "PASS" ? 0 : 1;
  }
  console.log(`Entry core files (${result.coreEntry.files.length}):`);
  for (const file of result.coreEntry.files) console.log(`  ${file.bytes}  ${file.rel}`);
  console.log(`Entry core subtotal: ${result.coreEntry.bytes} (must be < ${MAX_ENTRY_CORE_BYTES})`);
  console.log(`Entry + brainstorm files (${result.entryPlusBrainstorm.files.length}):`);
  for (const file of result.entryPlusBrainstorm.files) console.log(`  ${file.bytes}  ${file.rel}`);
  console.log(`Entry + brainstorm subtotal: ${result.entryPlusBrainstorm.bytes} (must be < ${MAX_ENTRY_BRAINSTORM_BYTES})`);
  console.log(`Hook SessionStart injection: ${result.hookInjection.bytes} bytes (additionalContext only, separate from files)`);
  console.log(`Judgment: ${result.judgment}`);
  return result.judgment === "PASS" ? 0 : 1;
}

function report(root, json) {
  const files = scan(root);
  const total = files.reduce((sum, file) => sum + file.bytes, 0);
  const overSkill = files.filter((file) => file.bytes > MAX_SKILL_BYTES);
  const overTotal = total > MAX_TOTAL_BYTES;
  const judgment = overSkill.length === 0 && !overTotal ? "PASS" : "FAIL";

  if (json) {
    console.log(
      JSON.stringify({
        checker: "budget",
        files,
        totalBytes: total,
        maxSkillBytes: MAX_SKILL_BYTES,
        maxTotalBytes: MAX_TOTAL_BYTES,
        overSkill: overSkill.map((file) => file.rel),
        overTotal,
        judgment
      })
    );
    return judgment === "PASS" ? 0 : 1;
  }

  for (const file of files) {
    console.log(`${file.bytes}${file.bytes > MAX_SKILL_BYTES ? " OVER" : ""}  ${file.rel}`);
  }
  console.log(`Total skills bytes: ${total} (limit ${MAX_TOTAL_BYTES})`);
  for (const file of overSkill) {
    console.log(`Over skill limit: ${file.rel} (${file.bytes} > ${MAX_SKILL_BYTES})`);
  }
  if (overTotal) console.log(`Over total limit: ${total} > ${MAX_TOTAL_BYTES}`);
  console.log(`Judgment: ${judgment}`);
  return judgment === "PASS" ? 0 : 1;
}

function writeFixture(root, rel, body) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, body, "utf8");
}

function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "devflow-budget-"));
  try {
    const overDir = path.join(tmp, "skills", "devflow-over");
    fs.mkdirSync(overDir, { recursive: true });
    fs.writeFileSync(path.join(overDir, "SKILL.md"), "x".repeat(MAX_SKILL_BYTES + 1), "utf8");

    const files = scan(tmp);
    if (files.length !== 1) throw new Error(`Self-test expected 1 skill file, found ${files.length}`);
    if (!files.some((file) => file.bytes > MAX_SKILL_BYTES)) {
      throw new Error("Self-test expected over-limit skill detection");
    }
    if (report(tmp, true) !== 1) throw new Error("Self-test expected over-limit skill to fail");

    // --entry fixture: exact file sums, 1-byte reference deltas, UTF-8 hook bytes, and ceiling failure.
    const entryRoot = path.join(tmp, "entry-fixture");
    writeFixture(entryRoot, "AGENTS.md", "a".repeat(100));
    for (const rel of ENTRY_CORE_FILES.slice(1)) writeFixture(entryRoot, rel, "b".repeat(200));
    for (const rel of ENTRY_BRAINSTORM_FILES) writeFixture(entryRoot, rel, "c".repeat(300));
    const hookBody = (text) => `process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:${JSON.stringify(text)}}}));`;
    writeFixture(entryRoot, "hooks/devflow-session-start.js", hookBody("注入"));

    const initial = collectEntry(entryRoot);
    if (initial.coreEntry.bytes !== 700 || initial.entryPlusBrainstorm.bytes !== 1300) {
      throw new Error(`Self-test entry sums wrong: ${initial.coreEntry.bytes}, ${initial.entryPlusBrainstorm.bytes}`);
    }
    if (initial.hookInjection.bytes !== Buffer.byteLength("注入", "utf8") || initial.judgment !== "PASS") {
      throw new Error("Self-test expected exact UTF-8 hook injection bytes and PASS judgment");
    }

    fs.appendFileSync(path.join(entryRoot, ENTRY_CORE_FILES[2]), "z", "utf8");
    const afterCoreRef = collectEntry(entryRoot);
    if (afterCoreRef.coreEntry.bytes !== initial.coreEntry.bytes + 1 || afterCoreRef.entryPlusBrainstorm.bytes !== initial.entryPlusBrainstorm.bytes + 1) {
      throw new Error("Self-test expected +1 byte on core reference to raise both group totals by exactly 1");
    }

    fs.appendFileSync(path.join(entryRoot, ENTRY_BRAINSTORM_FILES[1]), "z", "utf8");
    const afterBrainstormRef = collectEntry(entryRoot);
    if (afterBrainstormRef.coreEntry.bytes !== afterCoreRef.coreEntry.bytes || afterBrainstormRef.entryPlusBrainstorm.bytes !== afterCoreRef.entryPlusBrainstorm.bytes + 1) {
      throw new Error("Self-test expected +1 byte on brainstorm reference to raise only the 6-file total by 1");
    }

    writeFixture(entryRoot, "hooks/devflow-session-start.js", hookBody("注入x"));
    if (collectEntry(entryRoot).hookInjection.bytes !== initial.hookInjection.bytes + 1) {
      throw new Error("Self-test expected hook injection byte delta of +1");
    }

    writeFixture(entryRoot, "AGENTS.md", "a".repeat(MAX_ENTRY_CORE_BYTES));
    const overEntry = collectEntry(entryRoot);
    if (overEntry.judgment !== "FAIL" || entryReport(entryRoot, true) !== 1) {
      throw new Error("Self-test expected entry over-limit to return FAIL and exit code 1");
    }

    console.log("DevFlow budget self-test passed");
    console.log("Checked per-skill byte limit, total byte budget, and --entry fixed-file, hook-byte, +1 delta, and ceiling cases");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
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
const repoRoot = path.resolve(__dirname, "..");
process.exitCode = args.includes("--entry")
  ? entryReport(repoRoot, args.includes("--json"))
  : report(repoRoot, args.includes("--json"));
