using Microsoft.EntityFrameworkCore;
using Shared.Persistence.Design;

namespace Catalog.Persistence;

/// <summary>
/// Фабрика для dotnet ef (миграции): строка подключения — из appsettings Catalog.API или переменной окружения.
/// </summary>
internal class CatalogDbContextFactory : DesignTimeDbContextFactoryBase<CatalogDbContext>
{
    protected override string ApiProjectFolder => "Catalog.API";

    protected override string ConnectionStringName => DependencyInjection.ConnectionStringName;

    protected override void ConfigureProvider(DbContextOptionsBuilder<CatalogDbContext> options, string connectionString) =>
        options.UseNpgsql(connectionString);

    protected override CatalogDbContext CreateContext(DbContextOptions<CatalogDbContext> options) => new(options);
}
