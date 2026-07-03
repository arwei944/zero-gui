# 11. 部署方案

## 11.1 Docker 单容器部署（推荐）

```dockerfile
# docker/Dockerfile (多阶段构建)

# Stage 1: 前端构建
FROM node:22-alpine AS frontend
WORKDIR /app
COPY web/package.json web/pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install
COPY web/ .
RUN pnpm build

# Stage 2: API 构建
FROM golang:1.25-alpine AS api
WORKDIR /app
COPY api/ .
RUN go build -o zero-gui-api ./cmd/server

# Stage 3: 运行
FROM alpine:3.20
RUN apk add --no-cache ca-certificates
COPY --from=frontend /app/dist /www
COPY --from=api /app/zero-gui-api /usr/local/bin/
EXPOSE 8080
CMD ["zero-gui-api"]
```

```yaml
# docker-compose.yml
version: "3.8"
services:
  zero-gui:
    build:
      context: .
      dockerfile: docker/Dockerfile
    ports:
      - "8080:8080"
    volumes:
      - zero-data:/data/zero
    environment:
      - ZERO_DATA_DIR=/data/zero
      - ZERO_BIN=zero
    restart: unless-stopped

volumes:
  zero-data:
```

## 11.2 裸机部署

```bash
# 构建
cd web && pnpm build
cd ../api && go build -o zero-gui-api ./cmd/server

# 部署
cp -r web/dist /opt/zero-gui/www
cp api/zero-gui-api /opt/zero-gui/

# 启动
cd /opt/zero-gui
./zero-gui-api &
```

## 11.3 桌面客户端（Phase 4，Tauri）

```toml
# desktop/src-tauri/tauri.conf.json (核心配置)
{
  "productName": "Zero GUI",
  "identifier": "com.gitlawb.zero-gui",
  "build": {
    "frontendDist": "../web/dist"
  },
  "app": {
    "windows": [
      {
        "title": "Zero GUI",
        "width": 1200,
        "height": 800,
        "minWidth": 800,
        "minHeight": 600
      }
    ],
    "systemTray": {
      "iconPath": "icons/tray-icon.png"
    }
  }
}
```

## 11.4 发布流程

```
1. 前端构建：pnpm build
2. API 构建：go build
3. Docker 镜像构建：docker build
4. 集成测试：docker compose up
5. 发布 GitHub Release
   ├── zero-gui-linux-amd64.tar.gz
   ├── zero-gui-darwin-arm64.tar.gz
   ├── zero-gui-windows-amd64.zip
   └── Docker 镜像推送至 ghcr.io
```
