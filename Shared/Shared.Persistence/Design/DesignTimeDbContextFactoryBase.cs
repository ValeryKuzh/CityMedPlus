using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using Shared.Persistence.Configuration;

namespace Shared.Persistence.Design;

/// <summary>
/// Основа фабрики DbContext для инструментов EF Core (<c>dotnet ef migrations ...</c>,
/// запуск из папки проекта Persistence). Строку подключения берёт из настроек соседнего
/// проекта API (appsettings.json, appsettings.Development.json) или из переменных окружения.
/// </summary>
/// <typeparam name="TContext">DbContext микросервиса.</typeparam>
public abstract class DesignTimeDbContextFactoryBase<TContext> : IDesignTimeDbContextFactory<TContext>
    where TContext : DbContext
{
    /// <summary>Папка проекта API рядом с Persistence, например "Doctor.API".</summary>
    protected abstract string ApiProjectFolder { get; }

    /// <summary>Имя строки подключения в ConnectionStrings, например "DoctorDb".</summary>
    protected abstract string ConnectionStringName { get; }

    /// <summary>Подключает провайдер БД (например, <c>options.UseNpgsql(connectionString)</c>).</summary>
    protected abstract void ConfigureProvider(DbContextOptionsBuilder<TContext> options, string connectionString);

    /// <summary>Создаёт контекст с готовыми настройками (обычно <c>new TContext(options)</c>).</summary>
    protected abstract TContext CreateContext(DbContextOptions<TContext> options);

    public TContext CreateDbContext(string[] args)
    {
        var builder = new ConfigurationBuilder();

        // При запуске из исходников (dotnet ef ...) рядом лежит проект API с appsettings.
        // В контейнере миграций (EF-бандл) этой папки нет — там строка подключения приходит из окружения.
        var apiProjectPath = Path.Combine(Directory.GetCurrentDirectory(), "..", ApiProjectFolder);
        if (Directory.Exists(apiProjectPath))
        {
            builder.SetBasePath(apiProjectPath)
                .AddJsonFile("appsettings.json", optional: true)
                .AddJsonFile("appsettings.Development.json", optional: true);
        }

        var configuration = builder.AddEnvironmentVariables().Build();

        var options = new DbContextOptionsBuilder<TContext>();
        ConfigureProvider(options, configuration.GetRequiredConnectionString(ConnectionStringName));

        return CreateContext(options.Options);
    }
}
