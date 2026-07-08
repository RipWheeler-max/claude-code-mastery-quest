# Claude Code Mastery Quest

一个面向中文用户的 Claude Code 游戏化学习应用。项目把 AI 编程助手的常见工作流拆成可互动的任务、关卡、技能树和命令手册，让用户在真实场景里练习提示词、终端命令、上下文管理、调试和项目协作。

## 功能亮点

- 18 个剧情化任务：从启动 Claude Code、停止误操作、清理上下文，到多文件协作和部署流程。
- 16 个进阶关卡：覆盖基础使用、控制 AI、协作开发和大师之路四个阶段。
- 游戏化成长系统：XP、等级、连续通关、徽章、技能树和个人档案。
- 终端交互模拟：每个任务包含命令校验、模拟输出、提示和通关反馈。
- AI CLI 命令手册：内置 Claude Code、Codex CLI、Antigravity CLI 的斜杠命令对照。
- 本地进度保存：使用 `localStorage` 存储用户进度，无需后端服务即可运行。
- 深浅色主题：通过全局主题上下文在暗色和亮色模式间切换。

## 技术栈

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- Framer Motion
- React Icons
- React Syntax Highlighter

## 快速开始

### 环境要求

- Node.js 18 或更高版本
- npm

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

### 生产构建

```bash
npm run build
npm start
```

### 代码检查

```bash
npm run lint
```

## 环境变量

项目当前可以不配置环境变量直接运行。若需要预留配置，可以复制示例文件：

```bash
cp .env.local.example .env.local
```

`.env.local` 不会提交到 Git。

## 项目结构

```text
.
├── app/                    # Next.js App Router 页面
│   ├── page.tsx            # 首页
│   ├── hub/page.tsx        # 任务中心
│   ├── mission/[id]/       # 任务交互页
│   ├── map/page.tsx        # 关卡地图
│   ├── level/[id]/         # 关卡练习页
│   ├── skills/page.tsx     # 技能树
│   ├── profile/page.tsx    # 个人档案
│   └── docs/page.tsx       # AI CLI 命令手册
├── components/             # 复用 UI 组件
├── data/                   # 任务、关卡、技能和模板数据
├── docs/                   # 补充文档
├── lib/                    # 游戏逻辑、存储、评估器和主题
├── PRODUCT_DESIGN.md       # 产品设计文档
├── vercel.json             # Vercel 部署配置
└── README.md
```

## 核心数据

- `data/missions.json`：任务中心的数据源，包含 18 个剧情任务、步骤、提示、奖励和知识点。
- `data/levels.json`：关卡地图的数据源，包含 16 个进阶关卡。
- `data/skills.json`：技能树配置。
- `data/templates.json`：Prompt 模板库。

## 主要路由

| 路由 | 说明 |
| --- | --- |
| `/` | 首页和开始入口 |
| `/hub` | 任务中心，展示 18 个真实工作场景 |
| `/mission/[id]` | 剧情任务交互页 |
| `/map` | 关卡地图 |
| `/level/[id]` | 传统关卡练习页 |
| `/skills` | 技能树 |
| `/profile` | 个人档案、等级和徽章 |
| `/docs` | AI CLI 斜杠命令手册 |

## 开发说明

### 添加新任务

1. 在 `data/missions.json` 中追加任务。
2. 为任务配置 `steps`、`knowledge`、`completionMessage` 和 `reward`。
3. 如果新增分类，同步更新 `categories` 和页面样式映射。

### 添加新关卡

1. 在 `data/levels.json` 中追加关卡配置。
2. 根据需要更新 `data/skills.json` 或 `data/templates.json`。
3. 运行 `npm run dev` 检查地图和关卡页表现。

### 修改评估逻辑

- `lib/terminal.ts`：任务命令校验。
- `lib/evaluator.ts`：Prompt 评分和反馈。
- `lib/player.ts`：任务中心玩家进度。
- `lib/game.ts`：传统关卡系统状态。

## 部署

项目包含 `vercel.json`，可以直接部署到 Vercel。

1. 将代码推送到 GitHub。
2. 在 Vercel 导入仓库。
3. Framework 选择 Next.js。
4. Build Command 使用 `npm run build`。
5. Output Directory 使用 `.next`。

## 开源协议

本项目使用 MIT License，详见 `LICENSE`。

## 贡献

欢迎通过 Issue 或 Pull Request 反馈问题、补充任务、优化交互和改进文档。
