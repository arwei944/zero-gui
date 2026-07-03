# 3. 技术选型

## 3.1 前端

| 技术 | 选择 | 理由 |
|---|---|---|
| **框架** | React 19 + Vite | 生态最大，shadcn/ui 组件库成熟，SSE 支持好 |
| **替代方案** | Svelte 5 (SvelteKit) | 更轻量，编译后体积小，Open WebUI 就是 Svelte |
| **UI 组件** | shadcn/ui (Radix + Tailwind) | 高质量、可定制、无障碍友好 |
| **样式** | Tailwind CSS 4 | 与 Open WebUI 一致，快速开发 |
| **状态管理** | Zustand | 轻量、TypeScript 友好 |
| **SSE 客户端** | EventSource + 自定义封装 | 匹配 Zero 的 stream-json 协议 |
| **代码编辑器** | Monaco Editor | VS Code 内核，文件编辑/diff 展示 |
| **路由** | React Router v7 | SPA 路由 |

## 3.2 后端 API 层

| 技术 | 选择 | 理由 |
|---|---|---|
| **语言** | Go 1.25+ | 与 Zero 同一语言，可直接复用核心类型 |
| **HTTP 框架** | 标准库 `net/http` 或 Chi | 轻量，无需重型框架 |
| **SSE** | 自实现（标准库） | Zero 的 stream-json 是自定义协议 |
| **数据库** | SQLite (通过 Zero 直接读取) | 无需额外数据库，Zero 已存储 session |
| **配置** | 环境变量 + 配置文件 | 与 Zero 一致 |

## 3.3 桌面端（Phase 4）

| 技术 | 选择 | 理由 |
|---|---|---|
| **框架** | Tauri 2 | 体积小（<10MB），Rust 内核，Web 前端 |
| **替代方案** | Electron | 更大但更成熟（OpenClaude 选了 Electron） |
| **系统托盘** | Tauri SystemTray | 后台运行 |

## 3.4 部署

| 方式 | 说明 |
|---|---|
| **Docker** | 单容器（API + 前端静态文件），参考 Open WebUI |
| **Docker Compose** | 可选：Zero + API + Nginx |
| **裸机部署** | API 二进制 + 前端 build 产物 |
