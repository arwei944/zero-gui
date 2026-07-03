# 9. 目录结构

## 9.1 顶层结构

```
zero-gui/
├── web/                        # Web UI 前端 (React + Vite)
│   ├── src/
│   │   ├── components/         # UI 组件
│   │   │   ├── chat/           # 聊天相关组件
│   │   │   │   ├── ChatView.tsx
│   │   │   │   ├── MessageList.tsx
│   │   │   │   ├── UserMessage.tsx
│   │   │   │   ├── AssistantMessage.tsx
│   │   │   │   ├── InputArea.tsx
│   │   │   │   ├── SlashCommands.tsx
│   │   │   │   └── StreamRenderer.tsx     # SSE 流渲染
│   │   │   ├── tools/          # Tool Call 卡片
│   │   │   │   ├── ToolCallCard.tsx       # 通用 tool 卡片容器
│   │   │   │   ├── ReadFileCard.tsx
│   │   │   │   ├── EditFileCard.tsx
│   │   │   │   ├── ExecCommandCard.tsx
│   │   │   │   ├── WebFetchCard.tsx
│   │   │   │   └── PermissionCard.tsx
│   │   │   ├── session/        # 会话管理
│   │   │   │   ├── SessionList.tsx
│   │   │   │   ├── SessionItem.tsx
│   │   │   │   └── SessionGroup.tsx
│   │   │   ├── file/           # 文件浏览器
│   │   │   │   ├── FileTree.tsx
│   │   │   │   ├── FileViewer.tsx
│   │   │   │   └── DiffView.tsx
│   │   │   ├── settings/       # 设置面板
│   │   │   │   ├── SettingsPanel.tsx
│   │   │   │   ├── ProvidersTab.tsx
│   │   │   │   ├── ModelsTab.tsx
│   │   │   │   ├── MCPServersTab.tsx
│   │   │   │   ├── SkillsTab.tsx
│   │   │   │   └── CronTab.tsx
│   │   │   ├── layout/         # 布局组件
│   │   │   │   ├── TopBar.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── StatusBar.tsx
│   │   │   ├── shared/         # 通用组件
│   │   │   │   ├── PermissionDialog.tsx
│   │   │   │   ├── PlanView.tsx
│   │   │   │   └── TokenUsage.tsx
│   │   │   └── ui/             # shadcn/ui 组件
│   │   │       ├── button.tsx
│   │   │       ├── dialog.tsx
│   │   │       ├── dropdown-menu.tsx
│   │   │       ├── select.tsx
│   │   │       └── ...
│   │   ├── hooks/              # 自定义 hooks
│   │   │   ├── useSSE.ts               # SSE 连接管理
│   │   │   ├── useChat.ts              # 聊天状态
│   │   │   ├── useSession.ts           # 会话管理
│   │   │   └── usePermission.ts        # 权限授权
│   │   ├── stores/             # Zustand 状态
│   │   │   ├── chatStore.ts
│   │   │   ├── sessionStore.ts
│   │   │   ├── configStore.ts
│   │   │   └── permissionStore.ts
│   │   ├── lib/                # 工具函数
│   │   │   ├── api.ts          # API 客户端
│   │   │   ├── stream-parser.ts # stream-json 解析
│   │   │   └── utils.ts
│   │   ├── types/              # TypeScript 类型
│   │   │   ├── chat.ts
│   │   │   ├── session.ts
│   │   │   ├── tool.ts
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── api/                        # Go API 后端
│   ├── cmd/
│   │   └── server/
│   │       └── main.go         # 入口
│   ├── internal/
│   │   ├── handler/            # HTTP 处理器
│   │   │   ├── chat.go         # POST /api/chat, GET /stream
│   │   │   ├── session.go      # session CRUD
│   │   │   ├── config.go       # provider/model 配置
│   │   │   ├── file.go         # 文件操作
│   │   │   ├── permission.go   # 权限响应
│   │   │   ├── mcp_skill.go    # MCP/Skills 管理
│   │   │   ├── cron.go         # 定时任务
│   │   │   └── system.go       # 健康检查/版本
│   │   ├── zero/               # Zero 交互核心
│   │   │   ├── executor.go     # zero exec 进程管理
│   │   │   ├── stream.go       # stream-json 解析器
│   │   │   ├── session.go      # session 文件读写
│   │   │   └── permission.go   # 权限交互
│   │   ├── config/             # 配置管理
│   │   │   └── manager.go
│   │   ├── model/              # 数据模型
│   │   │   ├── session.go
│   │   │   ├── message.go
│   │   │   ├── tool.go
│   │   │   └── permission.go
│   │   └── sse/                # SSE 工具
│   │       └── writer.go
│   ├── go.mod
│   └── go.sum
│
├── desktop/                    # Tauri 桌面端 (Phase 4)
│   ├── src-tauri/
│   │   ├── src/
│   │   │   └── main.rs
│   │   ├── Cargo.toml
│   │   └── tauri.conf.json
│   └── package.json
│
├── docker/
│   ├── Dockerfile              # 多阶段构建
│   └── nginx.conf              # 静态文件服务
│
├── docker-compose.yml
├── .env.example
├── Makefile
└── README.md
```

## 9.2 文件命名规范

| 类型 | 规范 | 示例 |
|---|---|---|
| React 组件 | PascalCase.tsx | `ChatView.tsx` |
| Hooks | useXxx.ts | `useSSE.ts` |
| Stores | xxxStore.ts | `chatStore.ts` |
| Types | xxx.ts | `chat.ts` |
| Go 文件 | snake_case.go | `executor.go` |
| CSS | tailwind (内联) | -- |
