# 4. 总体架构

## 4.1 架构图

```
┌──────────────────────────────────────────────────────┐
│                   浏览器 (Browser)                      │
│  ┌────────────────────────────────────────────────┐   │
│  │              React SPA (Web UI)                 │   │
│  │  ┌─────────┐ ┌──────────┐ ┌────────────────┐   │   │
│  │  │ ChatView │ │ SessionList│ │ SettingsPanel │   │   │
│  │  └────┬────┘ └────┬─────┘ └───────┬────────┘   │   │
│  │       │           │              │              │   │
│  │  ┌────▼───────────▼──────────────▼──────────┐   │   │
│  │  │          API Client (fetch + SSE)         │   │   │
│  │  └────────────────┬─────────────────────────┘   │   │
│  └───────────────────┼─────────────────────────────┘   │
└──────────────────────┼────────────────────────────────┘
                       │ HTTP (REST + SSE)
                       │
┌──────────────────────▼────────────────────────────────┐
│                API Server (Go)                         │
│                                                        │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ chat handler │  │ session mgr  │  │ config API   │  │
│  │ (SSE stream) │  │ (list/resume)│  │ (providers/  │  │
│  └──────┬──────┘  └──────┬───────┘  │  models/etc)  │  │
│         │                │          └──────────────┘  │
│         │                │                            │
│  ┌──────▼────────────────▼───────────────────────┐   │
│  │           Zero Exec Wrapper                      │   │
│  │   spawns `zero exec`, parses stream-json        │   │
│  └───────────────────┬───────────────────────────┘   │
└──────────────────────┼──────────────────────────────┘
                       │ os.exec / stdio pipe
                       │
┌──────────────────────▼──────────────────────────────┐
│              Zero CLI (zero exec)                     │
│    sandbox · tools · sessions · provider · models     │
└─────────────────────────────────────────────────────┘
```

## 4.2 核心通信方式

### 4.2.1 请求-响应 (REST)

```
POST /api/chat  { messages: [...] }
  → API 启动 `zero exec --output-format stream-json`
  → 返回 SSE 流
```

### 4.2.2 流式通信 (SSE)

```
GET /api/chat/:id/stream
  → 持续输出 Zero 的 stream-json 事件
  → 事件类型: text, tool_call, tool_result, error, done
```

### 4.2.3 权限交互

```
SSE event: { type: "permission_request", id: "...", action: "write_file", path: "..." }
  → GUI 弹出授权对话框
  → POST /api/permissions/respond { id: "...", approved: true/false }
  → API 向 Zero stdin 写入授权回复
```

## 4.3 模块职责

| 模块 | 职责 |
|---|---|
| **API Server** | HTTP 服务，SSE 流管理，Zero 进程生命周期管理 |
| **Zero Exec Wrapper** | 管理 `zero exec` 子进程，解析 stream-json，处理权限交互 |
| **Session Manager** | 读取 Zero 本地 session 文件，列表/恢复/删除 |
| **Config Manager** | 读取/写入 Zero 配置文件（providers, models, settings） |
| **File Manager** | 工作区文件浏览、diff 生成 |
