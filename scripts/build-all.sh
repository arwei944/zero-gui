#!/bin/bash
set -e

echo "=== Building Zero GUI ==="

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$SCRIPT_DIR/.."

# 1. Build frontend
echo -e "\n[1/3] Building frontend..."
cd "$ROOT_DIR/web"
pnpm install
pnpm run build
echo "Frontend build OK"

# 2. Build API
echo -e "\n[2/3] Building API server..."
cd "$ROOT_DIR/api"
go build -o zero-gui-api ./cmd/server
echo "API build OK"

# 3. Create dist package
echo -e "\n[3/3] Creating distribution package..."
cd "$ROOT_DIR"
DIST_DIR="dist/zero-gui"
rm -rf "$DIST_DIR"
mkdir -p "$DIST_DIR/api" "$DIST_DIR/web"

cp api/zero-gui-api "$DIST_DIR/api/"
cp -r web/dist/* "$DIST_DIR/web/"
cp .env.example "$DIST_DIR/.env"
cp docker-compose.yml "$DIST_DIR/"
cp docker-compose.prod.yml "$DIST_DIR/"
cp -r docker "$DIST_DIR/docker"

echo -e "\n=== Build Complete ==="
echo "Distribution package at: $DIST_DIR"
echo ""
echo "To run: cd $DIST_DIR && ./api/zero-gui-api"
