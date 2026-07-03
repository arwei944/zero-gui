# 7. API 设计

## 7.1 基础信息

- Base URL: `http://localhost:8080/api`
- 响应格式: JSON
- 流式格式: SSE (text/event-stream)

## 7.2 端点列表

### 会话管理

```
GET    /api/sessions
  描述: 列出所有本地 session
  返回: { sessions: [{ id, title, created_at, updated_at, preview }] }

GET    /api/sessions/:id
  描述: 获取单个 session 详情
  返回: { id, title, messages: [...], metadata }

DELETE /api/sessions/:id
  描述: 删除 session
```

### 聊天

```
POST   /api/chat
  描述: 发送消息，启动 zero exec 流
  请求: { session_id?, messages: [{ role, content }], model?, provider? }
  返回: { session_id, stream_url }

GET    /api/chat/:session_id/stream
  描述: SSE 流式获取回复
  事件:
    event: message     data: { role: "assistant", content: "..." }
    event: tool_call   data: { id, tool, args, status: "running"|"done"|"error" }
    event: tool_result data: { id, tool, result }
    event: permission  data: { id, action, path?, command?, description }
    event: error       data: { message }
    event: done        data: { summary }

POST   /api/chat/:session_id/cancel
  描述: 取消当前正在执行的请求
```

### 权限

```
POST   /api/permissions/respond
  描述: 回复权限请求
  请求: { permission_id, approved: bool }

GET    /api/permissions/policy
  描述: 获取当前 sandbox 策略
  返回: { default_allow_read, file_write, shell, network, ... }
```

### Providers & Models

```
GET    /api/providers
  描述: 列出所有配置的 provider
  返回: [{ name, type, active, models: [...] }]

POST   /api/providers/setup
  描述: 运行 provider 设置向导

PUT    /api/providers/:name
  描述: 更新 provider 配置

GET    /api/providers/detect
  描述: 自动检测本地 provider (Ollama, LM Studio)

GET    /api/models
  描述: 列出所有可用模型
  返回: [{ id, name, provider, capabilities }]
```

### 文件

```
GET    /api/files
  描述: 列出工作区文件（树形）
  参数: path, depth

GET    /api/files/read
  描述: 读取文件内容
  参数: path

POST   /api/files/write
  描述: 写入文件内容

GET    /api/files/diff
  描述: 获取文件 diff（与 git HEAD 比较）
  参数: path

GET    /api/files/info
  描述: 获取 repo 信息（对应 zero repo-info）
```

### 配置

```
GET    /api/config
  描述: 获取当前 Zero 配置

PUT    /api/config
  描述: 更新配置

GET    /api/doctor
  描述: 运行健康检查（对应 zero doctor）
```

### Git

```
GET    /api/changes
  描述: 获取本地 Git 变更（对应 zero changes）

POST   /api/changes/commit
  描述: 提交变更

GET    /api/worktrees
  描述: 列出 worktree（对应 zero worktrees）

POST   /api/worktrees
  描述: 创建新的 worktree
```

### MCP & Skills

```
GET    /api/mcp/servers
  描述: 列出 MCP Server

POST   /api/mcp/servers
  描述: 添加 MCP Server

DELETE /api/mcp/servers/:id
  描述: 删除 MCP Server

GET    /api/skills
  描述: 列出 skills

PUT    /api/skills/:name
  描述: 更新 skill 内容
```

### Cron

```
GET    /api/cron/jobs
  描述: 列出定时任务

POST   /api/cron/jobs
  描述: 创建定时任务

DELETE /api/cron/jobs/:id
  描述: 删除定时任务
```

### 系统

```
GET    /api/context
  描述: Token 用量（对应 zero context）

GET    /api/usage
  描述: 用量和成本（对应 zero usage）

GET    /api/version
  描述: Zero + GUI 版本信息
```

## 7.3 SSE 事件格式

```json
// 连接 SSE 流
GET /api/chat/:session_id/stream

// 事件流:
event: message
data: {"role": "assistant", "content": "让我看看这个文件..."}

event: tool_call
data: {"id": "tc_1", "tool": "read_file", "args": {"path": "pkg/foo.go"}, "status": "running"}

event: tool_result
data: {"id": "tc_1", "tool": "read_file", "result": "package foo\n\nfunc Bar() {...}"}

event: tool_call
data: {"id": "tc_2", "tool": "edit_file", "args": {"path": "pkg/foo.go", "old": "...", "new": "..."}, "status": "running"}

event: permission
data: {"id": "perm_1", "action": "write_file", "path": "pkg/foo.go", "description": "修改文件 pkg/foo.go"}

event: done
data: {"summary": "已修复测试，所有测试通过"}
```
