# 5. 阶段规划

## Phase 1 — 核心聊天界面 (MVP)

**目标**：实现基础的聊天交互，覆盖 Zero 核心编码工作流。

### 功能

- [x] Chat 消息面板 — 显示用户输入和 AI 回复
- [x] 流式渲染 — SSE 流式输出 zero 回复，支持 tool call 卡片渲染
- [x] Tool Call 可视化 — 区分显示 `read_file`、`edit_file`、`exec_command`、`web_fetch` 等操作
- [x] Session 管理 — 侧边栏显示会话列表，新建/切换/删除会话
- [x] Model/Provider 下拉选择 — 切换当前使用的 provider 和 model
- [x] 权限授权弹窗 — GUI 弹窗展示 sandbox 授权请求（文件写入、命令执行）
- [x] 上下文展示 — 当前会话的 token 用量概览

### 技术要点

- 搭建 React + Vite + shadcn/ui 项目
- 搭建 Go API Server + SSE 端点
- 实现 `zero exec` 包装器（子进程管理、stream-json 解析）
- 实现基本的 Session 读取（解析 Zero 本地 session 文件）

### 交付物

- 可通过 `http://localhost:5173` 访问的 Web UI
- API Server 可通过 `go run ./api` 启动
- Dockerfile 单容器部署

---

## Phase 2 — 文件与工作区

**目标**：实现文件浏览、编辑、差异对比等开发工作流。

### 功能

- [x] 文件浏览器 — 树形展示工作区文件结构
- [x] Code Diff 视图 — 展示 Zero 文件编辑的前后差异（side-by-side / unified）
- [x] 内置编辑器 — 集成 Monaco Editor，直接编辑文件
- [x] Git 变更面板 — 展示 `zero changes` 结果，暂存/提交
- [x] Worktree 可视化 — 展示/管理 Git worktree（对应 `zero worktrees`）

### 技术要点

- 集成 Monaco Editor
- 实现 diff 算法渲染（对接 Go 的 `diff` 库或使用 Monaco 内置 diff）
- API 端点：文件列表/读取/写入/diff

---

## Phase 3 — 扩展与管理

**目标**：实现 Zero 的配置管理、扩展能力和高级功能。

### 功能

- [x] Provider 配置页 — 列表/添加/编辑/删除 AI provider
- [x] Model 管理 — 模型列表、切换、能力查看
- [x] MCP Server 管理 — 添加/配置/启停 MCP Server（对应 `zero mcp`）
- [x] Skills 管理 — 查看/编辑 Markdown 技能（对应 `zero skills`）
- [x] Spec/Plan 面板 — 起草和审查执行计划（对应 `/spec`、`/plan`）
- [x] Cron 定时任务 — 查看/创建/编辑定时任务（对应 `zero cron`）
- [x] Token 用量仪表盘 — 用量统计和成本估算（对应 `zero usage`）

---

## Phase 4 — 桌面端与多用户

**目标**：包装为原生桌面应用，支持多用户部署。

### 功能

- [x] **Tauri 桌面客户端** — 将 Web UI 包装为 macOS/Windows/Linux 原生应用
- [x] 系统托盘 — 后台运行，快速唤出
- [x] 全局快捷键 — 如 `Cmd+Shift+Z` 唤出搜索框
- [x] Docker Compose 部署 — 一键启动 Zero GUI + Zero（可选多用户场景）
- [x] 多用户认证（可选）— 参考 Open WebUI 的 RBAC
- [ ] i18n 国际化

### 桌面技术选型

| 方案 | 优势 | 劣势 |
|---|---|---|
| **Tauri 2** | 体积小（<10MB），性能好，安全 | Rust 学习成本 |
| **Electron** | 生态成熟，Node 原生支持 | 体积大（~150MB） |

推荐 Tauri 2，Web UI 可直接复用。
