using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace Shared.Web.Hosting;

/// <summary>
/// Флаги подготовки БД при старте (секция "Database").
/// По умолчанию включены только в Development; в остальных окружениях миграции —
/// отдельный шаг развёртывания, а демо-данные не нужны.
/// </summary>
public static class DatabaseStartupExtensions
{
    /// <summary>Database:ApplyMigrationsOnStartup — применять миграции при старте.</summary>
    public static bool ShouldApplyMigrationsOnStartup(this WebApplication app) =>
        app.Configuration.GetValue("Database:ApplyMigrationsOnStartup", app.Environment.IsDevelopment());

    /// <summary>Database:SeedDemoData — заполнять пустую БД демо-данными.</summary>
    public static bool ShouldSeedDemoData(this WebApplication app) =>
        app.Configuration.GetValue("Database:SeedDemoData", app.Environment.IsDevelopment());
}
