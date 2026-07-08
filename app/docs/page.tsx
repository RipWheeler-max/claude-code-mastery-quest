'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/lib/theme';

// ─────────────────────────────────────────────────────────────────────────────
// Claude Code (Anthropic) — 完整斜杠命令列表
// ─────────────────────────────────────────────────────────────────────────────
const CLAUDE_COMMANDS = [
  // 会话管理
  { cmd: '/clear', alias: '/new, /reset', badge: '会话', desc: '清除当前会话的全部对话历史和上下文记忆，Claude 从零开始。', scene: '完成一个任务准备切换到另一个完全不相关的任务，避免旧上下文干扰新任务。' },
  { cmd: '/compact [指令]', alias: '', badge: '会话', desc: '将长篇对话历史压缩为摘要，保留关键信息并释放大量 Token 空间。可附加指令指定保留重点，如 /compact 保留数据库结构。', scene: '上下文快满或 Claude 反应变慢时，压缩历史既腾出空间又不像 /clear 那样丢失重要背景。' },
  { cmd: '/context', alias: '', badge: '会话', desc: '可视化显示当前会话的上下文 Token 使用量（颜色方块形式），并给出优化建议。', scene: '怀疑上下文超载导致 Claude 变笨时，用它定位问题根源。' },
  { cmd: '/branch [name]', alias: '/fork', badge: '会话', desc: '从当前会话"分叉"出一个全新的独立会话，克隆当前所有上下文记忆，两个分支互不影响。', scene: '像 Git Branch 一样，在良好状态下尝试高风险重构实验，失败了也不影响主线。' },
  { cmd: '/rename [name]', alias: '', badge: '会话', desc: '给当前会话重命名，便于以后在历史列表中快速识别和恢复。', scene: '开始一个重要长期项目时，给它起一个有意义的名字方便日后查找。' },
  { cmd: '/rewind', alias: '/checkpoint', badge: '会话', desc: '将会话和代码变更回滚到之前某个历史节点，撤销该节点之后的所有操作。', scene: 'Claude 执行了一系列错误操作，需要整体回退到某个已知正确状态时。' },
  { cmd: '/history', alias: '', badge: '会话', desc: '查看过去的会话历史列表，可恢复或查阅任意历史会话和分支。', scene: '需要找回几天前未完成的工作会话时。' },
  // 工具与执行
  { cmd: '/model [model]', alias: '', badge: '模型', desc: '在不同的 Claude 模型之间无缝切换（如 Sonnet、Haiku、Opus），无需重启会话。', scene: '复杂架构重构用 Sonnet，简单文本替换切到 Haiku 以节省成本。' },
  { cmd: '/diff', alias: '', badge: '代码', desc: '以交互式方式查看 Claude 提议的代码差异（Diff），支持逐文件审查确认。', scene: '在确认执行前，仔细审查大段代码变更，防止意外覆盖。' },
  { cmd: '/plan', alias: '', badge: '工作流', desc: '开启"规划模式"，Claude 只给出方案计划，不实际修改任何代码，等待人类确认后再执行。', scene: '面对大规模复杂任务时，先看计划，人类确认无误后再让它动手。' },
  { cmd: '/review', alias: '/code-review', badge: '代码', desc: '触发对当前工作树或指定 PR 的代码审查，给出质量评估、Bug 发现和改进建议。', scene: '提交 PR 前让 Claude 做一轮快速代码复查，减少低级错误流入主干。' },
  { cmd: '/commit', alias: '', badge: '代码', desc: '让 Claude 自动分析当前改动，生成符合 Conventional Commits 规范的 commit message 并提交。', scene: '写完一段功能后懒得想 commit message，一键让 Claude 生成并提交。' },
  { cmd: '/pr', alias: '', badge: '代码', desc: '帮助创建或管理 Pull Request，自动生成 PR 标题、描述和变更摘要。', scene: '功能开发完毕，快速创建一个内容详细的 PR 提交审核。' },
  { cmd: '/tasks', alias: '', badge: '工具', desc: '列出当前会话中正在后台运行的子任务或 Subagent，查看各任务执行状态。', scene: '派发了多个并发任务后，检查各子任务的进度和结果。' },
  { cmd: '/btw <问题>', alias: '', badge: '工具', desc: '在不打断当前主对话上下文的情况下，提出一个"顺便问一句"的后台问题。', scene: '主线任务在执行中，想顺便问一个无关紧要的小问题，不污染主上下文。' },
  { cmd: '/mcp', alias: '', badge: '集成', desc: '管理和连接 MCP (Model Context Protocol) 服务器，是 Claude Code 最核心的生态集成能力。', scene: '让 Claude 接入本地 PostgreSQL 数据库、GitHub 仓库、Sentry 监控等外部系统。' },
  // 项目与配置
  { cmd: '/init', alias: '', badge: '项目', desc: '自动分析当前项目目录结构、技术栈和代码规范，在根目录生成 CLAUDE.md 记忆文件。', scene: '第一次在新项目中使用 Claude Code，让它快速学习项目架构和团队编码规范。' },
  { cmd: '/memory', alias: '', badge: '项目', desc: '快捷打开并编辑项目根目录下的 CLAUDE.md 文件，可随时添加、修改项目规范。', scene: '随时给项目添加新约定（如"必须使用 pnpm 而非 npm"），让 Claude 永久记住。' },
  { cmd: '/add-dir <path>', alias: '', badge: '项目', desc: '将指定目录及其全部子文件添加到当前工作上下文，Claude 可直接读取并修改其中的文件。', scene: '需要 Claude 一次性理解整个模块（如 src/components），比逐个 @ 文件高效得多。' },
  { cmd: '/config', alias: '/settings', badge: '配置', desc: '打开全局设置交互菜单，或通过 /config key=value 直接修改特定配置项（代理、权限、主题等）。', scene: '调整终端主题、设置网络代理或修改默认权限策略。' },
  { cmd: '/open <path>', alias: '', badge: '工具', desc: '在系统默认编辑器中打开指定文件或路径，方便在 Claude Code 和编辑器之间快速切换。', scene: '想在 VS Code 中直接查看 Claude 刚刚修改的文件时。' },
  // 账户与其他
  { cmd: '/login', alias: '', badge: '账户', desc: '唤起 Anthropic 账户登录流程，支持 API Key 和 OAuth 两种方式认证。', scene: '首次安装、Token 过期或需要切换账号时。' },
  { cmd: '/logout', alias: '', badge: '账户', desc: '退出当前 Anthropic 账号登录，清除本地认证凭据。', scene: '需要切换到不同的 Anthropic 账号或清除账号信息时。' },
  { cmd: '/cost', alias: '/usage', badge: '账单', desc: '查看当前会话消耗的 API 费用明细，包含 Prompt Cache 节省金额和 Token 使用分布。', scene: '审计大规模操作的真实费用，或核查 Prompt 缓存为你省下了多少钱。' },
  { cmd: '/theme', alias: '', badge: '配置', desc: '快速切换终端界面的主题颜色（dark / light / solarized 等多种主题）。', scene: '夜间与日间模式切换，或根据个人喜好定制终端外观。' },
  { cmd: '/help', alias: '?', badge: '其他', desc: '打印所有可用命令的帮助信息、参数说明和使用示例，并显示快捷键列表。', scene: '忘记某个命令的具体用法，或探索有哪些尚未用过的命令。' },
  { cmd: '/bug', alias: '', badge: '其他', desc: '在终端内直接向 Anthropic 官方报告 Claude Code 的 Bug，自动附带诊断日志和环境信息。', scene: '发现明显工具故障时，无需离开终端即可提交包含完整上下文的 Bug 报告。' },
  { cmd: '/feedback', alias: '', badge: '其他', desc: '直接向 Anthropic 开发团队提交产品体验反馈或功能建议。', scene: '有想法想告诉官方，或对某个体验问题表达不满。' },
  { cmd: '/stop', alias: '', badge: '控制', desc: '立即中断当前 Claude 正在进行的任何操作（代码生成、文件修改、命令执行等）。', scene: '发现 Claude 跑偏、误解意图或开始修改不该碰的文件时，立刻踩刹车止损。' },
];

// ─────────────────────────────────────────────────────────────────────────────
// OpenAI Codex CLI — 完整斜杠命令列表
// ─────────────────────────────────────────────────────────────────────────────
const CODEX_COMMANDS = [
  // 会话管理
  { cmd: '/clear', alias: '', badge: '会话', desc: '重置终端显示并清空对话历史，开始一个全新的干净会话。', scene: '当前任务已完成，需要切换到一个全新的、不相关的任务时。' },
  { cmd: '/compact', alias: '', badge: '会话', desc: '将当前对话历史压缩为摘要，释放上下文 Token 空间，继续工作。', scene: '长时间工作导致上下文窗口快满，压缩后继续当前任务。' },
  { cmd: '/new', alias: '', badge: '会话', desc: '开始全新会话，清空当前对话历史和上下文。与 /clear 效果相同。', scene: '完成当前任务，想以全新状态开始下一个需求。' },
  { cmd: '/fork', alias: '', badge: '会话', desc: '将当前对话克隆为独立的新线程，两个线程独立演进，互不影响。', scene: '当前方案有两种实现思路，通过 /fork 同时探索两个方向再选优。' },
  { cmd: '/exit', alias: '', badge: '控制', desc: '关闭当前 Codex CLI 交互会话，退出程序。', scene: '工作完成，优雅地退出 Codex CLI。' },
  // 工具与执行
  { cmd: '/model', alias: '', badge: '模型', desc: '在会话中途切换当前活跃的 AI 模型（如 GPT-4o、o3 等），无需重启会话。', scene: '简单任务切 GPT-4o-mini 省成本，复杂推理切 o3 提准确率。' },
  { cmd: '/diff', alias: '', badge: '代码', desc: '显示当前工作目录的 Git Diff（含未跟踪的新文件），逐行审查本地所有改动。', scene: '提交前全面审查所有改动，确保没有遗漏或错误修改。' },
  { cmd: '/review', alias: '', badge: '代码', desc: '触发对当前工作树改动的代码审查，配合 /diff 进行逐行质量检查。', scene: '每次完成一个功能后，让代理做一轮代码复查再提交，减少 Bug 进入代码库。' },
  { cmd: '/copy', alias: '', badge: '工具', desc: '将最近一次 Codex 输出的内容复制到系统剪贴板，方便粘贴到其他地方使用。', scene: 'Codex 生成了一段代码或文本，想直接粘贴到 Notion 文档或邮件中。' },
  { cmd: '/goal <目标>', alias: '', badge: '工作流', desc: '为代理设置一个长期持续目标，代理将自主分步执行直至完成。支持 /goal pause（暂停）和 /goal resume（恢复）子命令。', scene: '下班前给代理分配一个复杂的重构任务，让它在后台自主跑完，明早查看结果。' },
  { cmd: '/status', alias: '', badge: '信息', desc: '一键显示当前会话的完整状态：活跃模型、Token 用量、权限级别、费用统计等。', scene: '不清楚当前会话的费用消耗或权限设置时，全局查看。' },
  // 代理与多线程
  { cmd: '/agent', alias: '', badge: '代理', desc: '切换当前活跃的代理线程，或查看/管理所有已派生的子代理（Subagent）列表。', scene: '并行运行多个代理任务时，在不同线程间跳转检查各任务执行状态。' },
  // IDE 与集成
  { cmd: '/ide', alias: '', badge: '集成', desc: '将 IDE 中当前打开的文件和编辑器上下文（光标位置、选中内容等）拉入提示。', scene: '正在 VS Code 中调试一个函数，直接让 Codex CLI 基于当前编辑器状态修复 Bug。' },
  { cmd: '/apps', alias: '', badge: '集成', desc: '浏览并向当前会话附加"Apps"连接器（如 GitHub、Jira、Linear、Notion 等），以 $app-slug 方式引用。', scene: '让代理直接在 Linear 中创建 Issue 或在 GitHub 上发起 PR，无需离开终端。' },
  { cmd: '/plugins', alias: '', badge: '集成', desc: '浏览、安装和管理可发现的插件工具，扩展代理的能力边界。', scene: '安装一个专门处理 SQL 数据库的插件，让代理具备读写数据库的新能力。' },
  { cmd: '/mcp', alias: '', badge: '集成', desc: '列出或管理已连接的 Model Context Protocol (MCP) 工具服务器。', scene: '查看当前有哪些 MCP 工具可用，或排查 MCP 连接问题。' },
  { cmd: '/hooks', alias: '', badge: '集成', desc: '查看、信任或禁用托管的生命周期钩子（pre-flight / post-format 脚本）。', scene: '检查哪些钩子在代理执行前后自动触发，或临时禁用某个钩子进行调试。' },
  { cmd: '/skills', alias: '', badge: '工具', desc: '浏览并选择本地 Skills 文件，在下次请求中使用指定的技能模板。', scene: '有一套常用的工作流（如部署、测试、代码审查）封装成 Skill，快速加载使用。' },
  // 权限与配置
  { cmd: '/permissions', alias: '', badge: '安全', desc: '在会话中途动态调整代理的自主权限级别（Auto 全自动 / Read Only 只读 / 手动审批模式）。', scene: '对代理建立足够信任后，临时提升权限让它全速运行；或发现问题时降级到保守模式。' },
  { cmd: '/sandbox-add-read-dir', alias: '', badge: '安全', desc: '为沙箱模式下运行的代理额外授权一个目录的读取权限，扩大允许访问的文件范围。', scene: '沙箱模式下代理需要读取某个额外目录（如配置文件夹），动态授权无需重启。' },
  { cmd: '/keymap', alias: '/keybindings', badge: '配置', desc: '查看并修改自定义键盘快捷键，修改后持久化保存到 config.toml 配置文件。', scene: '想把常用操作绑定到顺手的快捷键，长期生效无需每次重新设置。' },
  { cmd: '/vim', alias: '', badge: '配置', desc: '为输入框（Composer）切换 Vim 编辑模式，支持 hjkl 导航和全套 Vim 按键绑定。', scene: 'Vim 重度用户的专属福利，在终端输入框里使用熟悉的 Vim 操作习惯。' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Antigravity CLI / AGY (Google DeepMind) — 完整斜杠命令列表
// ─────────────────────────────────────────────────────────────────────────────
const AGY_COMMANDS = [
  // 核心
  { cmd: '/help', alias: '?', badge: '其他', desc: '打开帮助面板（含三个标签页：General / Commands / Shortcuts），列出所有可用命令和快捷键。', scene: '忘记命令用法，或想探索有哪些尚未使用过的命令。' },
  { cmd: '/exit', alias: '/quit', badge: '控制', desc: '退出 Antigravity CLI 的 TUI 会话，回到系统终端。也可以用 Ctrl+D Ctrl+D 快捷键。', scene: '完成所有任务，优雅地关闭 AGY 会话。' },
  // 会话与对话管理
  { cmd: '/clear', alias: '', badge: '会话', desc: '清空终端显示并重置会话上下文，让 AGY 从零开始。', scene: '完成一个任务准备开始新任务，避免旧上下文的干扰。' },
  { cmd: '/fork', alias: '/branch', badge: '会话', desc: '将当前对话克隆为全新独立会话，两个分支互不影响，可分别探索不同方向。', scene: '当前良好状态下想尝试有风险的实验，fork 出分支后安全尝试。' },
  { cmd: '/rename <name>', alias: '', badge: '会话', desc: '给当前会话线程重命名，便于在历史列表中快速识别和恢复。', scene: '开始一个重要的长期项目时，给它起一个有意义的名字。' },
  { cmd: '/resume', alias: '/switch', badge: '会话', desc: '列出所有历史会话日志，选择并恢复到某个之前的会话继续工作。', scene: '需要找回几天前未完成的工作会话时。' },
  { cmd: '/rewind', alias: '/undo', badge: '会话', desc: '将会话历史回滚到之前某个时间点，撤销该时间点之后的所有操作和改动。', scene: 'AGY 执行了一系列错误操作，需要整体回退到某个已知正确状态。' },
  // 执行与工具
  { cmd: '/model', alias: '', badge: '模型', desc: '选择当前会话使用的推理模型（如 Gemini Flash / Gemini Pro / Gemini Next），设置全局持久生效。', scene: '日常任务用 Flash 保证速度，复杂推理切 Pro，尝鲜最新能力用 Next。' },
  { cmd: '/diff', alias: '', badge: '代码', desc: '以统一差异（Unified Diff）格式显示当前工作目录所有被修改文件的变更内容。', scene: '在确认提交前，审查 AGY 对代码库做的所有改动。' },
  { cmd: '/btw <查询>', alias: '', badge: '工具', desc: '在不中断当前主对话上下文的情况下，在后台提出一个附带问题，回答不会污染主线上下文。', scene: '主线任务执行中，想顺便确认某个小细节，不想影响主对话的流向。' },
  { cmd: '/open <path>', alias: '', badge: '工具', badge2: '', desc: '强制在系统默认编辑器中打开指定路径的文件，方便查看或手动编辑。', scene: '想在 VS Code 中直接查看 AGY 刚修改的某个文件。' },
  // 代理与任务
  { cmd: '/agents', alias: '', badge: '多代理', desc: '打开代理管理面板（Agent Manager Panel），查看所有后台子代理的运行状态、进度和日志。', scene: '派发了多个并行 Subagent 任务后，在面板中统一监控各代理的执行进度。' },
  // 配置与权限
  { cmd: '/config', alias: '/settings', badge: '配置', desc: '打开交互式设置编辑器（Settings Editor Overlay），修改全局或项目级配置。', scene: '需要调整模型选择、权限策略、沙箱模式等全局设置。' },
  { cmd: '/permissions', alias: '', badge: '安全', desc: '在三种权限预设之间快速切换：request-review（默认）/ always-proceed（全自动）/ strict（严格审批）。', scene: '对 AGY 建立足够信任后临时切到全自动模式加速执行，或发现问题时切回严格模式。' },
  { cmd: '/keybindings', alias: '', badge: '配置', desc: '打开键盘快捷键编辑器，查看所有默认快捷键并自定义修改，修改后持久生效。', scene: '想把常用操作绑定到自己顺手的快捷键组合上。' },
  { cmd: '/hooks', alias: '', badge: '集成', desc: '查看当前活跃的 pre-flight / post-format 脚本钩子列表，可信任或禁用特定钩子。', scene: '排查某个钩子是否正确触发，或临时禁用一个干扰调试的自动脚本。' },
  { cmd: '/mcp', alias: '', badge: '集成', desc: '打开 MCP（Model Context Protocol）服务器管理器，查看、添加或移除 MCP 工具连接。', scene: '添加一个新的 MCP 工具（如数据库访问、代码执行沙箱），或排查 MCP 连接问题。' },
  { cmd: '/add-dir <path>', alias: '', badge: '项目', desc: '将指定目录路径添加到当前活跃工作区，AGY 可以读取并操作其中的所有文件。', scene: '需要 AGY 访问工作区之外的某个目录（如共享配置库）时临时扩展访问范围。' },
  // 工作流专属
  { cmd: '/fast', alias: '', badge: '工作流', desc: '启用"快速模式"，AGY 将跳过多轮推理计划直接执行，速度更快但可能减少思考深度。', scene: '任务明确且简单，不需要复杂计划，直接快速执行以节省时间。' },
  { cmd: '/planning', alias: '', badge: '工作流', desc: '开启多轮计划生成模式，AGY 会在执行前制定详细的分步计划，适合复杂工程任务。', scene: '面对复杂架构改造或多文件联动修改时，先让 AGY 制定计划，确认后再执行。' },
  // Antigravity 专属特色命令
  { cmd: '/goal', alias: '', badge: '工作流', desc: '开启"目标模式"，AGY 将制定分步计划并持续自主执行，直到彻底完成目标，支持长时间无人值守运行。', scene: '下班前交给 AGY 一个巨大的重构任务，让它通宵自主跑完，早上看结果。' },
  { cmd: '/schedule', alias: '', badge: '调度', desc: '设置循环 Cron 定时任务或单次延时任务，AGY 会在指定时间自动唤醒并执行任务。', scene: '让 AGY 每天早上 9 点自动拉取 GitHub Issues 并整理成今日待办清单。' },
  { cmd: '/grill-me', alias: '', badge: '工作流', desc: '开启"拷问模式"，AGY 通过一系列交互式提问逐步挖掘你的需求细节，最终形成精确的设计文档或任务描述。', scene: '你有一个模糊的想法但不知道怎么表达，让 AGY 反过来引导你把需求说清楚。' },
  { cmd: '/teamwork-preview', alias: '', badge: '多代理', desc: '多智能体协作预览，展示一支自治代理团队（多个 Subagent 并行分工）如何协作完成大型项目。', scene: '面对超大型架构设计时，让 5 个不同方向的 Agent 同时并行工作，大幅缩短完成时间。' },
  { cmd: '/learn', alias: '', badge: '记忆', desc: '固化学习经验，让系统永久记住你刚才纠正或教给它的行为模式，以后自动应用，无需重复教学。', scene: '花半小时教 AGY 如何配置公司内部的私有库，让它永久记住，下次不用再教。' },
];

// ─────────────────────────────────────────────────────────────────────────────
// 横向对比表数据
// ─────────────────────────────────────────────────────────────────────────────
const COMPARE_ROWS = [
  { feature: '内置命令总数', claude: `${CLAUDE_COMMANDS.length} 个`, codex: `${CODEX_COMMANDS.length} 个`, agy: `${AGY_COMMANDS.length} 个 (+ Skills 自定义)` },
  { feature: '清空上下文', claude: '/clear（别名 /new /reset）', codex: '/clear 或 /new', agy: '/clear' },
  { feature: '智能压缩上下文', claude: '/compact [自定义指令]', codex: '/compact', agy: '无（依赖分支隔离）' },
  { feature: '查看上下文用量', claude: '/context（可视化颜色图）', codex: '/status（含 token 用量）', agy: '无专用命令' },
  { feature: '会话分叉/分支', claude: '/branch 或 /fork', codex: '/fork', agy: '/fork 或 /branch' },
  { feature: '会话重命名', claude: '/rename', codex: '无', agy: '/rename' },
  { feature: '历史会话恢复', claude: '/history', codex: '无', agy: '/resume 或 /switch' },
  { feature: '回滚/撤销操作', claude: '/rewind 或 /checkpoint', codex: '无', agy: '/rewind 或 /undo' },
  { feature: '切换 AI 模型', claude: '/model（会话中途切换）', codex: '/model', agy: '/model（全局持久生效）' },
  { feature: '查看代码差异', claude: '/diff（交互式审查）', codex: '/diff（含未跟踪文件）', agy: '/diff（统一差异格式）' },
  { feature: '代码审查', claude: '/review 或 /code-review', codex: '/review', agy: '无' },
  { feature: '规划模式', claude: '/plan（不执行只规划）', codex: '无', agy: '/planning（多轮计划生成）' },
  { feature: '快速执行模式', claude: '无', codex: '无', agy: '/fast（跳过推理计划）' },
  { feature: 'Git 提交', claude: '/commit（自动生成 message）', codex: '无', agy: '无' },
  { feature: 'PR 管理', claude: '/pr', codex: '无', agy: '无' },
  { feature: '后台顺便提问', claude: '/btw', codex: '无', agy: '/btw' },
  { feature: '查看子任务状态', claude: '/tasks', codex: '/agent（多线程管理）', agy: '/agents（面板查看）' },
  { feature: '项目初始化', claude: '/init（生成 CLAUDE.md）', codex: '无', agy: '无' },
  { feature: '编辑记忆文件', claude: '/memory（CLAUDE.md）', codex: '无', agy: '/learn（行为记忆固化）' },
  { feature: '添加工作目录', claude: '/add-dir', codex: '无', agy: '/add-dir' },
  { feature: '打开文件到编辑器', claude: '/open', codex: '无', agy: '/open' },
  { feature: 'MCP 服务器管理', claude: '/mcp（一等公民支持）', codex: '/mcp', agy: '/mcp' },
  { feature: 'IDE 上下文引入', claude: '无', codex: '/ide（引入编辑器当前状态）', agy: '无' },
  { feature: 'Apps 连接器', claude: '无', codex: '/apps（GitHub/Jira/Linear 等）', agy: '无' },
  { feature: '插件管理', claude: '无', codex: '/plugins', agy: '无' },
  { feature: 'Hooks 管理', claude: '无', codex: '/hooks', agy: '/hooks' },
  { feature: 'Skills 浏览', claude: '无', codex: '/skills', agy: 'Skills 系统（@ 引用）' },
  { feature: '权限动态调整', claude: '/config（全局配置）', codex: '/permissions（会话中实时调整）', agy: '/permissions（三档预设切换）' },
  { feature: '沙箱目录授权', claude: '无', codex: '/sandbox-add-read-dir', agy: '无' },
  { feature: '快捷键自定义', claude: '无', codex: '/keymap 或 /keybindings', agy: '/keybindings' },
  { feature: 'Vim 输入模式', claude: '无', codex: '/vim', agy: '无' },
  { feature: '查询 API 费用', claude: '/cost 或 /usage', codex: '/status（含费用）', agy: '无' },
  { feature: '账户登录/登出', claude: '/login / /logout', codex: '无专用命令', agy: '/logout' },
  { feature: '主题切换', claude: '/theme', codex: '无', agy: '通过 /config 设置' },
  { feature: '长期目标自主执行', claude: '无', codex: '/goal（支持 pause/resume）', agy: '/goal（多 Subagent 并行）' },
  { feature: '定时/后台调度', claude: '无', codex: '无', agy: '/schedule（原生 Cron）' },
  { feature: '需求拷问引导', claude: '无', codex: '无', agy: '/grill-me' },
  { feature: '多代理团队预览', claude: '无', codex: '部分（/agent 多线程）', agy: '/teamwork-preview' },
  { feature: '复制最近输出', claude: '无', codex: '/copy', agy: '无' },
  { feature: 'Bug 报告', claude: '/bug（含诊断日志）', codex: '无', agy: '无' },
  { feature: '产品反馈', claude: '/feedback', codex: '无', agy: '无' },
  { feature: '立即停止操作', claude: '/stop', codex: '无（Ctrl+C）', agy: 'Ctrl+C / Ctrl+D' },
  { feature: '自定义命令扩展', claude: '.claude/commands/*.md', codex: '~/.codex/prompts/*.md', agy: '~/.agents/skills/ (SKILL.md)' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Badge 颜色
// ─────────────────────────────────────────────────────────────────────────────
const BADGE_COLORS: Record<string, { dark: string, light: string }> = {
  会话: { dark: 'bg-blue-500/20 text-blue-300 border-blue-500/30', light: 'bg-blue-100 text-blue-700 border-blue-300' },
  模型: { dark: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30', light: 'bg-indigo-100 text-indigo-700 border-indigo-300' },
  代码: { dark: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30', light: 'bg-cyan-100 text-cyan-700 border-cyan-300' },
  工具: { dark: 'bg-teal-500/20 text-teal-300 border-teal-500/30', light: 'bg-teal-100 text-teal-700 border-teal-300' },
  项目: { dark: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', light: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  集成: { dark: 'bg-green-500/20 text-green-300 border-green-500/30', light: 'bg-green-100 text-green-700 border-green-300' },
  配置: { dark: 'bg-gray-500/20 text-gray-300 border-gray-500/30', light: 'bg-gray-100 text-gray-700 border-gray-300' },
  安全: { dark: 'bg-rose-500/20 text-rose-300 border-rose-500/30', light: 'bg-rose-100 text-rose-700 border-rose-300' },
  账单: { dark: 'bg-amber-500/20 text-amber-300 border-amber-500/30', light: 'bg-amber-100 text-amber-700 border-amber-300' },
  账户: { dark: 'bg-slate-500/20 text-slate-300 border-slate-500/30', light: 'bg-slate-100 text-slate-700 border-slate-300' },
  工作流: { dark: 'bg-orange-500/20 text-orange-300 border-orange-500/30', light: 'bg-orange-100 text-orange-700 border-orange-300' },
  调度: { dark: 'bg-purple-500/20 text-purple-300 border-purple-500/30', light: 'bg-purple-100 text-purple-700 border-purple-300' },
  多代理: { dark: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30', light: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-300' },
  代理: { dark: 'bg-sky-500/20 text-sky-300 border-sky-500/30', light: 'bg-sky-100 text-sky-700 border-sky-300' },
  记忆: { dark: 'bg-lime-500/20 text-lime-300 border-lime-500/30', light: 'bg-lime-100 text-lime-700 border-lime-300' },
  控制: { dark: 'bg-red-500/20 text-red-300 border-red-500/30', light: 'bg-red-100 text-red-700 border-red-300' },
  信息: { dark: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30', light: 'bg-zinc-100 text-zinc-700 border-zinc-300' },
  其他: { dark: 'bg-pink-500/20 text-pink-300 border-pink-500/30', light: 'bg-pink-100 text-pink-700 border-pink-300' },
};

// ─────────────────────────────────────────────────────────────────────────────
// 命令卡片
// ─────────────────────────────────────────────────────────────────────────────
function CmdCard({
  cmd, alias, badge, desc, scene,
  themeColor,
}: {
  cmd: string; alias: string; badge: string; desc: string; scene: string;
  themeColor: 'violet' | 'green' | 'blue';
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const colorMap = {
    violet: { cmd: isDark ? 'text-violet-400' : 'text-violet-700', border: isDark ? 'border-violet-500/15 hover:border-violet-500/35' : 'border-violet-200 hover:border-violet-400', bg: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(139,92,246,0.08)' },
    green: { cmd: isDark ? 'text-green-400' : 'text-green-700', border: isDark ? 'border-green-500/15 hover:border-green-500/35' : 'border-green-200 hover:border-green-400', bg: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(34,197,94,0.08)' },
    blue: { cmd: isDark ? 'text-blue-400' : 'text-blue-700', border: isDark ? 'border-blue-500/15 hover:border-blue-500/35' : 'border-blue-200 hover:border-blue-400', bg: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(59,130,246,0.08)' },
  };
  const colors = colorMap[themeColor];

  return (
    <div
      className={`border ${colors.border} hover:scale-[1.01] transition-all duration-200 rounded-xl p-5`}
      style={{ background: 'var(--bg-card)', borderColor: undefined }}
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <code
          className={`font-mono text-sm font-bold ${colors.cmd} px-2.5 py-1 rounded-lg`}
          style={{ background: colors.bg, border: '1px solid var(--border-subtle)' }}
        >
          {cmd}
        </code>
        {alias && (
          <span className="text-xs font-mono" style={{ color: 'var(--text-faint)' }}>别名: {alias}</span>
        )}
        <span className={`ml-auto text-[11px] px-2 py-0.5 rounded-full border font-medium shrink-0 ${
          BADGE_COLORS[badge]
            ? (isDark ? BADGE_COLORS[badge].dark : BADGE_COLORS[badge].light)
            : (isDark ? 'bg-white/10 text-white/40 border-white/10' : 'bg-gray-100 text-gray-600 border-gray-200')
        }`}>
          {badge}
        </span>
      </div>
      <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
      <div className="rounded-lg px-4 py-3" style={{ background: isDark ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.04)', border: '1px solid var(--border-subtle)' }}>
        <span className="text-[10px] uppercase tracking-widest font-semibold mr-2" style={{ color: 'var(--text-faint)' }}>场景</span>
        <span className="text-xs italic" style={{ color: 'var(--text-muted)' }}>{scene}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 主页面
// ─────────────────────────────────────────────────────────────────────────────
export default function DocsPage() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'claude' | 'codex' | 'agy' | 'compare'>('claude');
  const [filterBadge, setFilterBadge] = useState<string>('全部');

  const tabs = [
    { id: 'claude' as const, label: 'Claude Code', count: CLAUDE_COMMANDS.length, color: 'text-violet-400', active: 'border-violet-500', bar: 'bg-violet-500' },
    { id: 'codex' as const, label: 'Codex CLI', count: CODEX_COMMANDS.length, color: 'text-green-400', active: 'border-green-500', bar: 'bg-green-500' },
    { id: 'agy' as const, label: 'Antigravity CLI', count: AGY_COMMANDS.length, color: 'text-blue-400', active: 'border-blue-500', bar: 'bg-blue-500' },
    { id: 'compare' as const, label: '横向对比', count: COMPARE_ROWS.length, color: 'text-amber-400', active: 'border-amber-500', bar: 'bg-amber-500' },
  ];

  const currentCmds =
    activeTab === 'claude' ? CLAUDE_COMMANDS :
    activeTab === 'codex' ? CODEX_COMMANDS :
    activeTab === 'agy' ? AGY_COMMANDS : [];

  const allBadges = activeTab !== 'compare'
    ? ['全部', ...Array.from(new Set(currentCmds.map(c => c.badge)))]
    : [];

  const filteredCmds = filterBadge === '全部'
    ? currentCmds
    : currentCmds.filter(c => c.badge === filterBadge);

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* 导航栏 */}
      <header
        className="sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300"
        style={{ background: 'var(--bg-nav)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-7xl mx-auto px-5 h-14 flex items-center justify-between">
          <button
            onClick={() => router.push('/hub')}
            className="text-sm flex items-center gap-1.5 transition-colors"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            ← 返回大厅
          </button>
          <span className="font-semibold text-sm tracking-wide" style={{ color: 'var(--text-secondary)' }}>📖 官方操作手册 · 斜杠命令完全参考</span>
          {/* 主题切换 */}
          <button
            onClick={toggle}
            title={isDark ? '切换为亮色主题' : '切换为暗色主题'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all
              ${isDark ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-300 hover:bg-indigo-500/20'
                       : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 shadow-sm'}`}
          >
            <span>{isDark ? '🌙' : '☀️'}</span>
            <span className="hidden sm:inline">{isDark ? '暗色' : '亮色'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-8">
        {/* Tabs */}
        <div className="flex gap-1 mb-8 rounded-xl p-1" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setFilterBadge('全部'); }}
              className={`flex-1 flex flex-col items-center py-2.5 px-3 rounded-lg transition-all duration-200 text-sm font-semibold
                ${activeTab === tab.id ? tab.color : ''}`}
              style={{
                background: activeTab === tab.id ? 'var(--bg-card-hover)' : 'transparent',
                color: activeTab === tab.id ? undefined : 'var(--text-muted)'
              }}
            >
              <span>{tab.label}</span>
              <span className="text-[11px] font-normal mt-0.5" style={{ opacity: activeTab === tab.id ? 0.8 : 0.6 }}>
                {tab.id === 'compare' ? `${tab.count} 项对比` : `${tab.count} 个命令`}
              </span>
            </button>
          ))}
        </div>

        {/* ── Claude Code ──────────────────────────────────────────── */}
        {activeTab === 'claude' && (
          <div className="animate-in fade-in duration-300">
            <div className="mb-6">
              <h1 className="text-2xl font-black mb-1">
                <span className="text-violet-500">Claude Code</span>
                <span style={{ color: 'var(--text-primary)' }}> 斜杠命令完全参考</span>
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Anthropic 出品 · {CLAUDE_COMMANDS.length} 个内置命令 · 上下文管理最完善 · MCP 生态一等公民</p>
            </div>

            {/* 分类筛选 */}
            <div className="flex flex-wrap gap-2 mb-6">
              {allBadges.map(b => (
                <button key={b} onClick={() => setFilterBadge(b)}
                  className={`text-xs px-3 py-1 rounded-full border transition-all ${
                    filterBadge === b
                      ? (isDark ? 'bg-violet-500/20 text-violet-300 border-violet-500/40' : 'bg-violet-100 text-violet-700 border-violet-300')
                      : (isDark ? 'bg-white/[0.03] text-white/40 border-white/10 hover:text-white/60' : 'bg-gray-50 text-gray-500 border-gray-200 hover:text-gray-700')
                  }`}>
                  {b} {b !== '全部' ? `(${CLAUDE_COMMANDS.filter(c => c.badge === b).length})` : `(${CLAUDE_COMMANDS.length})`}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filteredCmds.map(c => (
                <CmdCard key={c.cmd} {...c} themeColor="violet" />
              ))}
            </div>

            <div className={`mt-10 border rounded-2xl p-6 text-center ${isDark ? 'bg-violet-900/10 border-violet-500/20' : 'bg-violet-50 border-violet-200'}`}>
              <div className="text-2xl mb-2">🛠️</div>
              <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>自定义命令扩展</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>在 <code className={`${isDark ? 'text-violet-300' : 'text-violet-700'}`}>.claude/commands/</code> 目录下创建 <code className={`${isDark ? 'text-violet-300' : 'text-violet-700'}`}>.md</code> 文件，文件名即命令名，变成你独有的斜杠命令。</p>
            </div>
          </div>
        )}

        {/* ── Codex CLI ─────────────────────────────────────────────── */}
        {activeTab === 'codex' && (
          <div className="animate-in fade-in duration-300">
            <div className="mb-6">
              <h1 className="text-2xl font-black mb-1">
                <span className="text-green-500">OpenAI Codex CLI</span>
                <span style={{ color: 'var(--text-primary)' }}> 斜杠命令完全参考</span>
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>OpenAI 出品 · {CODEX_COMMANDS.length} 个内置命令 · IDE 深度集成 · Apps 连接器生态</p>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {allBadges.map(b => (
                <button key={b} onClick={() => setFilterBadge(b)}
                  className={`text-xs px-3 py-1 rounded-full border transition-all ${
                    filterBadge === b
                      ? (isDark ? 'bg-green-500/20 text-green-300 border-green-500/40' : 'bg-green-100 text-green-700 border-green-300')
                      : (isDark ? 'bg-white/[0.03] text-white/40 border-white/10 hover:text-white/60' : 'bg-gray-50 text-gray-500 border-gray-200 hover:text-gray-700')
                  }`}>
                  {b} {b !== '全部' ? `(${CODEX_COMMANDS.filter(c => c.badge === b).length})` : `(${CODEX_COMMANDS.length})`}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filteredCmds.map(c => (
                <CmdCard key={c.cmd} {...c} themeColor="green" />
              ))}
            </div>

            <div className={`mt-10 border rounded-2xl p-6 text-center ${isDark ? 'bg-green-900/10 border-green-500/20' : 'bg-green-50 border-green-200'}`}>
              <div className="text-2xl mb-2">🔌</div>
              <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>自定义提示命令</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>在 <code className={`${isDark ? 'text-green-300' : 'text-green-700'}`}>~/.codex/prompts/</code> 下创建 <code className={`${isDark ? 'text-green-300' : 'text-green-700'}`}>.md</code> 文件，如 <code className={`${isDark ? 'text-green-300' : 'text-green-700'}`}>deploy.md</code> → <code className={`${isDark ? 'text-green-300' : 'text-green-700'}`}>/deploy</code>。</p>
            </div>
          </div>
        )}

        {/* ── Antigravity CLI ───────────────────────────────────────── */}
        {activeTab === 'agy' && (
          <div className="animate-in fade-in duration-300">
            <div className="mb-6">
              <h1 className="text-2xl font-black mb-1">
                <span className="text-blue-500">Antigravity CLI (AGY)</span>
                <span style={{ color: 'var(--text-primary)' }}> 斜杠命令完全参考</span>
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Google DeepMind 出品 · {AGY_COMMANDS.length} 个内置命令 · 输入 / 可见全部命令（含已安装 Skills）
              </p>
              <div className={`mt-2 inline-block border rounded-lg px-3 py-1.5 text-xs ${isDark ? 'bg-blue-500/10 border-blue-500/20 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
                💡 你看到的 66 个命令 = {AGY_COMMANDS.length} 个内置命令 + 已安装的 Skills（lark-*、computer-* 等自定义技能）
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {allBadges.map(b => (
                <button key={b} onClick={() => setFilterBadge(b)}
                  className={`text-xs px-3 py-1 rounded-full border transition-all ${
                    filterBadge === b
                      ? (isDark ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' : 'bg-blue-100 text-blue-700 border-blue-300')
                      : (isDark ? 'bg-white/[0.03] text-white/40 border-white/10 hover:text-white/60' : 'bg-gray-50 text-gray-500 border-gray-200 hover:text-gray-700')
                  }`}>
                  {b} {b !== '全部' ? `(${AGY_COMMANDS.filter(c => c.badge === b).length})` : `(${AGY_COMMANDS.length})`}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filteredCmds.map(c => (
                <CmdCard key={c.cmd} {...c} themeColor="blue" />
              ))}
            </div>

            <div className={`mt-10 border rounded-2xl p-6 text-center ${isDark ? 'bg-blue-900/10 border-blue-500/20' : 'bg-blue-50 border-blue-200'}`}>
              <div className="text-2xl mb-2">⚡</div>
              <h3 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>自定义 Skills 命令</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>在 <code className={`${isDark ? 'text-blue-300' : 'text-blue-700'}`}>~/.agents/skills/</code> 下创建包含 <code className={`${isDark ? 'text-blue-300' : 'text-blue-700'}`}>SKILL.md</code> 的文件夹，AGY 自动识别为可调用的斜杠命令。</p>
            </div>
          </div>
        )}

        {/* ── 横向对比 ──────────────────────────────────────────────── */}
        {activeTab === 'compare' && (
          <div className="animate-in fade-in duration-300">
            <div className="mb-6">
              <h1 className="text-2xl font-black mb-1">
                <span className="text-amber-500">三大 CLI</span>
                <span style={{ color: 'var(--text-primary)' }}> 斜杠命令横向对比</span>
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>以功能维度为主轴，逐项对比全部斜杠命令的异同。灰色斜体"无"代表该工具不具备此能力。</p>
            </div>

            {/* 汇总统计 */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Claude Code', count: CLAUDE_COMMANDS.length, color: 'violet', maker: 'Anthropic', strong: '上下文管理 · MCP · Git 集成' },
                { label: 'Codex CLI', count: CODEX_COMMANDS.length, color: 'green', maker: 'OpenAI', strong: 'IDE 集成 · Apps · 多线程代理' },
                { label: 'Antigravity CLI', count: AGY_COMMANDS.length, color: 'blue', maker: 'Google DeepMind', strong: '后台调度 · 多 Subagent · /grill-me' },
              ].map(({ label, count, color, maker, strong }) => (
                <div key={label} className={`border rounded-xl p-4 text-center ${isDark ? `bg-${color}-500/[0.06] border-${color}-500/20` : `bg-${color}-50 border-${color}-200`}`}>
                  <div className={`text-4xl font-black text-${color}-500`}>{count}</div>
                  <div className="text-sm font-semibold mt-1" style={{ color: 'var(--text-secondary)' }}>{label}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-faint)' }}>{maker}</div>
                  <div className={`text-xs mt-2 leading-relaxed ${isDark ? `text-${color}-300/70` : `text-${color}-700/80`}`}>{strong}</div>
                </div>
              ))}
            </div>

            {/* 对比表 */}
            <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }}>
                    <th className="px-4 py-3 text-xs uppercase tracking-widest font-semibold w-44" style={{ color: 'var(--text-muted)' }}>功能维度</th>
                    <th className="px-4 py-3 text-violet-500 text-xs uppercase tracking-widest font-semibold">Claude Code</th>
                    <th className="px-4 py-3 text-green-500 text-xs uppercase tracking-widest font-semibold">Codex CLI</th>
                    <th className="px-4 py-3 text-blue-500 text-xs uppercase tracking-widest font-semibold">Antigravity CLI</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {COMPARE_ROWS.map((row, i) => (
                    <tr key={i} className="transition-colors" style={{ backgroundColor: i % 2 === 0 ? 'var(--bg-base)' : 'var(--bg-card-hover)' }}>
                      <td className="px-4 py-3 font-medium text-xs align-top leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{row.feature}</td>
                      {[row.claude, row.codex, row.agy].map((val, j) => (
                        <td key={j} className={`px-4 py-3 text-xs align-top leading-relaxed font-mono`} style={{ color: val.startsWith('无') ? 'var(--text-faint)' : 'var(--text-primary)', fontStyle: val.startsWith('无') ? 'italic' : 'normal' }}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 三强总结 */}
            <div className="grid md:grid-cols-3 gap-4 mt-8">
              <div className={`border rounded-xl p-5 ${isDark ? 'bg-violet-900/10 border-violet-500/20' : 'bg-violet-50 border-violet-200'}`}>
                <div className="text-violet-500 font-bold mb-3">🔮 Claude Code 独占亮点</div>
                <ul className="text-xs space-y-1.5 list-disc list-inside leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <li>/compact 可附加自定义保留指令</li>
                  <li>/context 可视化 Token 用量</li>
                  <li>/init 自动生成 CLAUDE.md</li>
                  <li>/commit 自动生成规范 commit</li>
                  <li>/pr 快速创建 Pull Request</li>
                  <li>/bug 含诊断日志的 Bug 上报</li>
                  <li>MCP 一等公民支持，生态最丰富</li>
                </ul>
              </div>
              <div className={`border rounded-xl p-5 ${isDark ? 'bg-green-900/10 border-green-500/20' : 'bg-green-50 border-green-200'}`}>
                <div className="text-green-500 font-bold mb-3">⚙️ Codex CLI 独占亮点</div>
                <ul className="text-xs space-y-1.5 list-disc list-inside leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <li>/ide 深度引入 IDE 编辑器状态</li>
                  <li>/apps 生态连接器（Jira/Linear 等）</li>
                  <li>/vim 专为 Vim 用户设计</li>
                  <li>/sandbox-add-read-dir 沙箱目录授权</li>
                  <li>/copy 一键复制输出到剪贴板</li>
                  <li>/permissions 会话中实时调整权限</li>
                  <li>/goal 支持 pause/resume 控制</li>
                </ul>
              </div>
              <div className={`border rounded-xl p-5 ${isDark ? 'bg-blue-900/10 border-blue-500/20' : 'bg-blue-50 border-blue-200'}`}>
                <div className="text-blue-500 font-bold mb-3">🚀 Antigravity 独占亮点</div>
                <ul className="text-xs space-y-1.5 list-disc list-inside leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <li>/schedule 原生 Cron 后台定时任务</li>
                  <li>/grill-me 需求拷问引导模式</li>
                  <li>/teamwork-preview 多 Subagent 并行</li>
                  <li>/learn 永久行为记忆固化</li>
                  <li>/fast 快速模式跳过推理计划</li>
                  <li>/agents 面板化管理所有子代理</li>
                  <li>Skills 系统：自定义命令直接显示在 / 菜单</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
