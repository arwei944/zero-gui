# 8. 数据流与通信

## 8.1 核心消息流

```
用户发送消息
    │
    ▼
POST /api/chat  { messages: [...] }
    │
    ▼
API Server 创建/恢复 Zero 子进程:
    zero exec --output-format stream-json
    │
    ▼
Zero 开始处理，输出 stream-json 事件
    │
    ▼
API Server 解析 stream-json，转换为 SSE 事件
    │
    ▼
SSE 流推送至前端
    │
    ▼
前端按事件类型渲染 UI
```

## 8.2 权限交互流

```
Zero 需要执行需要授权的操作
    │
    ▼
Zero 在 stream-json 中输出 permission_request 事件
    │
    ▼
API Server 截获，不继续推流，发出 SSE permission 事件
    │
    ▼
前端弹出 PermissionDialog
    │
    ▼
用户点击"授权"或"拒绝"
    │
    ▼
POST /api/permissions/respond { permission_id, approved: true/false }
    │
    ▼
API Server 向 Zero stdin 写入回复
    │
    ▼
Zero 继续执行，恢复 stream-json 输出
    │
    ▼
SSE 恢复推流
```

## 8.3 Session 生命周期

```
创建 Session
    │
    ▼
前端调用 POST /api/chat (无 session_id)
    │
    ▼
API Server:
  1. 创建新的 session 元数据
  2. 启动 zero exec，指定 session 存储路径
  3. 返回 session_id + stream URL
    │
    ▼
用户继续在当前 session 对话
    │
    ▼
前端调用 POST /api/chat (带 session_id)
    │
    ▼
API Server:
  1. 恢复已有 session
  2. 继续推流
    │
    ▼
用户删除 session
    │
    ▼
DELETE /api/sessions/:id
    │
    ▼
API Server 删除本地 session 文件
```

## 8.4 模型切换流

```
用户切换 Model/Provider
    │
    ▼
前端发起 GET /api/models 获取可用列表
    │
    ▼
用户选择新的 model
    │
    ▼
PUT /api/config { active_model: "..." }
    │
    ▼
后续 POST /api/chat 使用新 model
```

## 8.5 文件操作流

```
Zero 执行 read_file
    │
    ▼
stream-json: { tool: "read_file", args: { path }, result: "..." }
    │
    ▼
前端渲染 ReadFileCard
    ├── 显示文件路径
    └── 可折叠内容预览

Zero 执行 edit_file
    │
    ▼
stream-json: { tool: "edit_file", args: { path, old, new } }
    │
    ▼
前端渲染 EditFileCard
    ├── 显示文件路径
    └── 内联 DiffView (side-by-side)
```

## 8.6 错误处理

```
Zero 进程异常退出
    │
    ▼
API Server:
  1. 捕获子进程退出码
  2. 发送 SSE error 事件
  3. 清理子进程资源
    │
    ▼
前端:
  1. 显示错误提示
  2. 提供"重试"按钮
  3. 保持 session 可恢复

超时处理
    │
    ▼
API Server 设置超时（默认 5 分钟）
  1. 超时后 kill 子进程
  2. 发送 timeout error 事件
```
