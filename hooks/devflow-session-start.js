#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

// 本地可观测性：仅当 DEVFLOW_OBSERVE=1 时在项目根追加一行会话日志，默认关闭、无网络上报。
// 写入失败静默，绝不阻断会话注入。
const observeOnly = process.argv.includes("--observe");

// JSONL events: session start by default, or a completion event when the agent
// calls this file with --observe and DEVFLOW_EVENT=complete plus route/tier fields.
if (process.env.DEVFLOW_OBSERVE === "1") {
  try {
    const event = process.env.DEVFLOW_EVENT || "session-start";
    const number = (name) => (process.env[name] ? Number(process.env[name]) : null);
    const line = JSON.stringify({
      ts: new Date().toISOString(),
      event,
      route: process.env.DEVFLOW_ROUTE || null,
      tier: process.env.DEVFLOW_TIER || null,
      stops: number("DEVFLOW_STOPS"),
      duration_ms: number("DEVFLOW_DURATION_MS")
    });
    fs.appendFileSync(path.join(process.cwd(), ".devflow-observe.log"), `${line}\n`, "utf8");
  } catch {}
}

if (observeOnly) process.exit(0);

// Keep session injection small; skills own execution, Core owns only non-unique routing.
const context = [
  "[DevFlow Core active]",
  "Development work: follow AGENTS.md and load devflow-core (skill root `.agents/skills/` or `skills/`); load only the selected owner skill and its required reference, never all lifecycle references.",
  "Pure Q&A, lookup, verification, and investigation-only reports answer from relevant project facts. Material-risk or ambiguous changes enter Brainstorm after the risk gate; a dispatched coordinator ticket returns open decisions to the dispatcher.",
  "Defined A/B/C edges go direct on user selection; non-unique results return Core. Prove evidence before completion claims."
].join("\n");

process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: "SessionStart",
    additionalContext: context
  }
}));
