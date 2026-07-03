# 10. 开发环境搭建

## 10.1 前置要求

| 工具 | 版本 | 用途 |
|---|---|---|
| Go | 1.25+ | API Server + Zero 编译 |
| Node.js | 22+ | 前端开发 |
| pnpm | 9+ | 包管理（推荐） |
| Docker | 24+ | 容器化部署 |
| Zero | latest | `npm install -g @gitlawb/zero` |

## 10.2 快速开始

```bash
# 1. 克隆项目
git clone <repo-url> zero-gui
cd zero-gui

# 2. 安装前端依赖
cd web
pnpm install
pnpm run dev
# → http://localhost:5173

# 3. 启动 API Server（新终端）
cd api
go mod tidy
go run ./cmd/server
# → http://localhost:8080

# 4. 安装 Zero（如果未安装）
npm install -g @gitlawb/zero
zero setup
```

## 10.3 环境变量

```bash
# .env 或环境变量

# API Server
API_PORT=8080
ZERO_BIN=zero                    # zero 可执行文件路径
ZERO_DATA_DIR=~/.local/share/zero # Zero 数据目录

# 前端开发
VITE_API_BASE=http://localhost:8080/api
```

## 10.4 常用命令

```bash
# 前端
pnpm dev          # 开发服务器 (HMR)
pnpm build        # 生产构建
pnpm lint         # ESLint
pnpm typecheck    # TypeScript 检查

# API
go run ./cmd/server              # 启动 API
go test ./...                    # 运行测试
go build -o zero-gui-api ./cmd/server  # 构建

# 全部启动 (Dev)
pnpm dev          # 终端 1
go run ./cmd/server  # 终端 2
```

## 10.5 Docker 开发

```bash
# 构建开发镜像
docker compose -f docker-compose.dev.yml up

# 构建生产镜像
docker build -t zero-gui -f docker/Dockerfile .
docker run -p 8080:8080 -v zero-data:/data zero-gui
```

## 10.6 技术债务与注意事项

- **Zero 版本兼容性**：stream-json 协议可能随 Zero 版本变化，需关注 `zero --help` 输出
- **session 文件格式**：需逆向 Zero 本地 session 存储格式，或在 Zero 中增加 JSON API
- **子进程管理**：`zero exec` 子进程需要在 API Server 中妥善管理生命周期（超时、取消、清理）
- **权限交互**：Zero 的 stdin/stdout 权限交互协议可能需要适配
- **文件变更**：`edit_file` tool 返回的内容需可靠解析为 unified diff 格式
