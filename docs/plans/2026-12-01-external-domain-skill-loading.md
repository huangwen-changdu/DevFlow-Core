# 解耦流程状态机与外部领域技能加载计划

Status: done
Execution mode: sequential
Landed: 2026-12-01 · `npm run verify:all` 20 项通过，Build 兜底规则缺失用例按预期退出 1，六个用户目录 `--check` 通过
Goal: 将排他性按序加载收窄至 devflow-* 流程节点，放开非 devflow-* 外部专业/领域技能在 Spec、Cut、Plan、Build 各阶段的匹配即加载与 Build 未声明兜底加载，且豁免业务文件读取预算。
Not doing: 不改变 devflow-* 生命周期状态机、A/B/C 审批门或 Prove 验证门；不新增独立技能、脚本或运行时依赖；不让外部技能改变生命周期路由或扩大 Cut 批准范围。
Cut: 做 AGENTS.md、devflow-core、devflow-spec、devflow-cut、devflow-plan、devflow-build、skill-call-diagram 与校验器的外部领域技能加载解耦及副本同步 | 不做 不改变 devflow-* 生命周期状态机、A/B/C 审批门或 Prove 验证门；不新增独立技能、脚本或运行时依赖；不让外部技能改变生命周期路由或扩大 Cut 批准范围 | 复用 既有 Skill Discovery、External Skills 头部载体、执行回执与 validate-devflow 断言框架 | 验证 `npm run verify:all` 全项退出码 0 | Rejected: 新建独立外部技能调度器或删除 External Skills 头部载体均被否决，前者无必要增加新脚本，后者会破坏既有编排可见性回执与触发校验锚点。
External Skills: writing-skills; role: 校验 SKILL.md 编辑约定、15360 字节预算与触发面边界; expected evidence: 本次 SKILL.md 改动的触发面检查及 `node scripts/devflow-budget.js` PASS; return facts: 原 frontmatter 保持，阶段动作留在 SKILL.md，执行细节写入现有 references
Source: 用户 2026-12-01 确认请求（Confirmed request B 深度：解耦 DevFlow 流程状态机与外部领域 skill 加载限制）

## Recon

- `node -e "const fs=require('fs'); for (const f of ['AGENTS.md','skills/devflow-core/SKILL.md','skills/devflow-spec/SKILL.md','skills/devflow-cut/SKILL.md','skills/devflow-plan/SKILL.md','skills/devflow-build/SKILL.md']) console.log(f, Buffer.byteLength(fs.readFileSync(f,'utf8')))"` → AGENTS.md 8185、core 14974、spec 7041、cut 13085、plan 15291、build 15303，其中 AGENTS.md（上限 8192）、plan 与 build（上限 15360）需等字节就地替换。
- `node scripts/devflow-plan.js --index --query 编排可见性` → 命中 `DevFlow 执行回执`（`skills/devflow-core/references/core-methods.md`、`scripts/validate-devflow.js`、`2026-10-10-skill-orchestration-visibility.md`）。

## Baseline

- B1 流程与领域分层：AGENTS.md 与 devflow-core 明确单选加载仅限制 devflow-* 流程节点，非 devflow-* 外部专业技能匹配当前阶段工作时立即加载且豁免业务文件读取预算 → `node scripts/validate-devflow.js` 与 `node scripts/devflow-budget.js` 通过
- B2 设计与计划前置加载：devflow-spec、devflow-cut、devflow-plan 规定在定方案与写计划任务前，对匹配的外部专业技能直接调用技能工具加载其规范并写入计划头部 External Skills → `npm run trigger:verify` 与 `npm run plan:verify` 通过
- B3 实施阶段兜底加载：devflow-build 与 skill-call-diagram 规定 Build 除加载已声明 External Skills 外，对任务技术栈匹配但计划未声明的外部领域技能主动补充加载（不突破 Cut 范围） → `npm run verify:all` 全项通过

## Coverage

| B | Tasks |
|---|---|
| B1 | 1, 3 |
| B2 | 2, 3 |
| B3 | 2, 3 |

## Tasks

Task: 解耦 AGENTS.md 与 devflow-core 的流程节点单选限制及读取预算豁免
Files:
- Modify: AGENTS.md | `## Skills and Fallback` | 明确仅 devflow-* 生命周期引用受 Core 单选约束，匹配的外部领域技能在 Spec/Cut/Plan/Build 阶段按需加载并保持 ≤8192 字节
- Modify: skills/devflow-core/SKILL.md | `## Context Map` | 要求在当前阶段工作涉及匹配外部专业技能领域时立即加载而非仅做文本记录
- Modify: skills/devflow-core/references/core-methods.md | `## Method 1: Context Map` | 明确加载 devflow-* 技能引用与匹配的外部专业技能不计入业务文件读取预算（Reads before Change）
Change: 替换 `AGENTS.md`、`skills/devflow-core/SKILL.md` 与 `skills/devflow-core/references/core-methods.md` 中关于生命周期引用加载与外部专业技能发现的措辞，增加非 `devflow-*` 外部技能跨阶段匹配即加载及读取预算豁免规则，同时精简 `AGENTS.md` 等量冗余词以保持 ≤8192 字节。
Acceptance: `AGENTS.md` 字节数 ≤8192，声明单选约束仅限 `devflow-*` 且外部专业技能豁免业务文件读取预算。
Verify: `node scripts/devflow-budget.js && node scripts/validate-devflow.js` returns expected PASS with exit code 0.
Not doing: 不改变 devflow-* 生命周期状态机、A/B/C 审批门或 Prove 验证门。

Task: 补齐 Spec、Cut、Plan 前置加载与 Build 未声明外部领域技能兜底加载契约
Files:
- Modify: skills/devflow-spec/SKILL.md | `## Process` | 要求在方案对比前加载匹配的外部专业/领域技能以指导设计契约
- Modify: skills/devflow-cut/SKILL.md | `## Minimal Solution Ladder` | 明确匹配的外部专业技能在 Spec/Cut/Plan/Build 阶段按需即加载并保留既有 External Skills 交接锚点
- Modify: skills/devflow-plan/SKILL.md | `## Required Plan Header` | 要求写计划任务前先加载匹配或继承的外部专业技能以合入验收标准（保持 ≤15360 字节与既有触发锚点）
- Modify: skills/devflow-plan/references/plan-methods.md | `## Execution Handoff` | 补充 Plan 阶段前置加载与 Build 阶段对未声明匹配领域技能的兜底加载说明
- Modify: commands/devflow-plan.toml | `# Keep the plan header in English` | 在计划头部模板补齐 External Skills 行并说明前置加载外部专业技能
- Modify: skills/devflow-build/SKILL.md | `## Direct Execution` | 要求加载已声明 External Skills 及任务文件/技术栈匹配但计划未声明的外部领域技能（保持 ≤15360 字节）
- Modify: skills/devflow-build/references/build-methods.md | `## Quality Gates Before Handoff` | 补充未声明但匹配任务技术栈的外部领域技能主动加载与回执记录规则
- Modify: skills/skill-call-diagram.md | `## Short Rules` | 更新 External Skills 跨 Spec/Cut/Plan/Build 匹配即加载与 Build 兜底加载说明
Change: 在 `skills/devflow-spec/SKILL.md`、`skills/devflow-cut/SKILL.md`、`skills/devflow-plan/SKILL.md`、`skills/devflow-plan/references/plan-methods.md`、`commands/devflow-plan.toml`、`skills/devflow-build/SKILL.md`、`skills/devflow-build/references/build-methods.md` 与 `skills/skill-call-diagram.md` 中增加外部领域技能在 Spec/Cut/Plan 阶段前置加载及 Build 阶段对计划漏写技能按任务技术栈兜底加载的规则，保留 `validate-skill-triggers.js` 所需的既有锚点短语并控制 `SKILL.md` 字节预算在 15360 以内。
Acceptance: Spec、Cut、Plan、Build 与调用图均包含外部领域技能前置加载与 Build 兜底加载规则，全部 `SKILL.md` 字节数 ≤15360。
Verify: `node scripts/devflow-budget.js && npm run trigger:verify && npm run plan:verify` returns expected PASS with exit code 0.
Not doing: 不让外部技能改变生命周期路由或扩大 Cut 批准范围。

Task: 补充校验器正反例断言并同步插件镜像与用户级运行时副本
Files:
- Modify: scripts/validate-devflow.js | `function assertCapabilityContract` | 增加外部专业技能跨阶段加载、读取预算豁免与 Build 未声明兜底加载的锚点断言
- Modify: scripts/validate-skill-triggers.js | `external skill result continuity` | 验证外部技能从前置加载到 Build/Prove 的连续性断言通过
- Modify: docs/features/INDEX.md | `## 索引` | 更新 DevFlow 执行回执/生命周期路由功能行说明以反映外部技能跨阶段加载
Change: 在 `scripts/validate-devflow.js` 的 `assertCapabilityContract` 中增加对 `core-methods.md` 读取预算豁免、`devflow-spec`/`devflow-plan` 前置加载与 `devflow-build` 未声明领域技能兜底加载的断言，运行插件资产同步脚本同步 `plugins/devflow`、`dsh/plugins/dsh-devflow` 与六个用户级 home 并执行全量校验矩阵。
Acceptance: 正向全量校验 `npm run verify:all` 20 项全部通过，删除新增断言锚点时 `npm test` 非零退出拦截。
Verify: `npm run verify:all` returns expected PASS with exit code 0.
Not doing: 不新增独立技能、脚本或运行时依赖。

## Progress

| # | Task | Status | Evidence |
|---|---|---|---|
| 1 | 解耦 AGENTS.md 与 devflow-core 的流程节点单选限制及读取预算豁免 | done | `node scripts/devflow-budget.js` 和 `node scripts/validate-devflow.js` 均退出 0，项目文件读取仍计入预算 |
| 2 | 补齐 Spec、Cut、Plan 前置加载与 Build 未声明外部领域技能兜底加载契约 | done | `node scripts/devflow-budget.js`、`npm run trigger:verify`、`npm run plan:verify` 均退出 0。已应用 `writing-skills` 的触发面检查，保留原 frontmatter，并将操作细节放在现有 references |
| 3 | 补充校验器正反例断言并同步插件镜像与用户级运行时副本 | done | `npm run verify:all` 20 项通过。内存中替换 Build 兜底规则时校验器按预期退出 1。Codex 和 DSH 副本验证通过，六个用户目录 `--check` 通过。宿主手动加载两个 .NET 技能正文成功，尚无真实 .NET 项目端到端记录 |
