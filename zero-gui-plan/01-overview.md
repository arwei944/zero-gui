# 1. 项目概述

## 1.1 背景

[Gitlawb/zero](https://github.com/Gitlawb/zero) 是一个用 Go 编写的终端 AI 编码智能体（TUI）。
它提供强大的代码仓库理解、文件编辑、命令执行、Web 搜索等功能，并内置沙箱权限模型和 MCP 扩展能力。

当前 Zero 仅提供终端界面（TUI）和 CLI 模式（`zero exec`），缺乏图形化操作界面。

## 1.2 目标

构建 Zero 的图形用户界面（GUI），实现：

- **Web UI**：浏览器访问的图形界面，覆盖 Zero 全部功能
- **桌面客户端**（后续）：通过 Tauri 将 Web UI 包装为原生桌面应用
- **保持 Zero 的核心设计理念**：本地优先、隐私保护、权限可控

## 1.3 设计原则

| 原则 | 说明 |
|------|------|
| **本地优先** | 所有数据存储在本地，不上传遥测数据 |
| **权限可见** | Zero 的沙箱策略在 GUI 中清晰展示，用户授权操作直观 |
| **渐进增强** | 先实现核心聊天和工作流，再逐步增加高级功能 |
| **CLI 兼容** | GUI 底层调用 `zero exec` 或 MCP 协议，CLI 功能不受影响 |
| **模块化** | 前端、API、Zero 内核解耦，可独立迭代 |

## 1.4 核心功能映射

| Zero CLI/TUI 功能 | GUI 对应 |
|---|---|
| `zero` (TUI 聊天) | Chat 面板，流式渲染 tool calls |
| `zero exec` | 消息输入框 + 流式输出 |
| `/model`, `/provider` | 下拉选择器 |
| `/spec`, `/plan` | Plan 可视化面板 |
| `zero sessions` | 会话列表 |
| `zero providers` | Provider 配置页 |
| `/permissions` | 权限授权弹窗 |
| `zero mcp` | MCP Server 管理面板 |
| `zero skills` | Skills 管理页 |
| `zero worktrees` | Worktree 可视化 |
| `zero changes` | Git 变更展示 + diff |
| `zero cron` | 定时任务面板 |
| `zero context` | Token 用量仪表盘 |
