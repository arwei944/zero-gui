.PHONY: dev-web dev-api build-web build-api build docker-build clean

dev-web:
	cd web && pnpm dev

dev-api:
	cd api && go run ./cmd/server

build-web:
	cd web && pnpm build

build-api:
	cd api && go build -o zero-gui-api ./cmd/server

build: build-web build-api

docker-build:
	docker build -t zero-gui -f docker/Dockerfile .

.PHONY: release dist dist-zip

release: build
	@echo "Release artifacts created in dist/"

dist: build
	mkdir -p dist/zero-gui/api dist/zero-gui/web
	cp api/zero-gui-api* dist/zero-gui/api/
	cp -r web/dist/* dist/zero-gui/web/
	cp .env.example dist/zero-gui/.env
	cp docker-compose.yml dist/zero-gui/
	cp docker/Dockerfile dist/zero-gui/docker/
	@echo "Distribution ready at dist/zero-gui/"

dist-zip: dist
	cd dist && zip -r zero-gui-$(shell go env GOOS)-$(shell go env GOARCH).zip zero-gui/
	@echo "Zipped: dist/zero-gui-*.zip"

clean:
	rm -rf web/dist api/zero-gui-api
