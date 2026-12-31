# DevFlow-Core 项目上下文导航（AI 起点）

Metadata:
- repo: DevFlow-Core（本仓库根目录）
- last_updated: 2026-12-30
- updated_from: 全量结构探索 + 四路交叉评审 + 三项改进落地（2026-08-13 会话）；2026-10-21 按代码证据刷新命令数、验证矩阵与进度入口；2026-12-30 按 no-prose 计划（R1 部分回退后保留）刷新加载与验证说明
- confidence: high（所有路径经 glob/read 核实）
- coverage: 目录/技能/命令/脚本/宿主入口地图、生命周期路由、验证矩阵、启动就绪清单、进度来源、关键结论
- stale_risk: medium（结构随重构过期；改进点清单随排期过期）
- next_review_hint: 结构、技能、命令或验证矩阵增删时同步本文；改进点落地后更新其状态列

## 项目是什么

DevFlow-Core 是一个可安装的 AI 编码代理工作流框架：把问题/需求通过 `Sense → Brainstorm 澄清（用户选 A/B/C）→ Spec/Cut → Plan → Build → Prove → Learn` 变成小步、验证过的改动，内置防过度工程阶梯与防自欺完成闸门。零运行时依赖；载体是 AGENTS.md、15 个技能、13 个命令、Node 校验脚本；支持 Codex、Claude Code、Copilot、CodeBuddy、WorkBuddy、Gemini、DSH。

## 进入任务前先冻结的 5 个问题

1. 这是创造性工作（新功能/行为修改/未批准的问题导向改动）还是纯 Q&A/调查？（决定是否必须过 Brainstorm 的 A/B/C）
2. 用户是否已选定 A/B/C 深度？走哪条成功边？
3. 本次改动是否触碰 runtime 面（skills/*、AGENTS.md、commands、scripts/devflow-*.js）还是仅 docs/？（决定同步范围与验证矩阵）
4. 是否新增依赖/抽象/目录/配置？（必须先过 Cut 阶梯，validator 会拦）
5. 完成时能否给出 Command / Result / 对抗审查 / Judgment 的新鲜证据？

## 阅读顺序

必读（新会话建上下文）：

1. 本文件（结构导航 + 启动就绪清单）
2. `AGENTS.md`（启动接口 + 七阶段流程 + Gate 门槛唯一源 + 硬边界，≤6,800 B；七条件与 Small-fix 门槛只在 AGENTS Gate 展开，Core SKILL 指针引用不重复列清单）
3. `README.md`（产品定位、安装与验证命令）
4. `docs/INDEX.md`（文档地图：五问直达 + 目录台账）
5. `docs/requirements.md`（当前进度与状态）
6. `.copilot/LEARNING_INDEX.md` 与 `docs/hotfix-log.md` → 先用宿主 Grep 按关键词检索（不带 offset/limit 禁止整读这两份文件），只 Read 命中卡片文件

按任务类型追加（加载去重规则）：DevFlow 运行时/规则改动按改动面跑 `package.json` 确定性验证脚本（test、trigger:verify、smallfix:verify、learn:verify、route:verify 等），Prove 不加载 `flow-self-test.md` 场景散文；`standard`/`full` 代码评审先用 Grep 查 `code-review-checklist.md` 的 `^## ` 行号再用 Read offset/limit 只读 How to Use（可选）、General Engineering Review 与匹配语言节（禁整读该清单）；`prose-quality-checklist.md` 由 Build 交付前读一次并把结论写进 Build handoff 回执，Prove 有该回执直接引用不重读（未经 Build 且产物含 commit/PR 文案或新建对外文档时才读）。prove、brainstorm、learn 在交付前分别把回执文本经 stdin 交 `devflow-receipt.js` 的 `--mode` completion / confirmation / learn 实检（脚本解析按 Script Path Resolution，无脚本环境自检同字段一次）。

- 改路由/生命周期语义 → `docs/features/devflow-core.md`（v1–v51 决策历史，先读 Key Decisions 防重蹈）+ `skills/devflow-core/SKILL.md` + `skills/devflow-core/references/core-methods.md`
- 改某个技能 → 该技能的 `SKILL.md` + 其 references + `scripts/validate-devflow.js` 中对应精确短语断言
- 改安装/打包 → `README.md`、`scripts/install-devflow.js`、`scripts/install-devflow-user.js`、`docs/platform-setup.md`
- 产品方向 → `docs/PRD.md`
- 改验证体系 → `docs/features/validation-harness.md`

## 目录与职责地图

| 技能 | 职责一句话 | 关键引用 |
|---|---|---|
| `skills/devflow-core/` | 路由与非唯一选择（Problem/Fast/Design-lite/Design/Build/Recovery） | `references/core-methods.md` |
| `skills/devflow-brainstorm/` | 澄清目标并推荐方向。清晰需求可合并回显与深度确认，由用户选择 A/B/C | `references/interview-discipline.md` |
| `skills/devflow-spec/` | A 分支设计契约 + 保存 spec | `references/spec-plan-methods.md` |
| `skills/devflow-plan/` | A/B 实现计划（Plan Pack） | `references/plan-methods.md` |
| `skills/devflow-cut/` | 防过度工程；最小方案阶梯单一源在 SKILL.md（9 阶 + Ponytail 定义） | `references/cut-methods.md`、`references/native-capability-checklist.md` |
| `skills/devflow-build/` | 最小改动、实现切片，以及记录和验证范围内的局部执行调整 | `references/build-methods.md` |
| `skills/devflow-prove/` | 完成闸门（Command/Result/对抗审查/Judgment） | `references/proof-recovery-methods.md`、`references/code-review-checklist.md`、`references/flow-self-test.md` |
| `skills/devflow-pua/` | 压力恢复（停、隔离、换方法） | `references/methodology-router.md`、`references/methodology-library.md`、`references/flavor-display.md` |
| `skills/devflow-learn/` | PASS 复盘 + 学习卡（索引先行） | — |
| `skills/devflow-adversarial/` / `skills/devflow-find-fault/` | 用户显式请求的独立评审（不进入生命周期） | — |
| `skills/devflow-audit/` | 仓库级质量审计（bug/风险/规模/测试/速度/lean 六维，lean 在最后；只报告，不设完成门） | `references/full-quality-audit.md` |
| `skills/devflow-project-knowledge/` | 业务知识包维护（唯一维护者） | — |
| `skills/devflow-docs-followup/` | 验证过的功能完成后的可选文档询问 | — |

其余入口：

- `commands/*.toml`：11 个命令（devflow、spec、plan、review、debt、prove、pua、learn、adversarial、find-fault、audit）
- `scripts/`：随项目安装的运行时检查器（runtimeEntries 实测 9 个脚本：devflow-debt/review/spec/plan/audit/docs/smallfix/receipt/skills.js）+ 安装器（install-devflow.js、install-devflow-user.js）+ 用户级与维护者脚本（devflow-doctor.js 等、validate-*.js、report-scenario-coverage.js、capability-eval.js、devflow-budget.js、validate-route-consistency.js，不随项目安装分发）
- 宿主入口：`.github/`（copilot-instructions.md + instructions/ + prompts/）、`.claude/`（settings.json + commands/devflow-core.md）、`.codebuddy/rules/devflow-core/RULE.mdc`、`hooks/`（SessionStart）、`dsh/agent-presets/devflow/`（DSH 预设：薄激活器）、`dsh/agent-presets/devflow-2/`（DSH 预设：两阶段锚定 + Code Mode，自带 tool-bootstrap.mjs）、`plugin.json`、`gemini-extension.json`
- `docs/`：`PRD.md`（产品方向）、`features/`（devflow-core.md 迭代台账、validation-harness.md）、`specs/` `plans/`（日期前缀落地件）、`platform-setup.md`、`iteration-plan.md`
- `.copilot/`：`LEARNING_INDEX.md` + `cards/`（踩坑/拦截规则，索引先行只读匹配卡）

## 生命周期路由（速览，细节以 AGENTS.md + core SKILL 为准）

- 路由表 6 条：Problem / Fast / Design-lite / Design / Build / Recovery
- 直接开发请求按 `core-methods.md` 在开工时一次讲清目的、验收、可能误解和决策边界。Build 区分自行处理、处理后告知和先确认，Prove 对照原目标报告实测效果及未验证项。缺陷修复需保留具名回归用例，历史补测见 `build-methods.md`。`devflow-docs.js --hotfix` 用 `--test "文件#用例"` 和 `--verify` 关联用例及重跑命令。
- 直接成功边：A `Brainstorm→Spec→Cut→Plan→Build→Prove`；B `Brainstorm→Cut→Plan→Build→Prove`；C `Brainstorm→Cut→Build→Prove`
- 回 Core 的非唯一状态：`CUT_REDUCE/REUSE/BLOCKED`、scope drift、`BUILD_BLOCKED`、Proof `FAIL/BLOCKED`、PUA recovery
- 生命周期节点活跃时，只在需要你拍板的情况下，把状态并入消息末尾那个 fenced 回执块：`▸ devflow · <node> → <next> · awaiting approval`；不改变你下一步动作的行不出现

## 验证矩阵

- `npm test`：包校验（必需文件、单一源与触发短语断言含内存反向变异、回执/评审检查器在插件与同步后 DSH home 实跑、学习卡字段、宿主/触发/路由一致性）
- `npm run verify:all`：21 项全矩阵（test、learn、scenario、trigger、host、install、user、debt、review、receipt、spec、plan、index、audit、doctor、capability:verify/eval、budget、docs、route、smallfix）
- `npm run receipt:verify` / `npm run review:verify`：回执三模式检查器自测与评审六门禁实据（非空标题）自测；`devflow-review.js` 三镜像字节一致
- `npm run capability:eval` / `capability:verify`：18 条能力判分改用 `fileChecks`（运行文件 `includes`/`excludes`）+ 证据命令实跑，源码与清单不以 `flow-self-test.md` 为判分依据
- `node scripts/devflow-budget.js --entry`：入口预算 4 核心文件 <31,500 B、含 Brainstorm 6 文件 <58,000 B（`--entry` 两常量已收紧；默认模式阈值与格式不变）；`AGENTS.md` ≤6,800 B，15 个 SKILL.md `description` 合计预算当前钉在 5,886 B（审查三技能与 `loop-engineering` description SHA-256 钉死）
- `node scripts/devflow-docs.js --check`：`docs/INDEX.md` 的覆盖与路径校验（`npm run docs:verify` 跑自测）
- `npm run install:user -- --home <home> --write --force` 后 `--check`：用户级同步（本机六个 home：`.dsh`、`.claude`、`.codebuddy`、`.codex`、`.workbuddy`、`.zcode`，见卡片 skill-sync-after-update）
- `npm run install:target -- <project> --check`：项目级安装校验（技能落 `.agents/skills/`；旧 `skills/` 报 stale，用 `--migrate` 清理）
- `npm run doctor:target -- <project>`：项目级完整性门（复用同一 `--check`，失败时打印 missing/changed/stale 与 `--migrate` 命令）
- `npm run install:target -- <project> --migrate`：升级旧布局；隐含 `--write`，只删与安装包字节一致或与旧 manifest 哈希匹配的旧 `skills/` 文件（CRLF 归一化），新树不同步时拒绝迁移，其余保留并列出
- `node scripts/devflow-skills.js [--migrate] [--json]`：项目内自跑（随运行时下发），查 `.agents/skills` 落位与旧 `skills/` 残留；`--migrate` 只删已验证副本，`--migrate --force` 才删全部旧副本
- `node scripts/devflow-doctor.js`：六个 home 完整性快检（失败时打印具体 missing/changed 文件）

## 启动就绪清单（新会话）

- 能启动：`npm test` 通过（必需文件、精确短语断言、宿主/触发/路由一致性）
- 能验证：`npm run verify:all` 退出码 0（21 项全矩阵）
- 能看进度：`docs/requirements.md` 状态列 + `docs/plans/INDEX.md`
- 能接手：只读仓库即可回答"这是什么 / 怎么组织 / 怎么跑 / 怎么验证 / 做到哪"

## 已确认改进点清单（2026-08-13 全量探索 + 交叉评审）

已完成（本次会话）：

- Cut 阶梯单一事实源 + `Ponytail` 术语定义（`skills/devflow-cut/*` + `scripts/validate-devflow.js` 断言）
- 生命周期状态行（`AGENTS.md` + `skills/devflow-core/SKILL.md` + `flow-self-test.md` Scenario 10）
- `scripts/devflow-doctor.js` + `doctor:verify` + 安装器清单接入

未做（分析确认，按类排序；每一项均有 file:line 证据，做前仍走 Brainstorm→Cut）：

- 体验类：PASS 输出契约按改动规模分层；首用 5 分钟路径/中文 README；DSH preset 与 skills 一步安装
- 一致性类：`plugin.json` skills 清单补全运行时 references；`spec-plan-methods.md` 薄文件合并（Method 10 孤儿编号）；METHOD/SWITCH 与 Build 任务契约的多处重复收敛；`flow-self-test.md` 编号乱序；中英混杂清理
- 架构类：跨会话状态持久化（PUA 方法历史 / learn 信号计数）；adversarial/find-fault/audit 入口同构合并；PUA 公司品牌层移除；checker 注册为 DSH 原生工具（phase-2）；状态行升级为 DSH 界面面板（phase-2）

## 关键结论（亮点与摩擦点）

- 亮点：证明门防自欺（No proof, no completion）；PUA 压力恢复（Miss 分类 + 方法切换阶梯）；Cut 量化审查标签（file:line + 替换方案 + net 行数）；learn 晋升阶梯（卡→规则→自动化）；find-fault 的 Unease 分级；框架自测（verify:all + 747 行 flow-self-test）
- 摩擦：完成一次小改动的固定 paperwork 偏重；跨会话状态零持久化；三个独立评审入口 80% 同构；一致性债见上表
- 一句话：这套框架的价值在"防自欺 + 闭环学习"；改它时不要拔掉这两颗牙，也不要为减仪式感放松强制结构（卡片 subjective-quality-structure-vs-behavior）

## 绝对优先防的误判点

1. 把分析/结论写进 `AGENTS.md` 或技能——runtime 面只放执行规则，探索结论与导航放 `docs/`
2. 改技能/命令/脚本后不同步六个用户级 home——立即漂移，靠 `--check`/doctor 才能发现
3. 绕过 Cut 直接加依赖/抽象/目录——validator 与产品第一原则双重拦截
4. 用旧输出或"应该没问题"报告完成——Prove 闸门要求新鲜命令证据
5. 把 `docs/specs/`、`docs/plans/` 里带日期的快照当长期事实——它们是历史记录，导航以本文件 + 权威源为准

## 默认执行规则（新会话）

- 开发工作先加载 `devflow-core` 技能 + `core-methods.md`，只加载选中 owner 的 reference
- 创造性工作必须过 Brainstorm 的 A/B/C；本文件中的改进点清单是排期依据，不构成授权
- 生命周期节点活跃时消息尾部带状态行（AGENTS.md 硬边界）
- 知识包闭环：首次落地创建最小包，此后每次落地刷新代码支撑的结构事实并追加 change-log；业务语义需用户确认后写入（`skills/devflow-project-knowledge/references/auto-loop.md`）
- 改完 skills/commands/scripts 后 overlay-sync 六个 home 并 `--check`，再报完成

## 改完后至少要回传的证据

```text
Command: <实际命令>
Result: <关键输出>
Adversarial review: <最强挑战与处置>
Judgment: PASS / FAIL / BLOCKED
```
