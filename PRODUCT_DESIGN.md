# Claude Code Mastery Quest - 产品设计文档

## 1. 产品总览

### 产品定位
- **名称**: Claude Code Mastery Quest
- **类型**: 关卡式学习游戏 Web 应用
- **目标用户**: 编程小白（零基础到初级）
- **核心价值**: 通过游戏化任务驱动，掌握 AI 辅助开发技能

### 产品目标
帮助用户从"不会使用 Claude Code"到"能独立完成 AI 辅助开发任务"，通过 15+ 递进式关卡，每个关卡都是真实开发场景。

### 核心设计原则
1. **学习 = 做任务**，不是看内容
2. **AI = 教练**，不是答案机器
3. 每关必须是**真实开发场景**
4. 所有知识必须通过**"操作"**获得
5. 所有反馈必须**引导思考**，不直接给答案

---

## 2. Web 应用结构设计

### 页面结构

```
┌─────────────────────────────────────────────────────────────┐
│                      首页 (Landing)                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  游戏介绍 + Start 按钮                                 │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    主地图页 (World Map)                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  ┌─────┐    ┌─────┐    ┌─────┐    ┌─────┐            │  │
│  │  │  1  │───→│  2  │───→│  3  │───→│  4  │ ...        │  │
│  │  └─────┘    └─────┘    └─────┘    └─────┘            │  │
│  │       ↕           ↕           ↕                       │  │
│  │  [技能树]    [进度]      [奖励]                        │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   关卡执行页 (Level Play)                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 左侧:              │  右侧:                           │  │
│  │ ┌───────────────┐  │  ┌───────────────────────────┐  │  │
│  │ │ 任务描述区     │  │  │ Prompt 输入区              │  │  │
│  │ │ - 场景        │  │  │ ┌───────────────────────┐  │  │  │
│  │ │ - 目标        │  │  │ │ 输入你的 prompt...    │  │  │  │
│  │ │ - 提示        │  │  │ └───────────────────────┘  │  │  │
│  │ └───────────────┘  │  │ [提交]                    │  │  │
│  │                    │  └───────────────────────────┘  │  │
│  │ ┌───────────────┐  │                                │  │
│  │ │ AI 输出区     │  │  ┌───────────────────────────┐  │  │
│  │ │ Claude Code   │  │  │ 反馈区                    │  │  │
│  │ │ 模拟响应      │  │  │ - 评估结果                │  │  │
│  │ └───────────────┘  │  │ - 提示（非答案）          │  │  │
│  │                    │  │ - 重试按钮                │  │  │
│  │ ┌───────────────┐  │  └───────────────────────────┘  │  │
│  │ │ 通关标准      │  │                                │  │
│  │ └───────────────┘  │  [通关按钮] (条件满足后激活)   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    技能树页 (Skill Tree)                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Prompt Engineering    Debug & Code    AI 协作        │  │
│  │       ┌───┐              ┌───┐          ┌───┐        │  │
│  │       │ ● │              │ ● │          │ ○ │        │  │
│  │       └─┬─┘              └─┬─┘          └─┬─┘        │  │
│  │         ↓                  ↓              ↓          │  │
│  │       ┌───┐              ┌───┐          ┌───┐        │  │
│  │       │ ● │              │ ○ │          │ ○ │        │  │
│  │       └───┘              └───┘          └───┘        │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 页面路由

| 路由 | 页面 | 功能 |
|------|------|------|
| `/` | 首页 | 游戏介绍、开始按钮 |
| `/map` | 主地图 | 关卡节点、进度展示 |
| `/level/[id]` | 关卡执行 | 核心学习界面 |
| `/skills` | 技能树 | 能力展示、解锁进度 |
| `/profile` | 个人中心 | XP、等级、成就 |

---

## 3. XP / Level / 技能树系统

### 3.1 XP 系统

#### XP 获取规则

| 行为 | XP 奖励 | 说明 |
|------|---------|------|
| 完成关卡 | +100 XP | 基础奖励 |
| 高质量 Prompt | +50 XP | AI 评估为优秀 |
| 一次通过 | +30 XP | 无失败重试 |
| 连续通关 | +20 XP | 连续 3 关无失败 |
| 发现隐藏技巧 | +25 XP | 特定关卡彩蛋 |

#### XP 等级对照表

| 等级 | 所需 XP | 累计 XP | 称号 |
|------|---------|---------|------|
| Lv.1 | 0 | 0 | 新手探索者 |
| Lv.2 | 100 | 100 | Prompt 学徒 |
| Lv.3 | 150 | 250 | 代码对话者 |
| Lv.4 | 200 | 450 | AI 协作者 |
| Lv.5 | 300 | 750 | Debug 猎人 |
| Lv.6 | 400 | 1,150 | 任务架构师 |
| Lv.7 | 500 | 1,650 | 流程指挥官 |
| Lv.8 | 600 | 2,250 | 效率大师 |
| Lv.9 | 800 | 3,050 | AI 驯兽师 |
| Lv.10 | 1,000 | 4,050 | 开发大师 |

### 3.2 Level 系统

#### 等级解锁能力

| 等级 | 解锁能力 |
|------|----------|
| Lv.1 | 基础 Prompt 输入 |
| Lv.2 | Prompt 模板库（基础） |
| Lv.3 | 代码高亮显示 |
| Lv.4 | 历史记录查看 |
| Lv.5 | Debug 模式 |
| Lv.6 | 任务拆解助手 |
| Lv.7 | 多文件视图 |
| Lv.8 | 工作流模板 |
| Lv.9 | 高级 Prompt 模板 |
| Lv.10 | 自定义工作流 |

### 3.3 技能树系统

#### 三条主线

```
┌─────────────────────────────────────────────────────────────┐
│                        技能树结构                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐│
│  │ Prompt          │  │ Debug &         │  │ AI 项目     ││
│  │ Engineering     │  │ Code 理解       │  │ 协作        ││
│  └────────┬────────┘  └────────┬────────┘  └──────┬──────┘│
│           │                    │                   │       │
│  ┌────────▼────────┐  ┌────────▼────────┐  ┌──────▼──────┐│
│  │ Lv1: 基础提问   │  │ Lv1: 读懂报错   │  │ Lv1: 单文件 ││
│  │ Lv2: 结构化     │  │ Lv2: 定位问题   │  │ Lv2: 多文件 ││
│  │ Lv3: 上下文     │  │ Lv3: 修复建议   │  │ Lv3: 项目   ││
│  │ Lv4: 高级技巧   │  │ Lv4: 预防性     │  │ Lv4: 工作流 ││
│  └─────────────────┘  └─────────────────┘  └─────────────┘│
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### 技能节点详情

**Prompt Engineering 主线**

| 技能 | 解锁条件 | 效果 |
|------|----------|------|
| 基础提问 | 完成 Lv.1 | 获得提问模板 |
| 结构化表达 | 完成 Lv.3 | 获得结构化 Prompt 模板 |
| 上下文管理 | 完成 Lv.6 | 获得上下文提示 |
| 高级技巧 | 完成 Lv.10 | 获得高级 Prompt 库 |

**Debug & Code 理解主线**

| 技能 | 解锁条件 | 效果 |
|------|----------|------|
| 读懂报错 | 完成 Lv.4 | 获得错误解读助手 |
| 定位问题 | 完成 Lv.7 | 获得问题定位模板 |
| 修复建议 | 完成 Lv.9 | 获得修复建议生成器 |
| 预防性编程 | 完成 Lv.12 | 获得代码审查模板 |

**AI 项目协作主线**

| 技能 | 解锁条件 | 效果 |
|------|----------|------|
| 单文件协作 | 完成 Lv.2 | 获得单文件协作模板 |
| 多文件协作 | 完成 Lv.5 | 获得多文件视图 |
| 项目级协作 | 完成 Lv.8 | 获得项目管理模板 |
| 工作流自动化 | 完成 Lv.13 | 获得工作流编辑器 |

---

## 4. 完整 15+ 关卡设计

### 关卡总览

| 关卡 | 名称 | 难度 | 核心技能 | XP |
|------|------|------|----------|-----|
| Lv.1 | 第一次对话 | ★☆☆☆☆ | 基础提问 | 100 |
| Lv.2 | 让 AI 写代码 | ★☆☆☆☆ | 代码生成 | 100 |
| Lv.3 | 读懂 AI 输出 | ★★☆☆☆ | 输出理解 | 100 |
| Lv.4 | 修复 Bug | ★★☆☆☆ | Debug 基础 | 120 |
| Lv.5 | 重构代码 | ★★☆☆☆ | 代码优化 | 120 |
| Lv.6 | 任务拆解 | ★★★☆☆ | 复杂任务 | 150 |
| Lv.7 | 多文件操作 | ★★★☆☆ | 文件管理 | 150 |
| Lv.8 | 添加功能 | ★★★☆☆ | 功能开发 | 150 |
| Lv.9 | 错误处理 | ★★★★☆ | 异常处理 | 180 |
| Lv.10 | 测试编写 | ★★★★☆ | 测试驱动 | 180 |
| Lv.11 | 项目搭建 | ★★★★☆ | 项目初始化 | 200 |
| Lv.12 | API 开发 | ★★★★☆ | 后端开发 | 200 |
| Lv.13 | 前端对接 | ★★★★★ | 全栈协作 | 220 |
| Lv.14 | 性能优化 | ★★★★★ | 优化技巧 | 220 |
| Lv.15 | 部署上线 | ★★★★★ | 部署流程 | 250 |
| Lv.16 | AI Agent | ★★★★★ | 高级协作 | 300 |

### 详细关卡设计

---

#### Lv.1: 第一次对话

**基本信息**
- **场景**: 你刚安装好 Claude Code，想要了解它能做什么
- **学习目标**: 学会用自然语言与 AI 对话
- **预计时间**: 5-10 分钟

**任务描述**
```
欢迎来到 Claude Code 的世界！

你的第一个任务很简单：向 Claude Code 打个招呼，
让它介绍一下自己能帮你做什么。

提示：就像和一个新朋友聊天一样，自然地提问就好。
```

**用户任务**
- 输入一个自然语言问题，询问 Claude Code 的功能

**Prompt 引导方向**
- 可以问："你能帮我做什么？"
- 可以问："介绍一下你的功能"
- 可以问："我想学编程，你能帮我吗？"

**Claude Code 模拟响应**
```
你好！我是 Claude Code，一个 AI 编程助手。

我可以帮你：
1. 📝 编写代码 - 告诉我你想实现什么功能
2. 🐛 修复 Bug - 把错误信息发给我
3. 📖 解释代码 - 让我帮你理解代码逻辑
4. 🔄 重构代码 - 让代码更简洁高效
5. 🧪 编写测试 - 确保代码质量

你想从哪个开始？
```

**通关标准**
- [x] 用户输入了自然语言问题
- [x] 问题包含询问功能/能力的意图
- [x] 输入长度 > 5 个字符

**常见错误**
1. 输入太短（如 "hi"）
2. 输入无意义字符
3. 使用过于技术化的术语

**AI 纠错提示**
- 如果输入太短："试着问得更具体一些，比如'你能帮我做什么？'"
- 如果输入无意义："用自然的语言提问，就像和朋友聊天一样"
- 如果使用术语："不需要专业术语，用日常语言就好"

**奖励**
- XP: +100
- 解锁: Prompt 模板 #1 - "基础提问模板"

---

#### Lv.2: 让 AI 写代码

**基本信息**
- **场景**: 你想让 Claude Code 帮你写一段简单的代码
- **学习目标**: 学会描述需求让 AI 生成代码
- **预计时间**: 10-15 分钟

**任务描述**
```
现在让我们来点实际的！

任务：让 Claude Code 帮你写一个 Python 函数，
功能是计算两个数的和。

关键：要清楚地告诉 AI 你想要什么。
```

**用户任务**
- 输入 Prompt，让 Claude Code 生成一个加法函数

**Prompt 引导方向**
- 应该包含：编程语言（Python）
- 应该包含：函数功能（计算两个数的和）
- 应该包含：输入输出（两个参数，返回和）

**Claude Code 模拟响应**
```python
def add_numbers(a, b):
    """
    计算两个数的和

    参数:
        a: 第一个数
        b: 第二个数

    返回:
        两数之和
    """
    return a + b

# 使用示例
result = add_numbers(3, 5)
print(f"3 + 5 = {result}")  # 输出: 3 + 5 = 8
```

**通关标准**
- [x] Prompt 中提到了 Python
- [x] Prompt 中提到了"加法"或"求和"
- [x] Prompt 明确表达了要写函数/代码

**常见错误**
1. 没有指定编程语言
2. 需求描述模糊（如 "写个计算"）
3. 没有说明是函数还是脚本

**AI 纠错提示**
- 没指定语言："你想用什么编程语言？Python、JavaScript 还是其他？"
- 需求模糊："具体想计算什么？加法、减法还是其他运算？"
- 没说明形式："你想要一个可复用的函数，还是一段直接运行的脚本？"

**奖励**
- XP: +100
- 解锁: Prompt 模板 #2 - "代码生成模板"
- 解锁: 技能树节点 - "Prompt 基础提问"

---

#### Lv.3: 读懂 AI 输出

**基本信息**
- **场景**: Claude Code 给你一段代码，你需要理解它
- **学习目标**: 学会让 AI 解释代码
- **预计时间**: 10-15 分钟

**任务描述**
```
Claude Code 给了你一段代码，但你看不太懂。

任务：让 Claude Code 解释下面这段代码的作用。

```python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)
```

提示：直接问 "这段代码是做什么的？"
```

**用户任务**
- 输入 Prompt，让 Claude Code 解释给定的代码

**Prompt 引导方向**
- 可以问："这段代码是做什么的？"
- 可以问："解释一下这个函数"
- 可以问："fibonacci 是什么意思？"

**Claude Code 模拟响应**
```
这段代码实现了**斐波那契数列**的计算。

## 代码解析

```python
def fibonacci(n):
    if n <= 1:        # 基础情况：n=0 或 n=1
        return n
    return fibonacci(n-1) + fibonacci(n-2)  # 递归调用
```

## 斐波那契数列

斐波那契数列是：0, 1, 1, 2, 3, 5, 8, 13, 21...

规则：每个数等于前两个数之和

## 运行示例

- fibonacci(0) = 0
- fibonacci(1) = 1
- fibonacci(5) = 5
- fibonacci(10) = 55

## 注意事项

这段代码使用递归，效率较低。
对于大数值，建议使用循环或缓存优化。
```

**通关标准**
- [x] Prompt 中提到了"解释"或"是什么"
- [x] Prompt 中引用了代码内容（如函数名、功能）
- [x] 表达了想要理解代码的意图

**常见错误**
1. 直接问 "这是什么"（太模糊）
2. 没有提供代码上下文
3. 问的是如何运行，而非如何理解

**AI 纠错提示**
- 太模糊："具体想了解代码的哪部分？功能、逻辑还是原理？"
- 没上下文："把代码一起发给我，我才能帮你解释"
- 问运行："你是想理解代码，还是想运行它？"

**奖励**
- XP: +100
- 解锁: 代码高亮显示功能

---

#### Lv.4: 修复 Bug

**基本信息**
- **场景**: 你的代码报错了，需要 Claude Code 帮你修复
- **学习目标**: 学会描述错误让 AI 帮忙调试
- **预计时间**: 15-20 分钟

**任务描述**
```
糟糕！代码出错了！

你的代码：
```python
def divide(a, b):
    return a / b

result = divide(10, 0)
print(result)
```

错误信息：
```
ZeroDivisionError: division by zero
```

任务：把错误信息告诉 Claude Code，让它帮你修复。
```

**用户任务**
- 输入 Prompt，描述错误并请求修复

**Prompt 引导方向**
- 应该包含：错误信息
- 应该包含：出错的代码
- 应该包含：期望的行为

**Claude Code 模拟响应**
```
我看到问题了！这个错误是因为**除数为 0**。

在 Python 中，**不能除以 0**，这会抛出 `ZeroDivisionError`。

## 修复方案

```python
def divide(a, b):
    if b == 0:
        return "错误：除数不能为0"
    return a / b

result = divide(10, 0)
print(result)  # 输出: 错误：除数不能为0
```

## 修复说明

1. 添加了对 `b == 0` 的检查
2. 如果除数为 0，返回错误提示
3. 否则正常计算并返回结果

## 更好的写法

```python
def divide(a, b):
    if b == 0:
        raise ValueError("除数不能为0")
    return a / b

try:
    result = divide(10, 0)
    print(result)
except ValueError as e:
    print(f"错误：{e}")
```

这样可以更优雅地处理错误。
```

**通关标准**
- [x] Prompt 中包含错误信息（ZeroDivisionError）
- [x] 提到了出错的代码或功能
- [x] 表达了修复/解决的意图

**常见错误**
1. 只说 "代码报错了"（没给错误信息）
2. 只发代码不发错误
3. 没有说明期望行为

**AI 纠错提示**
- 没错误信息："把完整的错误信息发给我，这样我能准确定位问题"
- 没代码："把出错的代码也一起发来"
- 没期望："你希望这段代码做什么？"

**奖励**
- XP: +120
- 解锁: Debug 模式
- 解锁: Prompt 模板 #3 - "Debug 描述模板"

---

#### Lv.5: 重构代码

**基本信息**
- **场景**: 代码能运行，但你想让它更简洁
- **学习目标**: 学会让 AI 优化代码
- **预计时间**: 15-20 分钟

**任务描述**
```
代码能用，但不够优雅。

当前代码：
```python
def check_age(age):
    if age >= 18:
        return True
    else:
        return False
```

任务：让 Claude Code 帮你重构，让代码更简洁。
```

**用户任务**
- 输入 Prompt，请求代码优化/重构

**Prompt 引导方向**
- 可以问："如何让这段代码更简洁？"
- 可以问："帮我重构这个函数"
- 可以问："有没有更 Pythonic 的写法？"

**Claude Code 模拟响应**
```
这段代码可以更简洁！

## 重构后的代码

```python
def check_age(age):
    return age >= 18
```

## 重构说明

原代码使用 `if-else` 返回 `True/False`，
但 `age >= 18` 本身就是一个布尔表达式，
可以直接返回它的结果。

## 更多优化

如果需要更明确的语义：

```python
def is_adult(age):
    """检查是否成年"""
    return age >= 18
```

## 重构原则

1. **减少冗余** - 避免不必要的 `if-else`
2. **直接返回** - 布尔表达式直接返回
3. **命名清晰** - 函数名表达意图
```

**通关标准**
- [x] 提到了"优化"、"重构"或"简化"
- [x] 提供了原始代码
- [x] 表达了让代码更好的意图

**常见错误**
1. 只说 "帮我改一下"（没说改什么）
2. 没有提供原始代码
3. 没有说明优化方向

**AI 纠错提示**
- 没方向："你想优化哪方面？性能、可读性还是长度？"
- 没代码："把需要优化的代码发给我"
- 太模糊："具体想怎么改？更简洁？更高效？"

**奖励**
- XP: +120
- 解锁: Prompt 模板 #4 - "代码优化模板"

---

#### Lv.6: 任务拆解

**基本信息**
- **场景**: 一个复杂需求，需要拆分成小步骤
- **学习目标**: 学会让 AI 帮你分解任务
- **预计时间**: 20-25 分钟

**任务描述**
```
老板给了你一个大需求：

"做一个简单的待办事项应用，能添加、删除、标记完成"

这个需求太大了，你需要让 Claude Code 帮你拆解成小任务。

提示：问 Claude Code "这个需求应该怎么拆分？"
```

**用户任务**
- 输入 Prompt，让 AI 帮助拆解复杂需求

**Prompt 引导方向**
- 可以问："这个需求应该怎么拆分？"
- 可以问："帮我规划一下开发步骤"
- 可以问："从哪里开始做？"

**Claude Code 模拟响应**
```
好的，让我们把这个需求拆解成可执行的小任务。

## 需求分析

待办事项应用需要：
1. ✅ 添加待办
2. ❌ 删除待办
3. ☑️ 标记完成

## 任务拆解

### 阶段 1: 基础结构
- [ ] 创建数据结构（存储待办）
- [ ] 创建基础 UI

### 阶段 2: 核心功能
- [ ] 实现添加功能
- [ ] 实现删除功能
- [ ] 实现标记完成功能

### 阶段 3: 优化完善
- [ ] 本地存储（刷新不丢失）
- [ ] 样式美化

## 建议的开发顺序

1. 先做数据结构
2. 再做添加功能
3. 然后删除和标记
4. 最后优化

要从哪一步开始？
```

**通关标准**
- [x] 提到了"拆分"、"拆解"或"步骤"
- [x] 描述了复杂需求
- [x] 请求 AI 帮助规划

**常见错误**
1. 直接问 "怎么做待办应用"（没要求拆解）
2. 需求描述不完整
3. 没有说明想要分步骤

**AI 纠错提示**
- 没拆解："你是想直接做，还是先规划一下步骤？"
- 需求不全："把完整需求告诉我，我帮你分析"
- 不分步："需要我帮你分成几个小任务吗？"

**奖励**
- XP: +150
- 解锁: 任务拆解助手
- 解锁: 技能树节点 - "Prompt 结构化表达"

---

#### Lv.7: 多文件操作

**基本信息**
- **场景**: 项目需要多个文件协作
- **学习目标**: 学会让 AI 管理多文件项目
- **预计时间**: 20-25 分钟

**任务描述**
```
项目变复杂了，需要多个文件：

- `index.html` - 主页面
- `style.css` - 样式
- `script.js` - 逻辑

任务：让 Claude Code 帮你创建这三个文件，
并让它们正确关联。
```

**用户任务**
- 输入 Prompt，让 AI 创建多文件项目

**Prompt 引导方向**
- 应该说明：需要哪些文件
- 应该说明：文件之间的关系
- 应该说明：每个文件的职责

**Claude Code 模拟响应**
```
好的，我来帮你创建这个多文件项目。

## 文件结构

```
project/
├── index.html
├── style.css
└── script.js
```

## index.html

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>我的项目</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <h1>Hello World</h1>
    <script src="script.js"></script>
</body>
</html>
```

## style.css

```css
body {
    font-family: Arial, sans-serif;
    margin: 20px;
}

h1 {
    color: #333;
}
```

## script.js

```javascript
console.log('页面加载完成！');
```

## 文件关系

- HTML 引用 CSS 和 JS
- CSS 控制样式
- JS 控制行为

要添加什么功能？
```

**通关标准**
- [x] 提到了多个文件
- [x] 说明了文件类型（html/css/js）
- [x] 表达了创建项目的意图

**常见错误**
1. 只说 "帮我写网页"（没说多文件）
2. 没有说明文件关系
3. 需求太模糊

**AI 纠错提示**
- 没说多文件："你想创建几个文件？分别是什么？"
- 没关系："这些文件之间有什么关联？"
- 太模糊："具体每个文件要做什么？"

**奖励**
- XP: +150
- 解锁: 多文件视图功能

---

#### Lv.8: 添加功能

**基本信息**
- **场景**: 给现有项目添加新功能
- **学习目标**: 学会让 AI 在现有代码上添加功能
- **预计时间**: 20-25 分钟

**任务描述**
```
你有一个计数器应用：

```javascript
let count = 0;

function increment() {
    count++;
    document.getElementById('count').textContent = count;
}
```

任务：让 Claude Code 帮你添加"重置"功能。
```

**用户任务**
- 输入 Prompt，请求添加新功能

**Prompt 引导方向**
- 应该提供：现有代码
- 应该说明：要添加什么功能
- 应该说明：功能的具体行为

**Claude Code 模拟响应**
```
好的，我来帮你添加重置功能。

## 修改后的代码

```javascript
let count = 0;

function increment() {
    count++;
    updateDisplay();
}

function reset() {
    count = 0;
    updateDisplay();
}

function updateDisplay() {
    document.getElementById('count').textContent = count;
}
```

## 添加的说明

1. 新增 `reset()` 函数
2. 把显示更新提取为 `updateDisplay()`
3. 两个函数都调用 `updateDisplay()`

## HTML 需要添加

```html
<button onclick="reset()">重置</button>
```

要测试一下吗？
```

**通关标准**
- [x] 提供了现有代码
- [x] 说明了要添加的功能
- [x] 描述了功能行为

**常见错误**
1. 只说 "加个功能"（没说加什么）
2. 没有提供现有代码
3. 功能描述不清晰

**AI 纠错提示**
- 没功能："你想加什么功能？具体做什么？"
- 没代码："把现有代码发给我"
- 不清晰："这个功能具体怎么工作？"

**奖励**
- XP: +150
- 解锁: Prompt 模板 #5 - "功能添加模板"

---

#### Lv.9: 错误处理

**基本信息**
- **场景**: 代码需要处理各种异常情况
- **学习目标**: 学会让 AI 添加错误处理
- **预计时间**: 25-30 分钟

**任务描述**
```
你的代码不够健壮：

```python
def get_user_age():
    age = int(input("请输入年龄："))
    return age
```

如果用户输入的不是数字，程序就会崩溃。

任务：让 Claude Code 帮你添加错误处理。
```

**用户任务**
- 输入 Prompt，请求添加错误处理

**Prompt 引导方向**
- 应该说明：当前代码的问题
- 应该说明：需要处理的异常情况
- 应该说明：期望的处理方式

**Claude Code 模拟响应**
```
好的，让我们添加错误处理。

## 改进后的代码

```python
def get_user_age():
    while True:
        try:
            age = int(input("请输入年龄："))
            if age < 0 or age > 150:
                print("年龄必须在 0-150 之间")
                continue
            return age
        except ValueError:
            print("请输入有效的数字！")
```

## 改进说明

1. **添加 `try-except`** - 捕获输入错误
2. **添加范围检查** - 确保年龄合理
3. **使用循环** - 让用户可以重新输入

## 更完善的版本

```python
def get_user_age():
    while True:
        try:
            age = int(input("请输入年龄："))
            if 0 <= age <= 150:
                return age
            print("年龄必须在 0-150 之间")
        except ValueError:
            print("请输入有效的数字！")
        except KeyboardInterrupt:
            print("\n用户取消输入")
            return None
```

这样程序就不会因为错误输入而崩溃了。
```

**通关标准**
- [x] 提到了"错误处理"或"异常"
- [x] 提供了有问题的代码
- [x] 说明了需要处理的错误类型

**常见错误**
1. 只说 "代码有 bug"（没说具体问题）
2. 没有提供代码
3. 没有说明要处理什么错误

**AI 纠错提示**
- 没问题："代码哪里有问题？会发生什么错误？"
- 没代码："把代码发给我看看"
- 不具体："想处理哪种错误？输入错误？网络错误？"

**奖励**
- XP: +180
- 解锁: 错误处理模板库

---

#### Lv.10: 测试编写

**基本信息**
- **场景**: 需要为代码编写测试
- **学习目标**: 学会让 AI 编写单元测试
- **预计时间**: 25-30 分钟

**任务描述**
```
你写了一个函数：

```python
def is_palindrome(s):
    s = s.lower().replace(" ", "")
    return s == s[::-1]
```

但你不确定它是否正确。

任务：让 Claude Code 帮你写测试用例。
```

**用户任务**
- 输入 Prompt，请求编写测试

**Prompt 引导方向**
- 应该提供：要测试的代码
- 应该说明：想要什么类型的测试
- 应该说明：测试框架偏好（可选）

**Claude Code 模拟响应**
```
好的，我来帮你写测试用例。

## 测试代码

```python
def test_is_palindrome():
    # 测试基本情况
    assert is_palindrome("racecar") == True
    assert is_palindrome("hello") == False

    # 测试大小写
    assert is_palindrome("Racecar") == True
    assert is_palindrome("Madam") == True

    # 测试带空格
    assert is_palindrome("race car") == True
    assert is_palindrome("nurses run") == True

    # 测试空字符串
    assert is_palindrome("") == True

    # 测试单个字符
    assert is_palindrome("a") == True

    print("所有测试通过！")

# 运行测试
test_is_palindrome()
```

## 测试说明

1. **基本情况** - 标准回文和非回文
2. **大小写** - 验证大小写不敏感
3. **空格** - 验证空格被正确处理
4. **边界情况** - 空字符串、单字符

## 使用 pytest

如果你想用 pytest：

```python
import pytest

def test_is_palindrome():
    assert is_palindrome("racecar") == True
    assert is_palindrome("hello") == False
    assert is_palindrome("Racecar") == True
    assert is_palindrome("race car") == True
    assert is_palindrome("") == True

if __name__ == "__main__":
    pytest.main([__file__])
```

运行 `pytest test_palindrome.py` 即可。
```

**通关标准**
- [x] 提到了"测试"或"测试用例"
- [x] 提供了要测试的代码
- [x] 请求 AI 帮助编写测试

**常见错误**
1. 只说 "帮我测试"（没说是写测试还是运行测试）
2. 没有提供代码
3. 没有说明测试类型

**AI 纠错提示**
- 不明确："你是想写测试用例，还是运行现有测试？"
- 没代码："把需要测试的代码发给我"
- 不具体："想写什么类型的测试？单元测试？集成测试？"

**奖励**
- XP: +180
- 解锁: 测试模板库
- 解锁: 技能树节点 - "Debug 定位问题"

---

#### Lv.11: 项目搭建

**基本信息**
- **场景**: 从零开始搭建一个新项目
- **学习目标**: 学会让 AI 初始化项目结构
- **预计时间**: 30-35 分钟

**任务描述**
```
你要开始一个新项目：一个简单的博客系统。

需要：
- 后端 API（Node.js + Express）
- 数据库（SQLite）
- 基础的增删改查功能

任务：让 Claude Code 帮你搭建项目基础结构。
```

**用户任务**
- 输入 Prompt，让 AI 搭建项目基础

**Prompt 引导方向**
- 应该说明：项目类型
- 应该说明：技术栈
- 应该说明：核心功能

**Claude Code 模拟响应**
```
好的，我来帮你搭建博客系统的基础结构。

## 项目结构

```
blog-system/
├── package.json
├── server.js
├── db/
│   └── database.js
├── routes/
│   └── posts.js
└── models/
    └── Post.js
```

## 1. 初始化项目

```bash
npm init -y
npm install express better-sqlite3
```

## 2. package.json

```json
{
  "name": "blog-system",
  "version": "1.0.0",
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "better-sqlite3": "^9.0.0"
  }
}
```

## 3. server.js

```javascript
const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// 路由
app.use('/api/posts', require('./routes/posts'));

app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});
```

## 4. db/database.js

```javascript
const Database = require('better-sqlite3');
const db = new Database('blog.db');

// 创建表
db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

module.exports = db;
```

## 5. routes/posts.js

```javascript
const express = require('express');
const router = express.Router();
const db = require('../db/database');

// 获取所有文章
router.get('/', (req, res) => {
    const posts = db.prepare('SELECT * FROM posts').all();
    res.json(posts);
});

// 创建文章
router.post('/', (req, res) => {
    const { title, content } = req.body;
    const result = db.prepare('INSERT INTO posts (title, content) VALUES (?, ?)').run(title, content);
    res.json({ id: result.lastInsertRowid, title, content });
});

module.exports = router;
```

## 下一步

1. 运行 `npm start` 启动服务器
2. 用 Postman 测试 API
3. 添加删除和更新功能

要继续完善哪个部分？
```

**通关标准**
- [x] 提到了"项目搭建"或"初始化"
- [x] 说明了技术栈
- [x] 描述了核心功能

**常见错误**
1. 只说 "帮我建项目"（没说建什么）
2. 没有说明技术栈
3. 需求太模糊

**AI 纠错提示**
- 没类型："你想建什么类型的项目？Web 应用？API？命令行工具？"
- 没技术栈："想用什么技术？React？Vue？Node.js？"
- 太模糊："项目需要哪些核心功能？"

**奖励**
- XP: +200
- 解锁: 项目模板库

---

#### Lv.12: API 开发

**基本信息**
- **场景**: 开发一个完整的 API 接口
- **学习目标**: 学会让 AI 设计和实现 API
- **预计时间**: 30-35 分钟

**任务描述**
```
你需要为博客系统添加用户认证 API。

需要的接口：
- POST /api/auth/register - 注册
- POST /api/auth/login - 登录
- GET /api/auth/me - 获取当前用户

任务：让 Claude Code 帮你实现这些接口。
```

**用户任务**
- 输入 Prompt，让 AI 实现 API 接口

**Prompt 引导方向**
- 应该说明：需要哪些接口
- 应该说明：每个接口的功能
- 应该说明：数据格式

**Claude Code 模拟响应**
```
好的，我来帮你实现用户认证 API。

## 1. 安装依赖

```bash
npm install bcryptjs jsonwebtoken
```

## 2. 更新数据库

```javascript
// db/database.js 添加
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);
```

## 3. routes/auth.js

```javascript
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

const JWT_SECRET = 'your-secret-key';

// 注册
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // 检查用户是否存在
        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
            return res.status(400).json({ error: '邮箱已注册' });
        }

        // 加密密码
        const hashedPassword = await bcrypt.hash(password, 10);

        // 创建用户
        const result = db.prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)').run(username, email, hashedPassword);

        res.json({ message: '注册成功', userId: result.lastInsertRowid });
    } catch (error) {
        res.status(500).json({ error: '注册失败' });
    }
});

// 登录
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 查找用户
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (!user) {
            return res.status(401).json({ error: '邮箱或密码错误' });
        }

        // 验证密码
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: '邮箱或密码错误' });
        }

        // 生成 token
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

        res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
    } catch (error) {
        res.status(500).json({ error: '登录失败' });
    }
});

// 获取当前用户
router.get('/me', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: '未登录' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = db.prepare('SELECT id, username, email FROM users WHERE id = ?').get(decoded.userId);
        res.json(user);
    } catch (error) {
        res.status(401).json({ error: 'token 无效' });
    }
});

module.exports = router;
```

## 4. 更新 server.js

```javascript
app.use('/api/auth', require('./routes/auth'));
```

## 测试接口

```bash
# 注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"123456"}'

# 登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

# 获取用户信息
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <token>"
```

还需要什么功能？
```

**通关标准**
- [x] 提到了具体的 API 接口
- [x] 说明了接口功能
- [x] 描述了数据格式

**常见错误**
1. 只说 "帮我写 API"（没说写什么）
2. 没有说明接口功能
3. 需求太模糊

**AI 纠错提示**
- 没接口："需要哪些具体的 API 接口？"
- 没功能："每个接口要做什么？"
- 太模糊："数据格式是什么样的？"

**奖励**
- XP: +200
- 解锁: API 开发模板

---

#### Lv.13: 前端对接

**基本信息**
- **场景**: 前端需要调用后端 API
- **学习目标**: 学会让 AI 实现前后端对接
- **预计时间**: 30-35 分钟

**任务描述**
```
你已经有了后端 API，现在需要前端来调用它。

任务：让 Claude Code 帮你创建一个登录页面，
调用后端的登录接口。
```

**用户任务**
- 输入 Prompt，让 AI 实现前端调用

**Prompt 引导方向**
- 应该说明：要调用的 API
- 应该说明：页面功能
- 应该说明：交互流程

**Claude Code 模拟响应**
```
好的，我来帮你创建登录页面。

## 1. HTML 结构

```html
<!DOCTYPE html>
<html>
<head>
    <title>登录</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="login-container">
        <h2>用户登录</h2>
        <form id="loginForm">
            <div class="form-group">
                <label>邮箱</label>
                <input type="email" id="email" required>
            </div>
            <div class="form-group">
                <label>密码</label>
                <input type="password" id="password" required>
            </div>
            <button type="submit">登录</button>
            <p id="message"></p>
        </form>
    </div>
    <script src="login.js"></script>
</body>
</html>
```

## 2. CSS 样式

```css
body {
    font-family: Arial, sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    margin: 0;
    background: #f5f5f5;
}

.login-container {
    background: white;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    width: 300px;
}

.form-group {
    margin-bottom: 15px;
}

label {
    display: block;
    margin-bottom: 5px;
}

input {
    width: 100%;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    box-sizing: border-box;
}

button {
    width: 100%;
    padding: 10px;
    background: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}

button:hover {
    background: #0056b3;
}

.error {
    color: red;
}

.success {
    color: green;
}
```

## 3. JavaScript 逻辑

```javascript
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');

    try {
        const response = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            message.textContent = '登录成功！';
            message.className = 'success';
            // 保存 token
            localStorage.setItem('token', data.token);
            // 跳转到主页
            setTimeout(() => {
                window.location.href = '/dashboard.html';
            }, 1000);
        } else {
            message.textContent = data.error || '登录失败';
            message.className = 'error';
        }
    } catch (error) {
        message.textContent = '网络错误';
        message.className = 'error';
    }
});
```

## 功能说明

1. **表单提交** - 拦截默认行为
2. **API 调用** - 使用 fetch 发送请求
3. **错误处理** - 显示错误信息
4. **成功处理** - 保存 token 并跳转

需要添加注册功能吗？
```

**通关标准**
- [x] 提到了前端页面
- [x] 说明了要调用的 API
- [x] 描述了交互流程

**常见错误**
1. 只说 "帮我写前端"（没说写什么）
2. 没有说明调用哪个 API
3. 需求太模糊

**AI 纠错提示**
- 没API："前端要调用哪个后端接口？"
- 没功能："页面要实现什么功能？"
- 太模糊："交互流程是什么样的？"

**奖励**
- XP: +220
- 解锁: 前后端对接模板

---

#### Lv.14: 性能优化

**基本信息**
- **场景**: 应用运行缓慢，需要优化
- **学习目标**: 学会让 AI 分析和优化性能
- **预计时间**: 30-35 分钟

**任务描述**
```
你的列表页面加载很慢：

```javascript
function loadPosts() {
    const posts = db.prepare('SELECT * FROM posts').all();
    posts.forEach(post => {
        post.comments = db.prepare('SELECT * FROM comments WHERE post_id = ?').all(post.id);
        post.author = db.prepare('SELECT * FROM users WHERE id = ?').get(post.author_id);
    });
    return posts;
}
```

这个函数每次都要执行很多次数据库查询。

任务：让 Claude Code 帮你优化性能。
```

**用户任务**
- 输入 Prompt，让 AI 优化代码性能

**Prompt 引导方向**
- 应该说明：当前代码的问题
- 应该说明：性能瓶颈在哪里
- 应该说明：期望的优化效果

**Claude Code 模拟响应**
```
我看到问题了！这是经典的 **N+1 查询问题**。

## 问题分析

假设有 100 篇文章：
- 1 次查询获取所有文章
- 100 次查询获取每篇文章的评论
- 100 次查询获取每篇文章的作者
- 总共 **201 次查询**！

## 优化方案 1: 使用 JOIN

```javascript
function loadPosts() {
    const posts = db.prepare(`
        SELECT 
            p.*,
            u.username as author_name,
            u.email as author_email
        FROM posts p
        LEFT JOIN users u ON p.author_id = u.id
    `).all();

    // 批量获取评论
    const postIds = posts.map(p => p.id);
    if (postIds.length > 0) {
        const comments = db.prepare(`
            SELECT * FROM comments 
            WHERE post_id IN (${postIds.map(() => '?').join(',')})
        `).all(...postIds);

        // 按 post_id 分组
        const commentsByPost = {};
        comments.forEach(comment => {
            if (!commentsByPost[comment.post_id]) {
                commentsByPost[comment.post_id] = [];
            }
            commentsByPost[comment.post_id].push(comment);
        });

        // 合并到文章
        posts.forEach(post => {
            post.comments = commentsByPost[post.id] || [];
            post.author = {
                id: post.author_id,
                username: post.author_name,
                email: post.author_email
            };
        });
    }

    return posts;
}
```

## 优化方案 2: 使用事务

```javascript
function loadPosts() {
    return db.transaction(() => {
        const posts = db.prepare('SELECT * FROM posts').all();
        posts.forEach(post => {
            post.comments = db.prepare('SELECT * FROM comments WHERE post_id = ?').all(post.id);
            post.author = db.prepare('SELECT * FROM users WHERE id = ?').get(post.author_id);
        });
        return posts;
    })();
}
```

## 性能对比

| 方案 | 查询次数 | 性能 |
|------|---------|------|
| 原始 | 201 | 慢 |
| JOIN | 2 | 快 |
| 事务 | 201 | 中等 |

## 建议

1. **使用 JOIN** - 减少查询次数
2. **添加索引** - 加速查询
3. **分页加载** - 避免一次加载太多

要我帮你添加分页功能吗？
```

**通关标准**
- [x] 提到了"性能优化"或"慢"
- [x] 提供了有问题的代码
- [x] 说明了性能问题

**常见错误**
1. 只说 "代码很慢"（没说哪里慢）
2. 没有提供代码
3. 没有说明问题原因

**AI 纠错提示**
- 不具体："哪里慢？是加载慢还是运行慢？"
- 没代码："把代码发给我看看"
- 没原因："知道为什么慢吗？是查询多还是数据量大？"

**奖励**
- XP: +220
- 解锁: 性能优化模板

---

#### Lv.15: 部署上线

**基本信息**
- **场景**: 项目完成，需要部署到线上
- **学习目标**: 学会让 AI 帮助部署应用
- **预计时间**: 35-40 分钟

**任务描述**
```
项目开发完成了！现在需要部署到 Vercel。

技术栈：
- 前端：Next.js
- 后端：Next.js API Routes
- 数据库：Supabase

任务：让 Claude Code 帮你配置部署。
```

**用户任务**
- 输入 Prompt，让 AI 帮助部署应用

**Prompt 引导方向**
- 应该说明：技术栈
- 应该说明：部署平台
- 应该说明：需要配置什么

**Claude Code 模拟响应**
```
好的，我来帮你配置 Vercel 部署。

## 1. 项目配置

### package.json

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "@supabase/supabase-js": "^2.0.0"
  }
}
```

### next.config.js

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
}

module.exports = nextConfig
```

## 2. 环境变量

创建 `.env.local`：

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 3. Vercel 部署步骤

### 步骤 1: 安装 Vercel CLI

```bash
npm install -g vercel
```

### 步骤 2: 登录

```bash
vercel login
```

### 步骤 3: 部署

```bash
vercel
```

### 步骤 4: 配置环境变量

在 Vercel 控制台：
1. 进入项目设置
2. 找到 "Environment Variables"
3. 添加 Supabase 的 URL 和 Key

## 4. 部署配置

### vercel.json

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "env": {
    "NEXT_PUBLIC_SUPABASE_URL": "@supabase-url",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase-anon-key"
  }
}
```

## 5. 自动部署

连接 GitHub 仓库后，Vercel 会自动：
- 检测代码推送
- 运行构建
- 部署到生产环境

## 6. 部署后检查

1. 访问 Vercel 提供的域名
2. 测试所有功能
3. 检查控制台是否有错误

## 常见问题

**Q: 部署失败怎么办？**
A: 检查构建日志，通常是依赖或环境变量问题

**Q: 如何更新部署？**
A: 推送代码到 GitHub，Vercel 会自动重新部署

**Q: 如何查看日志？**
A: 在 Vercel 控制台的 "Deployments" 中查看

需要我帮你配置其他内容吗？
```

**通关标准**
- [x] 提到了"部署"或"上线"
- [x] 说明了技术栈
- [x] 说明了部署平台

**常见错误**
1. 只说 "帮我部署"（没说部署什么）
2. 没有说明技术栈
3. 没有说明部署平台

**AI 纠错提示**
- 没技术栈："你的项目用的什么技术？"
- 没平台："想部署到哪里？Vercel？Netlify？自己的服务器？"
- 太模糊："需要我帮你配置什么？"

**奖励**
- XP: +250
- 解锁: 部署配置模板
- 解锁: 技能树节点 - "AI 项目协作"

---

#### Lv.16: AI Agent 思维（扩展关卡）

**基本信息**
- **场景**: 使用 AI Agent 自动化开发流程
- **学习目标**: 理解 AI Agent 的工作方式
- **预计时间**: 40-45 分钟

**任务描述**
```
恭喜你到达最后一关！

现在你要学习最高级的技巧：让 AI 自动完成复杂任务。

任务：让 Claude Code 帮你创建一个自动化脚本，
功能是：
1. 读取一个 CSV 文件
2. 分析数据
3. 生成报告
4. 发送邮件

提示：这是一个需要多个步骤的任务，让 AI 帮你规划和执行。
```

**用户任务**
- 输入 Prompt，让 AI 创建自动化脚本

**Prompt 引导方向**
- 应该说明：完整的任务流程
- 应该说明：每个步骤的具体要求
- 应该说明：输入输出格式

**Claude Code 模拟响应**
```
好的，我来帮你创建这个自动化脚本。

这是一个多步骤任务，让我们分步完成。

## 任务分析

1. **读取 CSV** - 解析数据
2. **分析数据** - 统计、计算
3. **生成报告** - 格式化输出
4. **发送邮件** - 自动发送

## 完整脚本

```python
import csv
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime

class DataReporter:
    def __init__(self, csv_file):
        self.csv_file = csv_file
        self.data = []

    def read_csv(self):
        """读取 CSV 文件"""
        print(f"📖 读取文件: {self.csv_file}")
        with open(self.csv_file, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            self.data = list(reader)
        print(f"✅ 读取完成: {len(self.data)} 条记录")

    def analyze_data(self):
        """分析数据"""
        print("📊 分析数据...")
        self.stats = {
            'total': len(self.data),
            'columns': list(self.data[0].keys()) if self.data else [],
            'summary': {}
        }

        # 数值列统计
        for col in self.stats['columns']:
            try:
                values = [float(row[col]) for row in self.data if row[col]]
                self.stats['summary'][col] = {
                    'min': min(values),
                    'max': max(values),
                    'avg': sum(values) / len(values)
                }
            except ValueError:
                pass

        print("✅ 分析完成")

    def generate_report(self):
        """生成报告"""
        print("📝 生成报告...")
        report = f"""
数据分析报告
生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

=== 数据概览 ===
总记录数: {self.stats['total']}
数据列: {', '.join(self.stats['columns'])}

=== 数值统计 ===
"""
        for col, stat in self.stats['summary'].items():
            report += f"\n{col}:"
            report += f"\n  最小值: {stat['min']:.2f}"
            report += f"\n  最大值: {stat['max']:.2f}"
            report += f"\n  平均值: {stat['avg']:.2f}\n"

        self.report = report
        print("✅ 报告生成完成")
        return report

    def send_email(self, to_email, subject, smtp_config):
        """发送邮件"""
        print(f"📧 发送邮件到: {to_email}")

        msg = MIMEMultipart()
        msg['From'] = smtp_config['username']
        msg['To'] = to_email
        msg['Subject'] = subject

        msg.attach(MIMEText(self.report, 'plain'))

        with smtplib.SMTP(smtp_config['server'], smtp_config['port']) as server:
            server.starttls()
            server.login(smtp_config['username'], smtp_config['password'])
            server.send_message(msg)

        print("✅ 邮件发送完成")

    def run(self, to_email, smtp_config):
        """运行完整流程"""
        print("🚀 开始执行自动化任务...")
        self.read_csv()
        self.analyze_data()
        self.generate_report()
        self.send_email(to_email, "数据分析报告", smtp_config)
        print("🎉 所有任务完成！")

# 使用示例
if __name__ == "__main__":
    reporter = DataReporter("data.csv")

    smtp_config = {
        "server": "smtp.gmail.com",
        "port": 587,
        "username": "your-email@gmail.com",
        "password": "your-password"
    }

    reporter.run("recipient@example.com", smtp_config)
```

## 使用说明

1. 准备 CSV 文件
2. 配置 SMTP 信息
3. 运行脚本

```bash
python auto_report.py
```

## 扩展建议

1. **添加日志** - 记录执行过程
2. **错误处理** - 捕获异常
3. **定时执行** - 使用 cron 或 schedule
4. **多文件支持** - 处理多个 CSV

## Agent 思维

这个任务展示了 AI Agent 的工作方式：
1. **任务拆解** - 复杂任务分成小步骤
2. **顺序执行** - 按步骤完成
3. **错误处理** - 每步都有检查
4. **自动化** - 一键完成所有工作

恭喜你完成所有关卡！🎉
```

**通关标准**
- [x] 提到了"自动化"或"脚本"
- [x] 描述了完整的任务流程
- [x] 说明了每个步骤

**常见错误**
1. 只说 "帮我写脚本"（没说写什么）
2. 没有说明完整流程
3. 需求太模糊

**AI 纠错提示**
- 没流程："脚本要完成什么任务？从哪开始到哪结束？"
- 不完整："把每个步骤都说清楚"
- 太模糊："输入是什么？输出是什么？"

**奖励**
- XP: +300
- 解锁: AI Agent 思维证书
- 解锁: 所有高级模板

---

## 5. 交互逻辑流程图

### 主流程

```
用户进入应用
       ↓
    首页展示
       ↓
   点击 "Start"
       ↓
    主地图页
       ↓
  选择关卡节点
       ↓
    关卡执行页
       ↓
  ┌─────────────────────────────────────────────┐
  │                                             │
  │  阅读任务描述                                │
  │         ↓                                   │
  │  输入 Prompt                                │
  │         ↓                                   │
  │  系统模拟 Claude Code 响应                   │
  │         ↓                                   │
  │  系统评估输出质量                            │
  │         ↓                                   │
  │  ┌─────────────┐    ┌─────────────┐         │
  │  │   通过？    │    │   未通过    │         │
  │  └──────┬──────┘    └──────┬──────┘         │
  │         ↓                  ↓                │
  │    显示成功           显示反馈               │
  │    获得 XP           提供提示               │
  │    解锁下一关         允许重试               │
  │         ↓                  ↓                │
  │    返回地图          回到输入 Prompt         │
  │                                             │
  └─────────────────────────────────────────────┘
```

### Prompt 评估逻辑

```
用户输入 Prompt
       ↓
  ┌─────────────────────────────────────────────┐
  │  评估维度                                    │
  │  ├─ 完整性 (30%)                            │
  │  │  └─ 是否包含必要信息                      │
  │  ├─ 准确性 (30%)                            │
  │  │  └─ 描述是否清晰准确                      │
  │  ├─ 技术性 (20%)                            │
  │  │  └─ 是否使用正确术语                      │
  │  └─ 可执行性 (20%)                          │
  │     └─ AI 能否直接执行                       │
  └─────────────────────────────────────────────┘
       ↓
  计算总分 (0-100)
       ↓
  ┌─────────────┐
  │  >= 70 分   │ → 通过
  │  < 70 分    │ → 未通过，显示提示
  └─────────────┘
```

### XP 获取流程

```
关卡完成
       ↓
  ┌─────────────────────────────────────────────┐
  │  计算 XP                                    │
  │  ├─ 基础 XP: 100                            │
  │  ├─ 高质量 Prompt: +50                      │
  │  ├─ 一次通过: +30                           │
  │  └─ 连续通关: +20                           │
  └─────────────────────────────────────────────┘
       ↓
  更新用户 XP
       ↓
  检查是否升级
       ↓
  ┌─────────────┐
  │  达到阈值   │ → 升级，解锁新能力
  │  未达到     │ → 显示进度
  └─────────────┘
```

---

## 6. MVP 上线实现方案

### 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端框架 | Next.js 14 | React 框架 |
| UI 组件 | Tailwind CSS | 样式系统 |
| 状态管理 | React Context | 简单状态 |
| 数据存储 | localStorage | 本地存储 |
| 部署平台 | Vercel | 免费部署 |

### 项目结构

```
claude-code-quest/
├── app/
│   ├── layout.tsx          # 根布局
│   ├── page.tsx            # 首页
│   ├── map/
│   │   └── page.tsx        # 主地图
│   ├── level/
│   │   └── [id]/
│   │       └── page.tsx    # 关卡执行
│   ├── skills/
│   │   └── page.tsx        # 技能树
│   └── profile/
│       └── page.tsx        # 个人中心
├── components/
│   ├── LevelCard.tsx       # 关卡卡片
│   ├── PromptInput.tsx     # Prompt 输入
│   ├── AIResponse.tsx      # AI 响应
│   ├── Feedback.tsx        # 反馈组件
│   └── SkillTree.tsx       # 技能树
├── data/
│   ├── levels.json         # 关卡数据
│   └── skills.json         # 技能数据
├── lib/
│   ├── game.ts             # 游戏逻辑
│   ├── evaluator.ts        # Prompt 评估
│   └── storage.ts          # 存储管理
└── public/
    └── images/             # 图片资源
```

### 核心功能实现

#### 1. 关卡数据结构

```json
{
  "id": 1,
  "title": "第一次对话",
  "description": "向 Claude Code 打个招呼",
  "task": "询问 Claude Code 能帮你做什么",
  "xpReward": 100,
  "skillTree": "prompt-basics",
  "successCriteria": [
    {
      "type": "keyword",
      "value": "功能",
      "weight": 30
    },
    {
      "type": "length",
      "value": 5,
      "weight": 20
    },
    {
      "type": "intent",
      "value": "question",
      "weight": 50
    }
  ],
  "hints": [
    "试着问 '你能做什么？'",
    "用自然的语言提问",
    "就像和朋友聊天一样"
  ],
  "aiResponse": "你好！我是 Claude Code..."
}
```

#### 2. Prompt 评估器

```typescript
// lib/evaluator.ts
interface EvaluationResult {
  score: number;
  passed: boolean;
  feedback: string[];
}

function evaluatePrompt(
  prompt: string,
  criteria: SuccessCriteria[]
): EvaluationResult {
  let totalScore = 0;
  const feedback: string[] = [];

  criteria.forEach(criterion => {
    const score = evaluateCriterion(prompt, criterion);
    totalScore += score;

    if (score < criterion.weight * 0.7) {
      feedback.push(getHint(criterion));
    }
  });

  return {
    score: totalScore,
    passed: totalScore >= 70,
    feedback
  };
}
```

#### 3. 游戏状态管理

```typescript
// lib/game.ts
interface GameState {
  currentLevel: number;
  xp: number;
  level: number;
  completedLevels: number[];
  unlockedSkills: string[];
  promptTemplates: string[];
}

function saveGameState(state: GameState): void {
  localStorage.setItem('gameState', JSON.stringify(state));
}

function loadGameState(): GameState {
  const saved = localStorage.getItem('gameState');
  return saved ? JSON.parse(saved) : getDefaultState();
}
```

### 部署步骤

1. **初始化项目**
   ```bash
   npx create-next-app@latest claude-code-quest
   cd claude-code-quest
   ```

2. **安装依赖**
   ```bash
   npm install tailwindcss @tailwindcss/postcss postcss
   ```

3. **配置 Tailwind**
   ```bash
   npx tailwindcss init -p
   ```

4. **开发测试**
   ```bash
   npm run dev
   ```

5. **部署到 Vercel**
   ```bash
   npm install -g vercel
   vercel login
   vercel
   ```

### MVP 功能清单

| 功能 | 优先级 | 状态 |
|------|--------|------|
| 首页 | P0 | 待开发 |
| 主地图 | P0 | 待开发 |
| 关卡执行 | P0 | 待开发 |
| Prompt 评估 | P0 | 待开发 |
| XP 系统 | P0 | 待开发 |
| 技能树 | P1 | 待开发 |
| 个人中心 | P1 | 待开发 |
| 成就系统 | P2 | 待开发 |

---

## 7. 数据结构设计

### 用户数据

```json
{
  "userId": "user_123",
  "username": "新手探索者",
  "xp": 450,
  "level": 4,
  "completedLevels": [1, 2, 3],
  "currentLevel": 4,
  "unlockedSkills": [
    "prompt-basics",
    "code-generation"
  ],
  "promptTemplates": [
    "基础提问模板",
    "代码生成模板"
  ],
  "achievements": [
    "first-dialogue",
    "code-writer"
  ],
  "stats": {
    "totalAttempts": 15,
    "successfulAttempts": 12,
    "perfectRuns": 5,
    "currentStreak": 3
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "lastLoginAt": "2024-01-15T10:30:00Z"
}
```

### 关卡数据

```json
{
  "levels": [
    {
      "id": 1,
      "title": "第一次对话",
      "description": "向 Claude Code 打个招呼，了解它能做什么",
      "task": "输入一个自然语言问题，询问 Claude Code 的功能",
      "difficulty": 1,
      "xpReward": 100,
      "bonusXP": {
        "highQuality": 50,
        "firstTry": 30,
        "streak": 20
      },
      "skillTree": "prompt-basics",
      "prerequisites": [],
      "successCriteria": [
        {
          "type": "keyword",
          "value": ["功能", "能做", "帮助"],
          "weight": 30,
          "description": "包含询问功能的关键词"
        },
        {
          "type": "length",
          "value": 5,
          "operator": ">=",
          "weight": 20,
          "description": "输入长度至少5个字符"
        },
        {
          "type": "intent",
          "value": "question",
          "weight": 50,
          "description": "表达提问意图"
        }
      ],
      "hints": [
        {
          "condition": "too_short",
          "message": "试着问得更具体一些，比如'你能帮我做什么？'"
        },
        {
          "condition": "no_keyword",
          "message": "用自然的语言提问，就像和朋友聊天一样"
        },
        {
          "condition": "technical",
          "message": "不需要专业术语，用日常语言就好"
        }
      ],
      "aiResponse": {
        "default": "你好！我是 Claude Code，一个 AI 编程助手。\n\n我可以帮你：\n1. 📝 编写代码 - 告诉我你想实现什么功能\n2. 🐛 修复 Bug - 把错误信息发给我\n3. 📖 解释代码 - 让我帮你理解代码逻辑\n4. 🔄 重构代码 - 让代码更简洁高效\n5. 🧪 编写测试 - 确保代码质量\n\n你想从哪个开始？"
      },
      "rewards": {
        "xp": 100,
        "template": "基础提问模板",
        "skill": "prompt-basics"
      }
    }
  ]
}
```

### 技能树数据

```json
{
  "skillTrees": [
    {
      "id": "prompt-engineering",
      "name": "Prompt Engineering",
      "description": "学习如何有效地与 AI 对话",
      "skills": [
        {
          "id": "prompt-basics",
          "name": "基础提问",
          "description": "学会用自然语言提问",
          "level": 1,
          "prerequisites": [],
          "unlockCondition": "complete_level_1",
          "rewards": {
            "template": "基础提问模板",
            "feature": "prompt-highlight"
          }
        },
        {
          "id": "structured-prompt",
          "name": "结构化表达",
          "description": "学会结构化地描述需求",
          "level": 2,
          "prerequisites": ["prompt-basics"],
          "unlockCondition": "complete_level_3",
          "rewards": {
            "template": "结构化 Prompt 模板",
            "feature": "prompt-structure"
          }
        }
      ]
    },
    {
      "id": "debug-code",
      "name": "Debug & Code 理解",
      "description": "学习调试和理解代码",
      "skills": [
        {
          "id": "read-errors",
          "name": "读懂报错",
          "description": "学会理解错误信息",
          "level": 1,
          "prerequisites": [],
          "unlockCondition": "complete_level_4",
          "rewards": {
            "template": "错误解读模板",
            "feature": "error-explainer"
          }
        }
      ]
    },
    {
      "id": "ai-collaboration",
      "name": "AI 项目协作",
      "description": "学习与 AI 协作开发项目",
      "skills": [
        {
          "id": "single-file",
          "name": "单文件协作",
          "description": "学会在单个文件中与 AI 协作",
          "level": 1,
          "prerequisites": [],
          "unlockCondition": "complete_level_2",
          "rewards": {
            "template": "单文件协作模板",
            "feature": "file-viewer"
          }
        }
      ]
    }
  ]
}
```

### Prompt 模板数据

```json
{
  "promptTemplates": [
    {
      "id": "basic-question",
      "name": "基础提问模板",
      "description": "用于向 AI 提问基础问题",
      "template": "我想了解[主题]，请帮我解释一下[具体内容]",
      "category": "prompt-basics",
      "unlockLevel": 1
    },
    {
      "id": "code-generation",
      "name": "代码生成模板",
      "description": "用于让 AI 生成代码",
      "template": "请用[语言]编写一个[功能]，要求：\n1. [要求1]\n2. [要求2]\n3. [要求3]",
      "category": "code-generation",
      "unlockLevel": 2
    },
    {
      "id": "debug-description",
      "name": "Debug 描述模板",
      "description": "用于描述代码错误",
      "template": "我的代码出错了：\n\n代码：\n```[语言]\n[代码]\n```\n\n错误信息：\n```\n[错误信息]\n```\n\n请帮我修复这个问题。",
      "category": "debug",
      "unlockLevel": 4
    },
    {
      "id": "code-optimization",
      "name": "代码优化模板",
      "description": "用于请求代码优化",
      "template": "这段代码可以优化吗？\n\n```[语言]\n[代码]\n```\n\n我想让它更[优化方向]。",
      "category": "optimization",
      "unlockLevel": 5
    },
    {
      "id": "task-breakdown",
      "name": "任务拆解模板",
      "description": "用于拆解复杂任务",
      "template": "我有一个复杂需求：[需求描述]\n\n请帮我拆解成可执行的小任务。",
      "category": "planning",
      "unlockLevel": 6
    }
  ]
}
```

---

## 总结

这个产品设计文档包含了：

1. **产品总览** - 定位、目标、设计原则
2. **Web 应用结构** - 页面结构、路由设计
3. **XP/Level/技能树系统** - 完整的游戏化机制
4. **16 个关卡设计** - 每关都有详细的任务、标准、反馈
5. **交互逻辑流程图** - 用户流程、评估逻辑、XP 流程
6. **MVP 实现方案** - 技术栈、项目结构、部署步骤
7. **数据结构设计** - 用户、关卡、技能树、模板数据

下一步是实现代码。需要我开始创建项目吗？