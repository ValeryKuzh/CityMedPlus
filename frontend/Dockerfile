# syntax=docker/dockerfile:1

# Образ фронтенда: сайт и админка, собранные Vite, и Caddy, который их раздаёт
# и проксирует /api/* к микросервисам по именам внутри docker-сети. Контекст сборки — ./frontend:
#   docker build -t citymedplus/web frontend
# Обычно это делает docker compose (frontend/docker-compose.yaml).
#
# Адреса API относительные (/api): браузер ходит на тот же адрес, с которого открыт сайт,
# поэтому CORS не нужен, а адреса сервисов знает только Caddy.

ARG NODE_VERSION=22

# ----------------------------------------------------------------------- build
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN --mount=type=cache,id=npm,target=/root/.npm npm ci
COPY . .
# Адрес публичного сайта — для ссылок «Посмотреть на сайте» из админки
ARG SITE_URL=http://localhost:8080
ENV VITE_API_URL=/api \
    VITE_IDENTITY_URL=/api \
    VITE_CATALOG_URL=/api \
    VITE_BOOKING_URL=/api \
    VITE_CONTENT_URL=/api \
    VITE_SITE_URL=${SITE_URL}
RUN npm run build && npm run build:admin \
    && rm -rf dist/mock dist-admin/mock

# ------------------------------------------------------------------------- web
FROM caddy:2-alpine AS web
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /src/dist /srv/site
COPY --from=build /src/dist-admin /srv/admin
# 8080 — сайт, 8081 — админка
EXPOSE 8080 8081
