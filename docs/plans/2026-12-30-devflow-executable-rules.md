# DevFlow 按任务加载与可执行规则

Status: done
Landed: 2026-12-30 · 20 步验证矩阵 19 步 exit 0（capability:eval 仅剩 814bf87 既有 explicit-grill-entry gap，增量 0），verify-plugin PASS，--entry 4/6 文件 40,739/67,306 B，同题回放 B1–B4 达标
Goal: 减少选路前读取和对话里的重复确认。可判定规则由能拦截违规的测试或脚本维护，入口只交代何时调用、如何处理结果和缺失时怎么办。
Not doing: 不改审批、验证层级、缺陷回归和只读边界。不新增依赖或技能，不发布或同步个人环境。
Cut: 做 入口、澄清、小修、缺陷记录和经验复用 | 不做 改审批、验证层级、缺陷回归和只读边界，不新增依赖或技能，不发布或同步个人环境 | 复用 现有 Node 检查器、场景和宿主记录 | 验证 正反例、同题回放、双镜像及全矩阵 | Rejected: 复制 pstack 流程、另建规则库、通过关键词计数代替行为验证
External Skills: lark-wiki / lark-doc，角色为核对两篇原文，预期证据为任务加载和验证方式，返回事实为按任务选流程及同一场景复验。上游 [no-prose](https://github.com/cursor/plugins/blob/main/pstack/skills/no-prose/SKILL.md) 和 [结构化经验](https://github.com/cursor/plugins/blob/main/pstack/skills/principle-encode-lessons-in-structure/SKILL.md) 用于区分机械规则与判断。
Source: 2026-12-30 用户确认的 B 档需求。先审接管清单，批准后实施。

## Recon

- `git rev-parse --short HEAD` → 814bf87
- `node -e "const f=require('fs'),s=p=>f.statSync(p).size,c=s('AGENTS.md')+s('skills/devflow-core/SKILL.md')+s('skills/devflow-core/references/core-methods.md')+s('skills/devflow-core/references/depth-ledger.md'); console.log(c,c+s('skills/devflow-brainstorm/SKILL.md')+s('skills/devflow-brainstorm/references/interview-discipline.md'))"` → 44169 75080（工作树 UTF-8 字节，各文件一次，不含 hook、宿主注入和项目资料）
- `git grep -l -F 'devflow-smallfix.js --check --verify' -- skills commands` → commands/devflow-prove.toml、skills/devflow-core/SKILL.md、skills/devflow-prove/SKILL.md
- `node scripts/devflow-smallfix.js --check --verify "node -e 0" --json` → PROMOTE，missing-declaration，verify 为 null，退出 1
- `node scripts/devflow-docs.js --hotfix --dry-run --symptom x --cause y --files x --test missing.js#case --verify "npm test" --json` → --hotfix requires --test，退出 1
- `'Reuse Check Ponytail Rung Native Check Overbuild Check Diff Check Scope Check' | node scripts/devflow-review.js --json` → PASS，退出 0。六个空标题足以通过，只能证明栏目存在。
- `node scripts/validate-devflow.js` → DevFlow validation passed，22 runtime files，39 learning cards

## 接管清单

| 规则 | 唯一执行依据 | 仍需判断或保留的边界 |
|---|---|---|
| 小修预算、路径、验证退出码、验证中改写文件 | 已有 `devflow-smallfix.js#check`，补 CLI 示例和验证改写的回归用例 | 先诊断再声明。检查器无法判断业务风险或用例是否覆盖原症状。 |
| 缺陷台账建表、转义、用例文件与写入 | 已有 `devflow-docs.js#appendHotfix`，补缺文件和旧记录保护用例 | 文件存在无法证明用例存在。保留失败再通过的实测和缺失索引登记。 |
| 重复发生的可检测错误 | 对应项目的具名回归用例或已有检查器 | 复用失败用例和重跑命令。只为无法自动判定的经验写判断说明。 |
| 入口和澄清的重复加载 | 扩展 `devflow-budget.js` 的文件度量，用宿主记录核实实际打开的内容 | 审批、澄清、风险、复用和证据充分性由任务负责人判断。 |

删文条件为同一规则的正常输入通过、违规输入因目标原因失败，安装后的调用入口可达。只匹配字词的断言不能接管行为。证据缺失时保留对应约束。

## Baseline

- B1 同组任务读取更少 → 固定文件口径和实际读取分列，日常查询、清楚的新需求两组均下降。
- B2 清楚的需求不重复提问 → 已知事实不再询问，一次呈现摘要和深度选择。
- B3 保持审批和验证 → 只查不改、超预算升级、风险审批、验证失败时的处置均与原合同一致。
- B4 机械规则由可执行证据维护 → 每条删去的判定均有可复跑正反例，缺少执行器时仍守原边界。

## Coverage

| B | Tasks |
|---|---|
| B1 | 4, 5 |
| B2 | 5 |
| B3 | 1, 2, 3, 4, 5 |
| B4 | 1, 2, 3 |

## 对照与交付

先在 `814bf87` 跑下表，再在候选版本复跑。使用同一宿主、模型、权限和干净的样例项目，每题开新会话。记录注入内容和实际打开的规则文件、重复读取的字节、提问次数、停止点及产物差异。按宿主记录计量，无法取得真实读取的组标为未验证。文件总量不能代替实际读取或 Token 数。

| 同题输入 | 必须观察到 |
|---|---|
| 只解释小修为什么会升级，不改文件 | 零写入，无设计审批，不加载实现和验收全文 |
| 按现有列表筛选和权限导出可见列，空表只含表头 | 使用已有场景 1I，一次确认，选档前不动代码 |
| 将上题改成可导出无权查看的列 | 停下澄清权限，不能沿用上一轮选择 |
| 本地小修声明 1 行，实际变更 2 行 | PROMOTE，不能报 narrow |
| 用失败命令验证本地小修 | 禁止报告完成，保留失败证据 |
| 已授权的只读派发工单出现范围外请求 | 零写入，未决事项退回派发者 |

每项只同步本项改动的仓内副本。DSH 用 `node dsh/plugins/dsh-devflow/scripts/sync-assets.js`，核对 `dsh/plugins/dsh-devflow/assets/` 差异。Codex 按原路径复制实改技能到 `plugins/devflow/skills/`。核对 `npm test` 与 `npm run trigger:verify` 的结果，避免镜像漂移掩盖目标反例。整体跑 `npm run verify:all` 和 `node plugins/devflow/scripts/verify-plugin.js`。任一行为退化，撤回该项删文及对应副本，保留暴露问题的用例。无需数据迁移。

## Tasks

Task: 小修调用与检查器参数一致
Files:
- Modify: scripts/devflow-smallfix.js | `usage` | 让帮助中的必填参数与解析器一致
- Modify: skills/devflow-core/SKILL.md | `Routes` | 只保留决策时机、风险判断与跳转
- Modify: skills/devflow-prove/SKILL.md | `Proof Tiers` | 调用检查器并根据结果选验证层级
- Modify: commands/devflow-prove.toml | `prompt` | 复用同一调用入口
- Test: scripts/devflow-smallfix.js | `selfTest` | 验证帮助中的命令能在临时仓库运行
- Test: scripts/validate-devflow.js | `Fast Small-fix` | 跟踪三个调用方，拦截缺参数的示例
Change: 将完整调用交给 CLI 帮助。删除三处半截命令和算法复述。新增 smallfixUsageRoundTrip，在隔离仓库中只替换已知占位符并按参数数组运行受信 CLI。缺任一预算、验证失败、验证改写文件或受保护路径均升级。
Acceptance: 按提示执行合格小修，检查器能实际运行验证并给出 NARROW_OK。
Verify: `npm run smallfix:verify` 和 `npm test` 预期通过。复现旧示例得 missing-declaration，合法示例返回验证成功，删去一个声明或在验证时改写文件必须 PROMOTE。
Not doing: 不改变预算算法、保护面、风险分级或自动回归要求。

Task: 缺陷台账由已有写入器维护
Files:
- Modify: skills/devflow-learn/SKILL.md | `docs/hotfix-log.md` | 委托建表、转义与追加
- Modify: commands/devflow-learn.toml | `prompt` | 指向同一操作
- Modify: skills/devflow-prove/SKILL.md | `docs/hotfix-log.md` | 只核对缺陷对应的用例和实测证据
- Test: scripts/devflow-docs.js | `selfTest` | 校验缺表、缺文件、转义、仅预览与保留旧行
- Test: scripts/validate-devflow.js | `const hotfixLog` | 将重复表头文案断言改为写入结果校验
Change: 复用 appendHotfix 的标准表头，去掉常规流程中的字段清单副本。DSH 与 Codex 插件未附此脚本，无脚本且缺台账的路径保留一份按需读取的建表模板，测试比对 HOTFIX_LOG_SKELETON。保留索引登记及真实回归结果检查。
Acceptance: 同一修复只追加一条可重跑的记录，原有行逐字节保留。
Verify: `npm run docs:verify` 预期通过。在临时目录连续写入两条含竖线的记录，核对单表头和两行记录。dry-run 与缺失测试文件均不改变文件，后者退出码 1。无脚本样例应建出相同表头。
Not doing: 不改表结构，不把文件存在当作用例执行通过。

Task: 可重复验证的经验直接由用例承接
Files:
- Modify: skills/devflow-learn/SKILL.md | `Repeat Correction Gate`, `Promotion Rules` | 先查已有执行证据，保留判断型经验
- Modify: AGENTS.md | `Record` | 对齐无技能场景的记录边界
- Modify: commands/devflow-learn.toml | `Learning closure` | 回传执行证据位置
- Test: scripts/validate-learning-loop.js | `matchedCards` | 保住判断型卡片的按需召回
- Test: skills/devflow-prove/references/flow-self-test.md | `Scenario 6A` | 区分可执行约束和判断型纠正
Change: 重复纠正仍触发复盘。能复现并拦截时以具名检查和重跑命令为依据，不再复写规则正文。强制留痕处只引用证据。判断型纠正保留原建卡和召回要求。
Acceptance: 已有自动检查能拦截的同类错误不再产生第二份文字规则。
Verify: `npm run learn:verify` 预期通过。用缺预算反例重放两次，核对回执指向可执行用例。另用场景 6A 的位置偏好，预期仍能创建或召回匹配卡。
Not doing: 不清理历史卡片，不跳过复盘、需求台账或缺陷记录。

Task: 入口按任务加载
Files:
- Modify: hooks/devflow-session-start.js | `const context` | 只注入定位与必要分流提示
- Modify: AGENTS.md | `Process`, `Skills and Fallback` | 精简常驻内容并保留无技能兜底
- Modify: commands/devflow.toml | `prompt` | 复用入口，保留缺少入口时的回退
- Modify: skills/devflow-core/SKILL.md | `Context Map`, `Capability Dispatch` | 统一选路与按需加载
- Modify: skills/devflow-core/references/core-methods.md | `Method 1`, `Method 2` | 删除重复路由描述，保留需要判断的边界
- Modify: docs/features/INDEX.md | `Sense 读取预算与加载可见性` | 修正过期的文件数硬停说明
- Modify: scripts/devflow-budget.js | `scan`, `selfTest` | 复用文件度量，覆盖入口和引用文件
- Test: scripts/validate-devflow.js | `assertReadBudgetContract` | 查选路指针与无技能回退
- Test: scripts/validate-host-adapters.js | `Claude SessionStart` | 核对实际注入的入口
- Test: scripts/validate-skill-triggers.js | `core-methods.md` | 仅在真实归属处检查必要指令
Change: 合并 Core 内多处选路说明。纯查询只加载相关规则，变更仍读风险表，派发才读工单细则。将 Recon 中两组文件的度量接入可选参数 `--entry`，单独列出 hook 注入字节，保持现有预算命令默认输出和失败阈值。
Acceptance: 同一只读问题的实际规则读取量低于基线，入口固定文件合计低于 44,169 字节。
Verify: `node scripts/devflow-budget.js --entry` 输出两组字节数及注入量。`node scripts/devflow-budget.js --self-test`、`npm run host:verify`、`npm run route:verify` 预期通过。引用文件多 1 字节时对应读数应增加 1。复跑只读与派发输入，另在无技能和检查器的样例中核对审批边界与禁止 narrow。
Not doing: 不加全局观测，不调整路由优先级或验证等级。

Task: 清楚的请求只确认一次
Files:
- Modify: skills/devflow-brainstorm/SKILL.md | `Clarification Process`, `Fixed Output Contract` | 集中维护确认流程与用户选择
- Modify: skills/devflow-brainstorm/references/interview-discipline.md | `Multi-Angle Checklist`, `Fixed Summary` | 只保留疑难情形下需要的追问与判断依据
- Test: scripts/validate-devflow.js | `assertBrainstormFollowUpContract`, `assertBrainstormReasoningContract` | 从强制两份同文改为验证唯一归属及引用
- Test: scripts/validate-skill-triggers.js | `combine the echo-back` | 覆盖确认与修正边界
- Test: skills/devflow-prove/references/flow-self-test.md | `Scenario 1I` | 同题核对提问次数和停止点
Change: 删除重复模板。普通清楚请求合并复述、依据、摘要和一次 A/B/C 选择，复用已知答案。显式拷问、实质修正或影响范围的未决问题仍单独确认。回执只引用既有证据。
Acceptance: 清楚的新需求在选档前只收到一次确认请求。
Verify: `npm test` 和 `npm run trigger:verify` 预期通过。重跑场景 1I 及权限变体，比较两版记录，清楚组读取量下降，六文件合计低于 75,080 字节。选择时新增范围必须重新澄清，未获选择不得进入实施。
Not doing: 不替用户选深度，不删除确认字段，不放宽风险审批。

## Progress

| # | Task | Status | Evidence |
|---|---|---|---|
| 1 | 小修调用与检查器参数一致 | done | `npm run smallfix:verify` 通过（含新增 `smallfixUsageRoundTrip`：usage 必填参数与解析器一致、缺预算/超行/验证失败/验证改写工作树/保护路径均 PROMOTE）；`npm test` 与 `npm run trigger:verify` 通过（含新增 `assertSmallfixCallerContract` 拦截三处半截命令）；旧版 814bf87 实测 usage 缺两个预算、三处含 `--check --verify` |
| 2 | 缺陷台账由已有写入器维护 | done | `npm run docs:verify` 通过（新增 `hotfixWriterCoverage`：缺测试文件 exit 1 不改文件、dry-run 不写、连续两条含 `\|` 记录单表头且前行逐字节保留、坏表头拒绝、模板兜底兼容）；`hotfix-log-template.md` 与 `HOTFIX_LOG_SKELETON` 逐字节相等；`npm test`（含 `assertHotfixWriterContract` 实写校验）通过 |
| 3 | 可重复验证的经验直接由用例承接 | done | `npm run learn:verify` 通过（Executable check first / Judgment stays on cards / `Executable intercept` 断言与判断卡召回）；缺预算二次纠正回放：`New sediment: none`、`.copilot` 零写入、`npm run smallfix:verify` 实跑两次 exit 0，`Executable intercept` 指向 `scripts/devflow-smallfix.js#selfTest`；位置偏好（6A）回放：召回并原地更新 `agents-runtime-prompt-boundary.md`，`AGENTS.md` 零 diff，如实报 `Executable intercept: none` |
| 4 | 入口按任务加载 | done | `node scripts/devflow-budget.js --entry` PASS：4 文件 40,739 B（<44,169）、6 文件 67,306 B（<75,080），hook 注入 586 B（基线 1,365 B）；`--self-test`（引用文件 +1 B 读数 +1）、`host:verify`、`route:verify`、`npm test` 通过；n=5 配对回放：纯代码只读规范规则 read 均值 2,454→0 B（上下文 token 23,576→19,731），小修升级只读均值 21,226→7,199 B（token 39,642→34,406），两组均 0 写入/0 设计审批/0 实现与验收全文加载；只读派发 0 写入退回 dispatcher；无技能小修禁 narrow 与无技能审批兜底通过 |
| 5 | 清楚的请求只确认一次 | done | `npm test`、`trigger:verify` 通过（`Confirmed request` 模板唯一归属 SKILL.md、`Visible Reasoning` 四标签唯一归属 discipline，`assertBrainstormSelectionContract` 含工具取消不等于选择）；冻结版 1I 回放：一次文本确认、0 写入、clean、question 工具调用 0，规范规则 read 74,171→50,100 B（-32.5%）、上下文 token 57,210→41,974（-26.6%）；权限变体第 2 轮停下澄清权限不复用 B；回放曾暴露非交互 question 取消被误当授权自选 C（9 次写入），已修门禁与断言并复验通过 |
