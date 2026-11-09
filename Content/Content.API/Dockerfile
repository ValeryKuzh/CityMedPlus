# syntax=docker/dockerfile:1

# Образы микросервиса контента сайта (контакты, новости). Контекст сборки — корень репозитория:
#   docker build -f Content/Content.API/Dockerfile -t citymedplus/content-api .                     # API (цель по умолчанию)
#   docker build -f Content/Content.API/Dockerfile --target migrator -t citymedplus/content-migrator .  # миграции БД
# Обычно всё это делает docker compose (см. README.md).

ARG DOTNET_VERSION=9.0

# --------------------------------------------------------------------- runtime
FROM mcr.microsoft.com/dotnet/aspnet:${DOTNET_VERSION} AS runtime
# curl — только для HEALTHCHECK
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
# Непривилегированный пользователь из базового образа
USER $APP_UID
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

# ----------------------------------------------------------------------- build
FROM mcr.microsoft.com/dotnet/sdk:${DOTNET_VERSION} AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
# Общие настройки решения, общие библиотеки и сам сервис — без ручного списка .csproj
COPY global.json Directory.Build.props Directory.Packages.props ./
COPY Shared/ Shared/
COPY Content/ Content/
# Кеш NuGet между сборками (BuildKit): restore не скачивает пакеты заново при правке кода
RUN --mount=type=cache,id=nuget,target=/root/.nuget/packages \
    dotnet restore Content/Content.API/Content.API.csproj
RUN --mount=type=cache,id=nuget,target=/root/.nuget/packages \
    dotnet publish Content/Content.API/Content.API.csproj \
        -c $BUILD_CONFIGURATION --no-restore -o /out/api /p:UseAppHost=false

# ------------------------------------------------------------ migrations build
# EF-бандл: один исполняемый файл, который применяет недостающие миграции и завершается
FROM build AS migrations-build
ARG BUILD_CONFIGURATION=Release
ARG EF_TOOL_VERSION=9.0.3
RUN dotnet tool install dotnet-ef --version $EF_TOOL_VERSION --tool-path /tools
# Фабрике DbContext при сборке бандла нужна строка подключения; к БД при этом не подключаемся
ENV ConnectionStrings__ContentDb="Host=build-placeholder"
RUN --mount=type=cache,id=nuget,target=/root/.nuget/packages \
    /tools/dotnet-ef migrations bundle \
        --project Content/Content.Persistence \
        --startup-project Content/Content.Persistence \
        --configuration $BUILD_CONFIGURATION \
        --output /out/efbundle --force

# -------------------------------------------------------------------- migrator
# Запуск: строка подключения в ConnectionStrings__ContentDb; код выхода 0 — миграции применены
FROM runtime AS migrator
COPY --from=migrations-build /out/efbundle ./efbundle
ENTRYPOINT ["./efbundle"]

# ------------------------------------------------------------------------- api
FROM runtime AS api
COPY --from=build /out/api .
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=5 \
    CMD curl -fsS http://localhost:8080/health || exit 1
ENTRYPOINT ["dotnet", "Content.API.dll"]
