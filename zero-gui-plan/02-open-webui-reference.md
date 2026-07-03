# 2. 参考项目：Open WebUI 架构分析

[Open WebUI](https://github.com/open-webui/open-webui)（144k stars）是一个成熟的
自托管 AI 平台，支持 Ollama / OpenAI 等多种模型后端。其架构为本项目提供了重要参考。

## 2.1 Open WebUI 架构总览

```
┌─────────────────────────────────────────┐
│            Web UI (SvelteKit)             │
│  src/lib/   src/routes/   src/components/ │
│  Chat · Settings · Documents · Admin      │
└──────────────────┬──────────────────────┘
                   │ HTTP + WebSocket
┌──────────────────▼──────────────────────┐
│          Backend (Python FastAPI)         │
│  backend/open_webui/                      │
│  ├─ routers/     API 路由                 │
│  ├─ models/     数据模型                  │
│  ├─ utils/      工具函数                  │
│  ├─ internal/   内部逻辑                  │
│  ├─ socket/     WebSocket                 │
│  ├─ retrieval/  RAG                       │
│  ├─ tools/      Tools 系统               │
│  └─ config.py   配置                      │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│          Model Backend (Ollama/OpenAI)    │
└─────────────────────────────────────────┘
```

## 2.2 可借鉴的设计

| Open WebUI 特性 | 借鉴方式 |
|---|---|
| **Chat 流式渲染** | 将 Zero 的 stream-json 输出渲染为可读的 tool call 卡片、diff 视图 |
| **Model/Provider 选择** | 对应的 Zero 的 provider/model 两级切换 |
| **Session 管理** | 对应 Zero 的本地 session 存储，可恢复/回滚 |
| **文件上传/RAG** | 对应 Zero 的工作区文件管理和 web_fetch |
| **Tool/Plugin 系统** | 对应 Zero 的 MCP/Tools/Skills 管理 |
| **Docker 部署** | Zero GUI 同样采用 Docker-first |
| **i18n 国际化** | 后续支持多语言 |
| **RBAC 权限** | 对应 Zero 的 sandbox 权限策略 |

## 2.3 关键差异与调整

| 方面 | Open WebUI | Zero GUI |
|---|---|---|
| 核心功能 | 对话 + RAG + 模型管理 | 编码智能体（编辑文件、执行命令） |
| 后端语言 | Python (FastAPI) | **Go**（与 Zero 语言一致，可直接复用核心库） |
| 实时通信 | WebSocket | **SSE**（Server-Sent Events），匹配 Zero 的 stream-json 协议 |
| 权限模型 | 用户 RBAC | Zero sandbox 策略（文件/命令/网络逐项授权） |
| 数据存储 | SQLite / PostgreSQL | Zero 本地磁盘 session 文件 |
