# 6. UI 设计与组件树

## 6.1 整体布局

```
┌─────────────────────────────────────────────────┐
│  ┌──────┐                                        │
│  │ Logo │  Model: [claude-sonnet-4.5 ▼]  ⚙️     │  ← 顶部栏
│  │ Zero │  Provider: [Anthropic ▼]     📊       │
│  └──────┘                                        │
├──────────┬──────────────────────────────────────┤
│          │                                      │
│  Sessions│  ┌─ Chat Message ─────────────────┐  │
│  ┌──────┐ │  │ User: 修复 ./pkg 中的测试     │  │
│  │今天   │ │  └──────────────────────────────┘  │
│  │ 修复bug│ │  ┌─ AI Response ──────────────┐  │
│  │ 重构api│ │  │ 📖 Reading: pkg/test.go    │  │  ← tool call 卡片
│  ├──────┤ │  │ 📝 Editing: pkg/foo.go       │  │
│  │昨天   │ │  │   ┌─ Diff ───────────────┐  │  │
│  │ 新功能 │ │  │   │ - old code           │  │  │
│  │ 重构   │ │  │   │ + new code           │  │  │
│  │        │ │  │   └──────────────────────┘  │  │
│  ├──────┤ │  │ ✅ 测试通过                  │  │
│  │上周   │ │  └──────────────────────────────┘  │
│  │  ...   │ │                                   │
│  └──────┘ │  ┌─────────────────────────┐  │
│           │  │ 输入消息...  [🔍 执行]   │  │  ← 输入区
│           │  └─────────────────────────┘  │
│           │    权限: [🔒 需授权]          │  ← 权限状态指示
├──────────┴──────────────────────────────────────┤
│  🔌 MCP: 3 connected  |  📊 1.2K tokens used   │  ← 底部状态栏
└─────────────────────────────────────────────────┘
```

## 6.2 组件树

```
App
├── TopBar
│   ├── Logo
│   ├── ModelSelector       ← 模型下拉
│   ├── ProviderSelector    ← Provider下拉
│   ├── ThemeToggle
│   └── SettingsButton
├── MainLayout
│   ├── Sidebar
│   │   ├── SessionList
│   │   │   ├── SessionGroup ("今天", "昨天", "上周")
│   │   │   └── SessionItem (title, preview, time)
│   │   └── NewSessionButton
│   └── ChatArea
│       ├── MessageList
│       │   ├── UserMessage
│       │   └── AssistantMessage
│       │       ├── TextBlock           ← 普通文本
│       │       ├── ToolCallCard        ← tool 执行卡片
│       │       │   ├── ReadFileCard
│       │       │   ├── EditFileCard    ← 含 DiffView
│       │       │   ├── ExecCommandCard ← 含 TerminalOutput
│       │       │   ├── WebFetchCard
│       │       │   └── PermissionCard  ← 权限请求
│       │       └── PlanCard            ← /spec, /plan 展示
│       ├── InputArea
│       │   ├── TextInput
│       │   ├── SlashCommands           ← / 快捷命令
│       │   ├── ImageAttach
│       │   └── SendButton
│       └── PermissionIndicator
├── SettingsPanel (Modal/Drawer)
│   ├── ProvidersTab
│   ├── ModelsTab
│   ├── MCPServersTab
│   ├── SkillsTab
│   ├── CronTab
│   └── AboutTab
├── StatusBar
│   ├── MCPStatus
│   ├── TokenUsage
│   └── SandboxStatus
└── PermissionDialog (Modal)
    ├── PermissionDetail
    ├── ApproveButton
    └── DenyButton
```

## 6.3 Tool Call 卡片设计

每种 tool call 使用不同的视觉标识：

| Tool | 图标 | 卡片颜色 | 展示内容 |
|---|---|---|---|
| `read_file` | 📖 | 蓝 | 文件路径 + 内容预览（可折叠） |
| `edit_file` | ✏️ | 黄 | 文件路径 + 内联 diff |
| `exec_command` | 💻 | 紫 | 命令 + 终端输出（支持折叠长输出） |
| `web_fetch` | 🌐 | 绿 | URL + 返回内容摘要 |
| `permission_request` | 🔒 | 红/橙 | 请求详情 + 授权/拒绝按钮 |
| `plan` | 📋 | 灰 | 步骤列表（可展开/折叠） |
| `done` | ✅ | 绿 | 任务完成摘要 |

## 6.4 响应式设计

- **Desktop** (≥1024px): 完整三栏布局（Sidebar + Chat + 右侧面板）
- **Tablet** (768-1023px): 侧栏可折叠，右侧面板为抽屉
- **Mobile** (<768px): 单栏布局，所有面板均为全屏模态

参考 Open WebUI 的响应式策略。
