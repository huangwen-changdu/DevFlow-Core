# 交付报告：委托/派发任务入口

任务：DevFlow-Core 增加 `Direct` / `Dispatched` 双入口（派发工单即 approved scope）。
提交：`5b3a67a`。范围：仅本 worktree，未 push、未改版本、未同步其他仓库。

## 实现的契约

- `Dispatched` = 协调者（MOSS/Orca dispatcher）工单；工单的授权范围、排除、验收与证据即 contract，不需要本会话内 Brainstorm/Spec/Plan 审批或 A/B/C。
- 路线固定为 `Sense -> Cut -> (仅多步时 Plan) -> Build -> Prove -> Record`；Cut/Prove/Record 不省，proof tier 与 Fast Small-fix 机械门不降。
- 未决/缺授权/受保护面未授权/scope drift/`CUT_REDUCE`/`CUT_REUSE`/`CUT_BLOCKED`/`BUILD_BLOCKED`/Proof FAIL/BLOCKED → 事实+影响+选项+所需决定回 dispatcher，不直接问 owner。
- 只读工单不改文件；`Direct` 直连会话的 STOP 语义不变（`CUT_REDUCE`/`CUT_REUSE` 仍停在用户）。工单字段、回报格式、边界写在按需加载参考里。

## 入口措辞位置

- `AGENTS.md:5-7`（`## Entries`：两入口、Dispatched 路线、回 dispatcher、只读不改）
- `skills/devflow-core/SKILL.md:18`、`:71-73`（`Entry:` 证据字段、`### Dispatched Entry`）、`:121`（CUT 停点转 dispatcher）
- `skills/devflow-core/references/core-methods.md:27`（能力表）、`:86-97`（Method 2B）
- `skills/devflow-core/references/dispatched-work.md`（新参考：工单字段、路线、回报触发、交付格式、边界）
- `skills/devflow-core/references/depth-ledger.md:35`（上游已批准范围可直接 Cut/Build；未决仍阻断并回报）
- `skills/devflow-cut/SKILL.md:16`、`:190`
- `skills/skill-call-diagram.md:18`、`:50`、`:59`

## 宿主 / 镜像 / 校验

- 宿主入口全部同步：`CLAUDE.md:11`、`.claude/commands/devflow-core.md:9`、`.github/copilot-instructions.md:5`、`.github/instructions/devflow.instructions.md:9`、`.github/prompts/devflow.prompt.md:10`、`.codebuddy/rules/devflow-core/RULE.mdc:13`、`commands/devflow.toml:6`、`hooks/devflow-session-start.js:38`、`dsh/agent-presets/devflow-2/agent.cordis.yml:103`。
- 镜像：`plugins/devflow/skills/**`、`dsh/plugins/dsh-devflow/assets/**` 由 `Copy-Item` 与 `sync-assets.js` 生成，逐字节一致；两个安装器清单已加 `dispatched-work.md`。
- 校验器新增（不改弱既有断言）：`scripts/validate-devflow.js`（文件清单 + `assertMirrorTree` 覆盖的新参考、工单五字段、回报触发、只读、Cut/Prove/Record、tier 不降、全部入口与预设的措辞断言）、`scripts/validate-host-adapters.js`（8 适配器新增 `dispatched` 能力）、`scripts/validate-route-consistency.js`（AGENTS/core/图新增 Dispatched 成功边）。

## 验证

`npm run verify:all` → EXIT=0，20 项链式全 PASS（含新增断言、host 8 适配、route 三表面 Dispatched 边、install/user、capability:eval、budget）。`AGENTS.md` 8185/8192 字节；`devflow-core/SKILL.md` 15357/15360。`git status` 干净。

## 未做 / 待决

- README.md（用户文档）未改；`route:verify` 对 README 仍只查原有边，因此 README 不会因缺少 Dispatched 条目报错。
- 未 bump 版本 / 未发布 / 未同步 KOC 五项目、MOSS 配置、Orca 注册（按边界留给派发方）。
- 预算余量极窄：AGENTS 7 字节、core SKILL 3 字节；下一次改动需先腾位（经验：先压历史冗句，不要加断言）。
- 需求台账已记 2026-12-16 行；无缺陷修复，未写 hotfix 行。
