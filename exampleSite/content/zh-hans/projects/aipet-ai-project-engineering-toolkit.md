---
title: "构建跨 Agent 的 AI 项目工程管理系统：AIPET 设计方案"
date: 2026-12-06T21:43:00+08:00
lastmod: 2026-12-06T21:43:00+08:00
draft: false
description: "探讨如何通过项目记忆、会话归档、Agent Rules、Skills、Hooks、知识库和 CI/CD，构建一套跨模型、跨 IDE 的 AI 项目工程管理体系。"
slug: "ai-project-engineering-toolkit"
tags:
  - AI
  - Agent
  - 软件工程
  - 项目管理
  - 自动化测试
  - CI/CD
categories:
  - AI 辅助开发
  - 软件工程
---

本文讨论如何将 AI 编程从一次次孤立的对话，转变为具有连续历史、工程规范、知识积累和质量保障的长期软件开发过程。文章提出一套跨 Agent 的项目工程管理体系，并将其暂定命名为 **AIPET（AI Project Engineering Toolkit）**。

文章中的目录结构、配置文件和代码均为设计示例，实际落地时应根据项目类型、所使用的 Agent 平台和技术栈进行调整。

## 一、核心建议：不要把它设计成一个 Skill，而应该设计成一套完整的 AI 项目工程管理系统

你描述的能力，实际上已经超出了普通的 AI 编程辅助工具的范畴。

它希望解决的是一个更深层的问题：

**如何让一个 AI Agent 在长期的软件开发过程中，拥有持续的项目记忆、规范的工程管理能力、自动化的测试能力，以及跨模型、跨会话的连续工作能力。**

例如：

- 今天使用 ChatGPT 完成项目架构设计。
- 明天使用 Claude Code 实现某个功能。
- 后天使用 Codex 修复 Bug。
- 一周后换一个模型，或者开启一个全新的会话。

无论使用哪个 Agent，它都应该能够通过项目中的持久化资料，准确了解：

1. 这个项目是什么，为什么要开发。
2. 项目的架构、技术选型和设计原则是什么。
3. 目前已经完成了什么，还有什么没有完成。
4. 之前遇到过哪些问题，采用了什么解决方案。
5. 当前代码的测试覆盖情况，以及哪些地方不能随意修改。
6. 接下来应该做什么，以及如何验证自己的工作。

我建议把它定义为：

> **AI Project Engineering System（AI 项目工程管理系统）**
>
> 一个以项目文件为持久化记忆，以 Agent 为执行主体，以 Skills 为专业能力，以 Hooks 为自动化触发机制，以 CI/CD 为质量保障的协作体系。

这里有一个非常重要的设计原则：

**不要依赖大模型自己记住项目，而要让项目本身具备记忆能力。**

模型可以更换，会话可以结束，上下文可以丢失，但项目的知识、决策、进度和历史记录应该始终保留。

## 二、首先明确各类技术载体的职责

你提到的 Skill、Agent.md、Project Rules 等，其实不是相互替代的关系。它们解决的是不同层次的问题。

| 载体 | 主要职责 | 是否推荐 |
|---|---|---|
| AGENTS.md | 项目级通用开发规则和 Agent 工作指南 | 必须 |
| Project Rules | 特定 IDE 或 Agent 的规则配置 | 推荐 |
| Skills | 可重复调用的专业工作流程 | 必须 |
| Hooks | 在特定事件发生时自动执行操作 | 必须 |
| MCP | 连接外部工具、数据库和服务 | 按需 |
| CI/CD | 自动测试、质量检查和部署 | 必须 |
| 项目记忆文件 | 架构、进度、决策、历史记录 | 必须 |

可以将它们理解为以下分层关系：

```text
AGENTS.md / Project Rules
    告诉 Agent 应该遵守什么规则
              |
              v
           Skills
    告诉 Agent 遇到某类任务应该怎样工作
              |
              v
           Hooks
    在特定事件发生时自动触发操作
              |
              v
        Project Memory
    保存项目知识、决策、进度和开发历史
              |
              v
           CI/CD
    验证成果，确保代码质量和工程可靠性
```

这个架构的好处是：每一种机制只承担自己擅长的工作，不把所有逻辑都堆积在一个巨大的 `AGENTS.md` 或 Skill 文件中。

## 三、推荐的整体目录结构

我建议采用三个相互独立、但有明确关联的区域：

1. **工程管理区（Engineering）**：项目规划、架构、开发过程、决策、测试管理。
2. **代码区（Source Code）**：真正的软件项目代码，以及代码自身的测试、文档和构建配置。
3. **知识库区（Knowledge Base）**：开发过程中积累的技术知识、术语、设计思想和经验。

另外，单独建立会话归档区，保存 AI 与开发者的原始交流记录。

### 3.1 推荐目录树

下面是一套可以作为通用项目模板的目录结构。

```text
my-project/
│
├── AGENTS.md                   # Agent 总入口和项目开发规则
├── README.md                   # 项目介绍（面向人类）
│
├── .project/                   # 项目工程管理区
│   │
│   ├── index.md                # 项目管理入口
│   │
│   ├── 01-planning/             # 项目规划
│   │   ├── overview.md          # 项目目标、范围、需求
│   │   ├── requirements.md      # 功能需求
│   │   ├── roadmap.md           # 项目路线图
│   │   └── milestones.md        # 阶段性里程碑
│   │
│   ├── 02-architecture/         # 架构设计
│   │   ├── system-design.md     # 系统总体架构
│   │   ├── tech-stack.md        # 技术栈及选型理由
│   │   ├── directory-map.md     # 代码目录结构说明
│   │   ├── data-model.md        # 数据模型
│   │   ├── interfaces.md        # 接口设计
│   │   └── diagrams/            # 架构图、流程图
│   │
│   ├── 03-development/          # 开发管理
│   │   ├── current-state.md     # 当前项目状态
│   │   ├── next-tasks.md        # 下一步任务
│   │   ├── feature/             # 功能开发记录
│   │   ├── fix/                 # Bug 修复记录
│   │   ├── refactor/            # 重构记录
│   │   ├── test/                # 测试改进记录
│   │   └── changelog.md         # 重要变更索引
│   │
│   ├── 04-decisions/            # 技术决策记录
│   │   └── ADR/
│   │       ├── 0001-tech-stack.md
│   │       └── 0002-data-storage.md
│   │
│   ├── 05-quality/              # 质量管理
│   │   ├── testing-strategy.md  # 测试策略
│   │   ├── test-matrix.md       # 功能与测试对应关系
│   │   ├── quality-gates.md     # 质量门禁
│   │   └── known-issues.md      # 已知问题
│   │
│   ├── 06-documentation/        # 项目文档管理
│   │   ├── documentation-map.md
│   │   └── documentation-plan.md
│   │
│   ├── 07-sessions/             # AI 会话归档
│   │   ├── index.md
│   │   ├── 2026/
│   │   │   └── 12/
│   │   │       ├── session-001.md
│   │   │       └── session-001.jsonl
│   │   └── schemas/
│   │       └── session.schema.json
│   │
│   └── 08-reports/              # 自动生成的报告
│       ├── test-reports/
│       ├── coverage/
│       └── reviews/
│
├── knowledge/                   # 独立知识库
│   ├── index.md
│   ├── glossary/                 # 中英文术语
│   ├── concepts/                 # 技术概念、设计思想
│   ├── technologies/             # 技术、框架、工具
│   ├── patterns/                 # 设计模式、工程模式
│   ├── practices/                # 开发实践和经验
│   └── references/               # 参考资料
│
├── src/                          # 项目源代码
├── tests/                        # 自动化测试
├── docs/                         # 对外发布的技术文档
├── scripts/                      # 构建、开发辅助脚本
├── config/                       # 项目配置
│
├── .github/
│   └── workflows/                # CI/CD
│
└── .gitignore
```

这套结构并不是要求所有项目都必须创建每一个目录。初始化时根据项目类型决定哪些目录需要建立，避免产生大量空目录。

### 3.2 为什么推荐 `.project/`？

你提出的 `01.scheming/`、`02.structure/` 等方式是可行的，不过我更倾向于：

- 使用一个 `.project/` 作为工程管理区的统一入口。
- 使用数字前缀保证目录排序。
- 使用英文语义明确的目录名称。
- 使用连字符而不是点号分隔单词。

`.project/` 与 `src/`、`tests/` 等目录职责不同。

它主要保存的是：

- 项目的背景和设计意图。
- 开发过程中形成的决策。
- 每轮工作产生的历史记录。
- Agent 继续工作所需要的上下文。

这些内容应该尽可能独立于具体的代码实现。

不过有一个细节需要注意：

**工程管理区不等于不纳入 Git 管理。**

我建议：

| 内容 | Git 管理建议 |
|---|---|
| 项目架构和规划 | 纳入 |
| ADR 技术决策 | 纳入 |
| 功能和修复记录 | 纳入 |
| 项目状态和路线图 | 纳入 |
| 知识库 | 纳入 |
| 原始 AI 对话全文 | 根据隐私需求决定 |
| 临时测试报告 | 通常忽略 |
| 自动生成的覆盖率文件 | 通常忽略 |

原始会话可能包含密钥、个人信息、内部代码或敏感内容，因此不建议无差别提交到公开仓库。

### 3.3 三类文档必须区分

这里有一个很重要的设计问题：工程记录、正式文档和知识库不能混为一谈。

举个例子，假设正在开发 Hugo 主题。

| 内容 | 应该放在哪里 |
|---|---|
| 为什么选择 Hugo | `02-architecture/tech-stack.md` |
| 如何实现主题样式切换 | `02-architecture/system-design.md` |
| 今天完成了样式切换功能 | `03-development/feature/` |
| 为什么选择 CSS Variables | `04-decisions/ADR/` |
| CSS Variables 的原理 | `knowledge/concepts/` |
| 用户如何使用样式切换 | `docs/` |

它们分别对应：

- 项目事实。
- 开发历史。
- 技术决策。
- 通用知识。
- 面向用户的使用说明。

这种划分可以避免随着项目发展，所有知识都堆积在一个越来越庞大的 README 或开发日志中。

## 四、项目记忆系统：这是整个体系的核心

我认为这一部分最值得重点设计。

你的需求并不是简单地保存聊天记录，而是希望 Agent 能够在任意时间恢复项目的工作状态。

这里应该建立两种不同的记忆机制。

### 4.1 原始记忆：Session History

保存每次会话的原始内容。

每轮会话都应该具备唯一的 Session ID。

建议使用 JSONL 作为底层存储格式，每行一条记录。

例如：

```json
{
  "session_id": "20261206-001",
  "timestamp": "2026-12-06T19:30:00+08:00",
  "project": "my-project",
  "project_path": "/path/to/my-project",
  "agent": "codex",
  "provider": "openai",
  "model": "model-version",
  "model_version": "具体版本或快照标识",
  "working_directory": "/path/to/my-project",
  "git_branch": "feature/session-logging",
  "git_commit": "abc1234",
  "message_id": "msg-001",
  "role": "user",
  "content": "实现会话历史记录功能"
}
```

实际实现时还应该考虑：

- 消息顺序和父子关系。
- 工具调用及工具返回结果。
- 文件读写操作。
- 执行过的命令。
- 命令退出码。
- Agent 的最终回复。
- 会话中断和恢复状态。
- 模型信息无法获取时的标记。

这里建议区分三个概念：

**Session、Turn、Message。**

- Session：一次完整的会话。
- Turn：用户发起的一轮任务及 Agent 的响应过程。
- Message：具体的一条消息。

例如，一轮用户任务可能产生十几条 Agent 消息和工具调用记录。

不要将它们全部压缩成一段 Markdown 文本，否则未来很难进行检索、统计和自动化处理。

推荐采用：

- JSONL：完整、结构化的原始记录。
- Markdown：便于人类阅读的会话摘要。

### 4.2 结构化记忆：Project Memory

这是另一种更重要的记忆。

Agent 不需要每次重新阅读几百轮聊天记录，而是直接读取经过整理的项目状态。

我建议至少维护以下五份核心文件：

| 文件 | 作用 |
|---|---|
| `overview.md` | 项目目标和整体介绍 |
| `system-design.md` | 系统架构和设计 |
| `current-state.md` | 当前实际开发状态 |
| `decisions/` | 已经做出的技术决策 |
| `next-tasks.md` | 下一步工作计划 |

其中，`current-state.md` 尤其重要。

建议采用统一模板：

```markdown
# Current Project State

## 1. Last Updated
2026-12-06

## 2. Current Phase
Phase 2 - Feature Development

## 3. Completed
- [x] Project initialization
- [x] Basic configuration
- [x] Initial architecture

## 4. In Progress
- [ ] Session logging

## 5. Pending
- [ ] Automated test integration
- [ ] CI pipeline

## 6. Known Issues
- Session recovery is not implemented.

## 7. Current Technical Constraints
- Python 3.12+
- SQLite for local storage

## 8. Next Recommended Actions
1. Implement session event storage.
2. Add integration tests.
3. Update documentation.
```

这里最重要的是区分：

- 已经完成的事实。
- 正在进行的工作。
- 计划进行的工作。
- 尚未解决的问题。

不能因为 Agent 在某轮对话中提出了一个方案，就将其记录为已经实现的功能。

### 4.3 Agent 接手机制

每次开启新会话时，Agent 应该先执行一个固定的接手流程。

#### Session Resume Protocol

1. **识别项目**：确认当前工作目录、Git 分支和项目类型。
2. **读取项目规则**：读取 `AGENTS.md` 以及适用的局部规则。
3. **读取项目记忆**：阅读 `current-state.md`、`overview.md` 和必要的架构文档。
4. **检查开发现场**：检查 Git 状态、未提交修改、测试结果和未解决问题。
5. **恢复上下文**：查看最近的开发记录和相关会话摘要。
6. **确认下一步**：向用户简要汇报当前状态，再继续工作。

这里我特别建议增加一个机制：

**Agent 不能只相信项目状态文件，还必须通过代码和 Git 状态验证关键事实。**

例如，`current-state.md` 写着某功能已经完成，但代码中没有对应实现，那么应当以实际代码为准，并修正状态文件。

这能减少长期使用 Agent 时非常常见的记忆漂移问题。

## 五、会话自动记录系统：不能只依赖 Agent 自觉保存

这是你提出的第一个需求，也是整个体系中比较特殊的部分。

我建议将它设计为一个独立的 **Session Recorder（会话记录器）**。

它不应该只是一个 Skill，因为 Skill 本质上主要是给 Agent 提供工作流程和专业知识，并不能保证在每一条消息发生时都自动执行。

更合理的实现方式是：

### 5.1 Session Recorder Architecture

```text
AI Agent / IDE / CLI
  Codex、Claude Code、VS Code 等
            |
            | 消息、工具调用、会话事件
            v
      Platform Adapters
   ┌────────┬────────┬────────┐
   │ Codex  │ Claude │ VS Code│
   └────────┴────────┴────────┘
            |
            v
       统一事件处理器
 Normalize / Validate / Redact / Deduplicate
            |
            v
     ┌──────────────┬──────────────┐
     │    JSONL     │    SQLite    │
     │ 原始事件归档  │ 索引、查询、统计│
     └──────────────┴──────────────┘
            |
            v
    Markdown 摘要与项目记忆更新
```

### 5.2 为什么需要 Platform Adapter？

不同 AI 编程工具的会话机制并不相同。

有的提供 Hooks，有的提供会话文件，有的提供扩展 API，有的只能通过 CLI 或其他外围机制获得信息。

例如：

- Codex 可以通过项目指令、Skills 和相应的扩展机制组织工作流程。
- Claude Code 提供 Session 生命周期相关 Hooks。
- VS Code 可以通过 Agent 扩展机制与编辑器集成。

因此，不应该直接为某个 Agent 编写一个完全独立的记录系统。

应该设计统一接口：

```python
class SessionAdapter:

    def start_session(self):
        pass

    def on_message(self, message):
        pass

    def on_tool_call(self, tool):
        pass

    def on_tool_result(self, result):
        pass

    def end_session(self):
        pass
```

每个平台分别实现自己的 Adapter，最终输出统一的数据结构。

这样未来增加新的模型或 IDE，不需要重新设计数据库和整个记录系统。

需要特别注意：如果某个平台不开放完整的消息事件，Adapter 就不能承诺完整记录。应该明确标注记录来源、缺失事件和完整性，而不是假装所有平台都能被同样完整地监控。

### 5.3 JSONL 还是 SQLite？

我建议两者结合。

| 比较 | JSONL | SQLite |
|---|---|---|
| 人类可读 | 好 | 一般 |
| 追加写入 | 非常适合 | 适合 |
| 数据检索 | 较弱 | 强 |
| 复杂查询 | 不方便 | 方便 |
| 数据迁移 | 简单 | 需要处理数据库 |
| 多项目管理 | 一般 | 好 |

具体分工：

- JSONL：原始事件的持久化归档。
- SQLite：建立索引、搜索、统计。
- Markdown：生成可阅读的会话摘要。

例如，可以实现这样的查询：

```sql
-- 查找某个项目最近的会话
SELECT *
FROM sessions
WHERE project_id = ?
ORDER BY started_at DESC;

-- 查找某个 Bug 的历史修复记录
SELECT *
FROM messages
WHERE content LIKE '%CSS variable%'
ORDER BY timestamp DESC;
```

未来还可以加入全文检索，甚至向量检索。

### 5.4 会话记录应该保存哪些信息？

我建议将数据分成四类：

**A. Session Metadata**

- Session ID
- 开始时间、结束时间
- 项目名称和路径
- Agent 名称
- 模型提供商和模型 ID
- 模型版本（如果平台提供）
- Git 分支、Commit
- 工作目录

**B. Conversation Events**

- 用户消息
- Agent 回复
- 工具调用
- 工具返回
- 错误信息
- 执行结果

**C. Development Events**

- 新增文件
- 修改文件
- 删除文件
- 测试执行
- 测试结果
- Git 操作

**D. Session Summary**

- 本轮任务目标
- 实际完成的内容
- 修改的文件
- 遇到的问题
- 尚未完成的任务
- 下一步建议

需要增加一个安全机制：对 API Key、Token、密码、私钥等内容进行脱敏；同时设置排除目录和敏感文件规则。原始记录也应考虑加密和保留期限。

## 六、Skills 系统：把开发流程拆分为可复用的专业能力

我不建议只创建一个叫 `project-management` 的大 Skill，把所有开发流程都写进去。

更好的方式是拆分成一组互相配合的 Skills。

### 6.1 推荐的 Skills 设计

#### project-init

**核心能力：新项目初始化。**

- 识别项目类型和技术栈。
- 建立标准目录结构。
- 生成 AGENTS.md。
- 初始化工程管理文件。
- 建立测试、文档和知识库。

#### project-resume

**核心能力：恢复项目上下文。**

- 读取项目记忆。
- 检查 Git 状态。
- 查看最近开发记录。
- 识别未完成任务。
- 生成工作交接摘要。

#### feature-dev

**核心能力：新功能开发。**

- 需求分析。
- 技术方案。
- 代码实现。
- 测试用例。
- 文档更新。

#### bug-fix

**核心能力：Bug 修复。**

- 问题复现。
- 根因分析。
- 修复方案。
- 回归测试。
- 修复记录。

#### code-review

**核心能力：代码审查。**

- 逻辑错误。
- 安全风险。
- 性能问题。
- 代码规范。
- 测试完整性。

#### test-engineering

**核心能力：测试工程管理。**

- 测试策略。
- 测试用例设计。
- 自动化测试。
- 回归测试。
- 覆盖率分析。

#### project-doc

**核心能力：文档管理。**

- 架构文档。
- API 文档。
- 用户文档。
- 开发记录。
- 变更日志。

#### knowledge-capture

**核心能力：知识库维护。**

- 术语识别。
- 中英文对照。
- 技术概念解释。
- 设计模式归档。
- 重复知识合并。

#### release-management

**核心能力：发布管理。**

- 版本管理。
- Changelog。
- 发布检查。
- 构建和部署。

这些 Skills 应该遵循渐进式加载（Progressive Disclosure）原则。

每个 Skill 只包含自己的工作流程，需要时才读取更详细的参考资料和脚本。

这也是目前 Agent Skills 设计所采用的重要思想。Skill 可以包含 `SKILL.md`、`scripts/`、`references/` 和 `assets/` 等内容。

### 6.2 一个 Skill 的实际结构

例如：

```text
project-skills/
│
├── project-init/
│   ├── SKILL.md
│   ├── references/
│   │   ├── directory-template.md
│   │   └── project-types.md
│   └── scripts/
│       └── init_project.py
│
├── feature-dev/
│   ├── SKILL.md
│   ├── references/
│   │   └── feature-workflow.md
│   └── templates/
│       └── feature-record.md
│
├── bug-fix/
│   ├── SKILL.md
│   ├── references/
│   │   └── debugging-guide.md
│   └── templates/
│       └── fix-record.md
│
├── knowledge-capture/
│   ├── SKILL.md
│   ├── references/
│   │   └── glossary-template.md
│   └── scripts/
│       └── check_duplicates.py
│
└── project-resume/
    ├── SKILL.md
    └── scripts/
        └── project_status.py
```

Skill 的作用不是单纯告诉 AI 应该做什么，而是将流程标准化。

例如，`feature-development` 应该明确规定：

1. 开始编码前，分析需求和现有架构。
2. 判断是否需要更新技术设计。
3. 明确验收条件。
4. 实现功能。
5. 创建或更新测试。
6. 执行相关测试。
7. 更新项目文档。
8. 生成开发记录。
9. 更新项目状态。
10. 向用户汇报结果。

这样，无论换哪个 Agent，都可以遵循相同的开发方法。

## 七、AGENTS.md 和 Project Rules 应该怎样设计？

我建议把 `AGENTS.md` 作为项目级规则的标准入口。

不要将所有项目资料都放进去。

它应该是一个索引和约束文件。

例如：

```markdown
# AGENTS.md

# Project Engineering Rules

## 1. Project Overview

Read:
- .project/01-planning/overview.md
- .project/02-architecture/system-design.md

## 2. Project Memory

Before starting work:
- Read .project/03-development/current-state.md
- Read .project/03-development/next-tasks.md
- Check recent development records.

## 3. Development Rules

- Analyze before modifying code.
- Follow the existing architecture.
- Avoid unnecessary dependencies.
- Do not silently change public interfaces.
- Keep changes focused and reviewable.

## 4. Testing Rules

- Every new feature requires appropriate tests.
- Every bug fix should include a regression test.
- Run relevant tests after code changes.
- Do not claim tests passed without execution.

## 5. Documentation Rules

Update relevant documentation when behavior,
interfaces, configuration or architecture changes.

## 6. Knowledge Capture

Capture new technical terminology and concepts
in the project knowledge base.

## 7. Session Management

At the end of each completed task:
- Save the development record.
- Update current-state.md.
- Update next-tasks.md.
- Update the session summary.

## 8. Completion Criteria

A task is complete only after:
- Implementation is finished.
- Relevant tests are executed.
- Documentation is updated when necessary.
- Project records are updated.
- Remaining issues are reported.
```

为什么不直接将这些内容放在 Skill 里？

因为 `AGENTS.md` 的职责是始终约束 Agent 的工作方式，而 Skill 是按需使用的。

例如，一个 Agent 可能没有主动调用 `test-engineering`，但它仍然必须遵守项目中的测试规则。

Codex 官方文档也明确将 `AGENTS.md` 定位为项目级持久指令，并支持通过不同目录层级设置更具体的规则。VS Code 也将项目指令与可复用 Skill 工作流程区分开来。

**跨 Agent 兼容性建议：**

| 平台 | 主要规则入口 |
|---|---|
| Codex | `AGENTS.md` |
| VS Code Agent | `AGENTS.md` 及平台规则 |
| Claude Code | `CLAUDE.md`、Rules |
| 其他 Agent | 各自支持的项目指令文件 |

不要让不同平台分别维护一套内容不一致的开发规则。

最好以 `AGENTS.md` 和 `.project/` 中的通用文件作为事实来源，再通过平台适配文件引用或生成对应规则。某些平台不支持引用语法时，可以由初始化脚本生成适配文件。

## 八、测试与 CI/CD：让开发过程形成自动闭环

你提出的自动更新测试用例，是整个系统中非常重要的能力。

我建议将它设计为一个完整的质量闭环，而不是仅仅在开发完成后运行一次测试。

### 8.1 每次代码修改都应该触发测试评估

可以采用这样的规则：

| 开发行为 | 自动化动作 |
|---|---|
| 新增功能 | 添加功能测试 |
| 修复 Bug | 添加回归测试 |
| 修改 API | 更新接口测试 |
| 修改数据库 | 更新数据迁移和数据测试 |
| 修改配置 | 更新配置验证测试 |
| 修改 UI | 更新组件或端到端测试 |
| 重构 | 保持原有行为的回归测试 |
| 修改依赖 | 执行兼容性和构建检查 |

注意：不是所有代码修改都必须机械地增加一个测试文件。

Agent 应该先检查现有测试体系，尽可能扩展已有测试脚本，而不是为每个功能创建一个孤立的测试文件。

### 8.2 建立 Feature → Test 的关联

我建议维护一份 `test-matrix.md`。

例如：

```markdown
# Test Matrix

| Feature ID | Feature | Test File | Test Type |
|---|---|---|---|
| F001 | User Login | test_auth.py | Integration |
| F002 | User Register | test_register.py | Integration |
| F003 | Theme Switch | test_theme.py | Unit |
| F004 | Config Load | test_config.py | Unit |
```

每次新开发一个功能，就更新这张表。

这样可以回答一个非常重要的问题：

**项目中每一项功能，究竟有没有对应的自动化测试？**

还可以进一步记录：

- 测试是否通过。
- 最后一次执行时间。
- 测试对应的代码模块。
- 是否存在未覆盖的验收条件。

### 8.3 建议采用分层测试体系

#### Unit Tests（单元测试）

验证单个函数、类或组件。

#### Integration Tests（集成测试）

验证模块之间的协作。

#### End-to-End Tests（端到端测试）

验证完整用户流程。

#### Regression Tests（回归测试）

确保之前修复的问题没有重新出现。

#### Static Analysis（静态分析）

检查类型、格式、代码规范和潜在错误。

### 8.4 CI/CD 工作流

推荐使用 GitHub Actions 作为一个通用实现方案。

例如：

```text
代码提交
   │
   ▼
Git Push / Pull Request
   │
   ▼
CI Pipeline
   │
   ├── 检查代码格式
   │
   ├── 静态分析
   │
   ├── 单元测试
   │
   ├── 集成测试
   │
   ├── 构建验证
   │
   └── 覆盖率检查
          │
          ▼
      全部通过？
       /       \
     是         否
     │           │
     ▼           ▼
  允许合并     阻止合并
     │
     ▼
  发布 / 部署
```

这里要明确一个边界：

CI/CD 负责验证代码和执行自动化流程，不能依赖 AI 自己宣称测试通过。

应该由真实的测试命令、退出码和 CI 结果决定。

GitHub Actions 可以通过工作流自动执行测试、构建和发布任务，具体工作流应当根据项目技术栈配置。

### 8.5 一个值得增加的能力：测试缺口分析

我特别建议增加一个自动化检查：

当 Agent 完成代码修改后，分析：

- 本次修改涉及哪些函数和模块？
- 哪些已有测试覆盖了这些模块？
- 新增的逻辑是否有对应断言？
- 有没有只测试正常情况，而没有测试异常情况？
- 是否遗漏边界条件？

例如，新增加一个文件上传功能，测试不能只验证上传成功，还应该考虑：

- 文件不存在。
- 文件类型不合法。
- 文件超过大小限制。
- 文件名包含特殊字符。
- 用户没有权限。
- 存储失败。

这种测试缺口分析，可以作为 `test-engineering` Skill 的固定步骤。

## 九、知识库：不仅记录技术名称，还要形成可检索的知识网络

你的第三类目录——知识库，我认为非常有价值。

尤其是你希望 Agent 在每轮对话中，提取用户提到的正确中英文术语、技术概念和思想名称。

这实际上可以形成一个持续增长的项目知识体系。

但我建议不要将所有对话内容都变成知识库文章。

应该先分类，再判断是否值得收录。

### 9.1 知识库分类

| 分类 | 内容 | 示例 |
|---|---|---|
| Glossary | 中英文专业术语 | 回归测试 Regression Testing |
| Concepts | 基本技术概念 | 依赖注入 Dependency Injection |
| Technologies | 技术和工具 | Hugo、SQLite、Git |
| Patterns | 设计模式 | Adapter Pattern |
| Practices | 工程实践 | Test-Driven Development |
| References | 权威资料 | 官方文档、论文、书籍 |

### 9.2 术语词条模板

例如：

`knowledge/glossary/regression-testing.md`

```markdown
---
title: "回归测试"
term: "Regression Testing"
aliases:
  - 回归验证
category: "Software Testing"
created: 2026-12-06
---

# 回归测试（Regression Testing）

## Definition

回归测试是指在软件修改之后，
重新执行相关测试，以确认原有功能
没有因为本次修改而受到影响。

## 中文解释

当我们修复一个 Bug 或者增加新功能时，
可能会意外影响其他已经正常工作的功能。

回归测试就是为了发现这类问题。

## Related Concepts

- Unit Testing
- Integration Testing
- Test Automation

## Example

修复用户登录问题之后，
重新测试注册、登录、退出等相关流程。
```

### 9.3 建立术语之间的关系

例如：

```text
Software Testing（软件测试）
    |
    ├── Regression Testing（回归测试）
    ├── Unit Testing（单元测试）
    ├── Integration Testing（集成测试）
    └── End-to-End Testing（端到端测试）
```

每个知识词条还可以包含：

- 正式英文名称。
- 中文译名。
- 缩写。
- 同义词。
- 所属领域。
- 关联概念。
- 官方资料。
- 首次出现的会话。
- 在项目中的应用位置。

### 9.4 一个重要的原则：区分用户术语与标准术语

比如用户说：

> 让 AI 记住以前的开发过程。

Agent 可以识别出相关概念：

- Project Memory（项目记忆）
- Persistent Context（持久化上下文）
- Session Continuity（会话连续性）
- Context Handoff（上下文交接）

但是不能直接将用户的每一种表述都认定为标准技术术语。

应该先查证、合并重复概念，再确定正式的英文名称和中文解释。

同时建议在知识库中记录来源和可信程度：

- 官方定义。
- 学术定义。
- 行业常用说法。
- 项目内部约定。

这样可以逐步形成真正有价值的技术知识库，而不是一个不断膨胀的聊天关键词集合。

## 十、还有哪些值得增加的能力？

除了你已经提出的四大需求，我认为还有八项能力值得考虑。

### 10.1 ADR：架构决策记录

**强烈推荐。**

Architecture Decision Records。

每当项目发生重要技术选择时，都记录：

- 问题是什么？
- 有哪些备选方案？
- 为什么选择当前方案？
- 放弃其他方案的原因是什么？
- 未来可能产生哪些影响？

例如，为什么选择 SQLite 而不是 JSON 文件存储？

这个决定不应该仅仅存在于聊天记录中。

建议每项重要决策独立一个文件，采用编号管理。

### 10.2 Git 变更追踪

让每一项开发任务都能关联到：

- Git Branch。
- Commit Hash。
- 修改文件。
- 测试结果。
- 开发记录。
- 对应需求 ID。

这样以后出现问题，可以反向追溯：

某个功能是谁开发的、为什么这样设计、对应哪次修改、当时测试是否通过。

### 10.3 自动代码审查

每次完成任务之后，Agent 自动进行一次独立审查。

建议至少检查：

- 是否存在未处理的异常？
- 是否引入重复代码？
- 是否破坏已有接口？
- 是否存在安全漏洞？
- 是否遗漏测试？
- 是否与项目架构冲突？

对于较重要的功能，可以让另一个独立 Agent 负责审查，减少实现者自我验证的偏差。

### 10.4 项目依赖和环境管理

自动记录：

- 语言版本。
- 框架版本。
- 依赖列表。
- 操作系统要求。
- 环境变量。
- 数据库版本。
- 外部服务依赖。

还可以生成环境检查脚本。

例如新 Agent 接手时，自动检查：

```text
[✓] Python 3.12
[✓] Dependencies installed
[✓] Git repository available
[✗] Database not initialized
[✓] Test environment available
```

### 10.5 安全检查

建议增加：

- Secret Scanning。
- Dependency Vulnerability Scanning。
- 静态安全分析。
- 文件权限检查。
- 用户输入验证。
- 敏感信息脱敏。

尤其要将 AI 会话归档纳入安全管理，防止 API Key、数据库密码等进入公开 Git 仓库。

### 10.6 技术债务管理

增加：

`.project/05-quality/technical-debt.md`

记录：

- 为了快速开发暂时采用的妥协方案。
- 尚未完成的重构。
- 已知性能问题。
- 需要升级的依赖。
- 尚未解决的架构问题。

每次 Agent 修改相关模块时，都可以检查是否有机会顺手解决已有技术债务。

但不能擅自扩大本次任务范围。

### 10.7 任务和需求追踪

给每个需求分配唯一 ID：

```text
REQ-001  用户注册
REQ-002  用户登录
REQ-003  密码重置

FEAT-001 注册功能
FEAT-002 登录功能

TEST-001 注册测试
TEST-002 登录测试
```

形成：

```text
Requirement
     │
     ▼
Feature
     │
     ▼
Implementation
     │
     ▼
Test
     │
     ▼
Release
```

这样可以检查需求是否已经实现，以及每项需求是否有对应的测试。

### 10.8 Agent Handoff：多 Agent 协作交接

未来如果同时使用多个 Agent，这个功能会非常有用。

例如：

- Agent A 负责需求分析。
- Agent B 负责代码实现。
- Agent C 负责测试。
- Agent D 负责代码审查。

它们通过共享的项目记忆和任务记录交接，而不是通过复制粘贴聊天记录。

每次交接生成一个统一的任务摘要：

```markdown
# Agent Handoff

## Task
Implement theme switching.

## Completed
- Added style configuration.
- Implemented theme selector.

## Modified Files
- src/theme.js
- src/components/ThemeSelector.vue

## Tests
- Unit tests passed.

## Pending
- Add E2E tests.

## Constraints
- Preserve existing theme API.

## Next Action
Implement theme switching E2E tests.
```

这八项能力不必第一阶段全部实现，但建议在整体架构中预留位置。

## 十一、最终推荐：将整个系统设计成一个独立的工具，而不只是配置文件集合

经过上面的分析，我认为最合理的实现方向是：

**开发一个独立的、跨 Agent 的 AI Project Engineering Toolkit。**

暂时可以叫它：

### AIPET

**AI Project Engineering Toolkit**

AI 项目工程管理工具包。

为 AI 辅助软件开发提供统一的项目初始化、项目记忆、会话归档、开发规范、知识管理和自动化质量保障。

核心模块：

| 模块 | 主要职责 |
|---|---|
| Project Bootstrap | 项目初始化 |
| Project Memory | 持久化项目记忆 |
| Session Recorder | 会话记录 |
| Knowledge Base | 技术知识库 |
| Agent Skills | 标准化开发流程 |
| Quality Assurance | 测试和质量保障 |

### 11.1 最合理的技术分层

我建议最终采用下面的结构：

| 层次 | 组成 | 主要职责 |
|---|---|---|
| 第一层：规则层 | AGENTS.md、Rules | 约束 Agent |
| 第二层：能力层 | Skills | 提供标准工作流程 |
| 第三层：自动化层 | Hooks、Scripts | 自动执行任务 |
| 第四层：记忆层 | Markdown、JSONL、SQLite | 保存项目历史和知识 |
| 第五层：质量层 | Tests、CI/CD | 验证开发成果 |
| 第六层：适配层 | Platform Adapters | 适配不同 Agent |

另外，我建议增加一个统一的命令行入口。

例如：

```bash
# 初始化项目
aipet init

# 检查项目管理结构
aipet check

# 查看项目状态
aipet status

# 恢复项目上下文
aipet resume

# 生成本轮开发记录
aipet record

# 更新项目知识库
aipet knowledge update

# 检查测试缺口
aipet test audit

# 生成项目报告
aipet report
```

这样可以将原本依赖 Agent 自己执行的一些操作，交给确定性的程序处理。

例如，目录初始化、文件模板生成、Session ID 分配、JSONL 写入、数据库索引、文档检查等，都不应该让大模型每次从零编写。

**AI 负责理解和判断，程序负责可靠地执行。**

这是整个系统最重要的工程设计原则之一。

### 11.2 项目初始化流程

建议 `aipet init` 不要简单地一次性创建所有文件，而是分阶段初始化。

1. **项目识别**：识别项目类型、语言、框架、已有代码、Git 仓库和构建工具。
2. **项目规划**：与用户确认项目目标、功能范围、技术栈和关键约束。
3. **工程结构生成**：创建 `.project/`、`knowledge/`、`tests/`、`docs/` 等目录。
4. **规则和 Skills 安装**：生成 `AGENTS.md`，安装或关联所需 Skills，配置平台适配文件。
5. **测试环境初始化**：根据技术栈配置测试框架、测试命令和 CI 工作流。
6. **记忆系统初始化**：创建项目状态文件、会话索引、知识库索引和数据存储结构。
7. **初始化验证**：检查目录、规则、脚本、测试和 CI 配置是否完整。

对于已经存在的项目，初始化程序应当先进行扫描和分析，再补充缺失的结构，绝不能直接覆盖已有配置。

### 11.3 每轮开发的自动化流程

这是系统最核心的日常工作流程。

```mermaid
flowchart TD
    A["开始会话"] --> B["加载项目规则"]
    B --> C["恢复项目记忆"]
    C --> D["检查 Git 和代码状态"]
    D --> E["理解用户任务"]
    E --> F["需求分析和技术方案"]
    F --> G["代码实现"]
    G --> H["测试与代码审查"]
    H --> I{"是否通过？"}
    I -->|否| G
    I -->|是| J["更新测试和文档"]
    J --> K["记录 Feature / Fix"]
    K --> L["提取知识和术语"]
    L --> M["更新项目状态"]
    M --> N["保存会话摘要"]
    N --> O["Git / CI 检查"]
    O --> P["完成并交接"]
```

注意这里需要区分自动更新和需要用户确认的操作：

| 操作 | 建议 |
|---|---|
| 保存会话记录 | 自动 |
| 更新任务进度 | 自动，但需核实 |
| 更新测试用例 | Agent 分析后执行 |
| 更新知识库 | 自动整理，必要时人工审核 |
| 修改架构决策 | 需要确认 |
| 删除重要项目文档 | 需要确认 |
| Git Commit / Push | 根据用户授权 |
| 部署生产环境 | 必须经过授权和质量门禁 |

这样可以避免 AI 为了完成流程而擅自改变项目的重要设计。

## 十二、具体应该分几个阶段实施？

我不建议一开始就实现完整系统。它涉及会话采集、数据库、Agent 适配、自动化测试等多个领域，开发量不小。

建议分成四个阶段。

### Phase 1：项目工程基础

**优先实现，建立最小可用系统。**

- 项目目录模板。
- AGENTS.md 模板。
- 项目初始化脚本。
- 项目状态管理。
- Feature / Fix 记录模板。
- 基本 Skills。

### Phase 2：项目记忆和会话管理

- Session Recorder。
- JSONL 统一事件格式。
- SQLite 索引。
- Markdown 会话摘要。
- 项目恢复机制。
- 中英文术语知识库。

### Phase 3：自动化质量管理

- 测试体系初始化。
- Feature → Test 关联。
- 测试缺口分析。
- CI 工作流。
- 自动代码审查。
- 依赖和安全检查。

### Phase 4：跨 Agent 协作

- Codex Adapter。
- Claude Code Adapter。
- VS Code Adapter。
- 多 Agent Handoff。
- 项目历史检索。
- 可选的 Web 管理界面。

### 12.1 技术选型建议

如果由我来设计第一版，我会选择：

| 模块 | 技术选择 | 原因 |
|---|---|---|
| 核心程序 | Python | 开发效率高，适合文件处理和自动化 |
| CLI | Typer | 方便建立命令行工具 |
| 数据库 | SQLite | 轻量、无服务器、易迁移 |
| 原始记录 | JSONL | 适合事件追加写入 |
| 文档 | Markdown | 跨 Agent、跨平台 |
| 配置 | TOML | 适合结构化项目配置 |
| 项目模板 | Jinja2 | 方便动态生成目录和文件 |
| 自动化 | Hooks + Scripts | 确定性执行 |
| CI/CD | GitHub Actions | 通用且生态成熟 |
| 测试 | pytest 或项目原生测试框架 | 按技术栈选择 |

不需要一开始就引入 Docker、Redis、PostgreSQL 或独立服务器。

对于个人开发者和中小型项目，本地 Python + SQLite 足以承担第一阶段和第二阶段的大部分工作。

### 12.2 还需要一个统一的配置文件

建议在项目根目录增加：

`.aipet.toml`

例如：

```toml
[project]
name = "my-project"
version = "0.1.0"
language = "python"

[structure]
engineering = ".project"
knowledge = "knowledge"
source = "src"
tests = "tests"
docs = "docs"

[session]
enabled = true
format = "jsonl"
summary = true
database = ".project/sessions.db"

[knowledge]
enabled = true
glossary = true
auto_capture = true
require_review = false

[testing]
enabled = true
auto_detect = true
coverage = true

[ci]
enabled = true
provider = "github-actions"

[security]
redact_secrets = true
exclude_sensitive_files = true
```

这只是初始配置示例，实际应该允许不同项目调整目录、会话存储位置、知识库策略和 CI 平台。

# 十三、我的最终判断

我认为你的想法有一个非常值得坚持的方向：

**不要再把 AI 编程看作一次次孤立的对话，而应该把它看作一个有连续历史、有工程规范、有知识积累、有质量保障的长期软件开发过程。**

从技术架构上，我会作出以下选择：

| 问题 | 最终建议 |
|---|---|
| 用什么作为整体载体？ | 独立的 AIPET 工具包 |
| 项目规则放在哪里？ | AGENTS.md |
| 专业开发流程放在哪里？ | 多个独立 Skills |
| 如何保证自动执行？ | Hooks + Python Scripts |
| 项目记忆放在哪里？ | `.project/` |
| 会话原始记录采用什么格式？ | JSONL |
| 会话查询采用什么技术？ | SQLite |
| 通用知识放在哪里？ | `knowledge/` |
| 测试体系如何管理？ | Tests + Test Matrix |
| 如何保证质量？ | CI/CD + Quality Gates |
| 如何适配不同 Agent？ | Platform Adapters |

还有两个设计原则，我认为尤其重要：

**第一，项目记忆必须以文件和标准数据格式为基础，而不能依赖某个 AI 平台的内部记忆功能。**

这样即使未来更换模型、IDE 或 Agent，也不会丢失项目的知识积累。

**第二，尽量让 Agent 的工作成果具有可验证性。**

不能仅仅记录 Agent 说自己完成了什么，而应该关联实际代码、Git 变更、测试结果和 CI 结果。

这才是真正意义上的工程管理。

# 十四、建议下一步先做什么？

我建议不要马上编写 Session Recorder，也不要马上开发完整 CLI。

先完成一份正式的 **AIPET 技术设计规范（Technical Specification）**，将整个系统固定为一套可实施的工程蓝图。

我建议这份规范包含：

1. 系统总体架构和设计原则。
2. 完整项目目录规范。
3. `.aipet.toml` 配置规范。
4. 项目记忆文件的数据结构和更新规则。
5. Session Recorder 的事件模型及 JSONL Schema。
6. SQLite 数据库设计。
7. Skills 体系及各 Skill 的职责。
8. AGENTS.md 规范及跨平台适配策略。
9. 知识库分类、术语标准和索引机制。
10. 测试工程及 CI/CD 规范。
11. Agent 工作流程和交接协议。
12. 安全、权限、数据完整性和异常恢复机制。
13. 分阶段开发路线图和验收标准。

**我尤其建议把 AIPET 本身也作为一个标准的软件项目来开发，使用我们刚刚设计的这套工程管理机制管理它自己。** 这样可以在真实开发中检验这套体系是否有效。

### 参考资料

- [Codex：AGENTS.md 项目指令](https://developers.openai.com/codex/guides/agents-md)
- [Anthropic：Agent Skills 官方文档](https://docs.anthropic.com/en/docs/claude-code/skills)
- [VS Code：Agent Customization](https://code.visualstudio.com/docs/copilot/customization/overview)
- [Claude Code：Skills、Hooks、Rules 与 Subagents](https://docs.anthropic.com/en/docs/claude-code/hooks)
- [GitHub Actions 官方文档](https://docs.github.com/en/actions)

---

**结语：** AIPET 的目标不是让 Agent 记住更多聊天内容，而是让软件项目拥有一套独立于模型的、可持续维护的工程记忆和质量管理体系。AI 负责理解、分析和创造，标准化文件、自动化程序与 CI/CD 负责记录、执行和验证。
