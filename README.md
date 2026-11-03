# CityMedPlus

Сайт клиники: микросервисы на .NET 9 + PostgreSQL и фронтенд на React (Vite).

| Сервис | Назначение | Порт (разработка) |
|---|---|---|
| Doctor API | врачи и специальности | `5000` (Swagger на `/`) |
| Identity API | вход сотрудников, роли Administrator / Manager | `5001` (Swagger на `/`) |
| Doctor DB / Identity DB | PostgreSQL 15 | `54320` / `54321` |
| frontend | сайт | `3000` (`npm run dev`) |

## Первый запуск

```bash
cp .env.example .env     # задать пароли БД, JWT_SIGNING_KEY (openssl rand -base64 48), пароль администратора
docker compose up -d --build
```

Первый администратор (`IDENTITY_ADMIN_EMAIL` / `IDENTITY_ADMIN_PASSWORD` из `.env`) создаётся автоматически,
если в Identity ещё нет пользователей. После входа смените пароль: `POST /api/auth/change-password`.

## Docker: как устроено

```
docker-compose.yaml           общее описание сервисов (и для разработки, и для продакшена)
docker-compose.override.yaml  разработка — подключается автоматически: порты, Development, демо-данные, CORS localhost
docker-compose.prod.yaml      продакшен — подключается явно: только 127.0.0.1, JSON-логи, работа за обратным прокси
<Сервис>/<Сервис>.API/Dockerfile   образы сервиса: цель api (по умолчанию) и migrator
```

Каждый сервис стартует так: **БД (healthy) → migrator → API**. Migrator — EF Core bundle: применяет
недостающие миграции и завершается с кодом 0; при ошибке миграции API не запускается.
Образы API содержат `HEALTHCHECK` (`/health`), статус виден в `docker compose ps`.

## Разработка

```bash
# Вариант 1 — только базы в Docker, сервисы из IDE (отладчик, быстрый перезапуск)
docker compose up -d doctor-db identity-db
#   затем запустить Doctor.API / Identity.API из Rider (профиль http-dev) или `dotnet run`;
#   в Development сервис сам применяет миграции, Doctor заполняет пустую БД демо-данными.
#   Нужны appsettings.Development.json — скопируйте из appsettings.Development.example.json.

# Вариант 2 — всё в контейнерах
docker compose up -d --build

# Пересобрать и перезапустить один сервис после правок
docker compose up -d --build doctor-api

# Логи, статус, остановка
docker compose logs -f doctor-api
docker compose ps
docker compose down          # данные БД сохраняются в томах
docker compose down -v       # удалить и данные БД
```

Порт занят другим приложением — переопределите его в `.env` (`DOCTOR_API_PORT=5010`)
и укажите фронтенду `VITE_API_URL=http://localhost:5010/api`.

### Новая миграция

```bash
cd Doctor/Doctor.Persistence          # или Identity/Identity.Persistence
dotnet ef migrations add <Название>
```

## Продакшен

Образы собираются один раз (локально или в CI) и публикуются в registry; на сервере — только `pull` и `up`.

```bash
# 1. Сборка и публикация (REGISTRY и IMAGE_TAG — в .env или переменных окружения)
REGISTRY=registry.example.com/citymedplus IMAGE_TAG=1.0.0 docker compose -f docker-compose.yaml -f docker-compose.prod.yaml build
REGISTRY=registry.example.com/citymedplus IMAGE_TAG=1.0.0 docker compose -f docker-compose.yaml -f docker-compose.prod.yaml push

# 2. На сервере: .env с боевыми секретами (те же REGISTRY и IMAGE_TAG), затем
docker compose -f docker-compose.yaml -f docker-compose.prod.yaml pull
docker compose -f docker-compose.yaml -f docker-compose.prod.yaml up -d
```

В продакшене:

- `ASPNETCORE_ENVIRONMENT=Production`: Swagger выключен, демо-данных нет.
- API слушают только `127.0.0.1:<порт>`; базы данных наружу не публикуются вообще.
- Снаружи сервисы доступны через обратный прокси на том же сервере, который завершает HTTPS.
  Сервисы доверяют его заголовкам `X-Forwarded-For` / `X-Forwarded-Proto` (`ForwardedHeaders__Enabled=true`).
- Логи — JSON в stdout, с ротацией (`max-size` 20 МБ × 5 файлов).

Пример для nginx:

```nginx
server {
    listen 443 ssl;
    server_name api.citymedplus.by;
    # ssl_certificate ...; ssl_certificate_key ...;

    location /api/auth/      { proxy_pass http://127.0.0.1:5001; include proxy_params; }
    location /api/users/     { proxy_pass http://127.0.0.1:5001; include proxy_params; }
    location /api/           { proxy_pass http://127.0.0.1:5000; include proxy_params; }
}
# proxy_params: proxy_set_header Host $host; X-Forwarded-For $proxy_add_x_forwarded_for; X-Forwarded-Proto $scheme;
```

Резервная копия БД:

```bash
docker compose exec doctor-db pg_dump -U postgres DoctorDb > doctor-$(date +%F).sql
```
