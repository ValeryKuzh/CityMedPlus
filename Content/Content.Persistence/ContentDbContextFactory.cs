using Microsoft.EntityFrameworkCore;
using Shared.Persistence.Design;

namespace Content.Persistence;

/// <summary>
/// Фабрика для dotnet ef (миграции): строка подключения — из appsettings Content.API или переменной окружения.
/// </summary>
internal class ContentDbContextFactory : DesignTimeDbContextFactoryBase<ContentDbContext>
{
    protected override string ApiProjectFolder => "Content.API";

    protected override string ConnectionStringName => DependencyInjection.ConnectionStringName;

    protected override void ConfigureProvider(DbContextOptionsBuilder<ContentDbContext> options, string connectionString) =>
        options.UseNpgsql(connectionString);

    protected override ContentDbContext CreateContext(DbContextOptions<ContentDbContext> options) => new(options);
}
