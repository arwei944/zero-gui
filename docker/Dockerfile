FROM node:22-alpine AS frontend
WORKDIR /app
COPY web/package.json web/pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install
COPY web/ .
RUN pnpm build

FROM golang:1.25-alpine AS api
WORKDIR /app
COPY api/ .
RUN go build -o zero-gui-api ./cmd/server

FROM alpine:3.20
RUN apk add --no-cache ca-certificates
COPY --from=frontend /app/dist /www
COPY --from=api /app/zero-gui-api /usr/local/bin/
EXPOSE 8080
ENV API_PORT=8080
CMD ["zero-gui-api"]
