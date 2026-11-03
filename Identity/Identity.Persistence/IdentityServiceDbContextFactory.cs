using Microsoft.EntityFrameworkCore;
using Shared.Persistence.Design;

namespace Identity.Persistence;

/// <summary>
/// DbContext для инструментов EF Core (<c>dotnet ef migrations ...</c>).
/// </summary>
internal class IdentityServiceDbContextFactory : DesignTimeDbContextFactoryBase<IdentityServiceDbContext>
{
    protected override string ApiProjectFolder => "Identity.API";

    protected override string ConnectionStringName => DependencyInjection.ConnectionStringName;

    protected override void ConfigureProvider(DbContextOptionsBuilder<IdentityServiceDbContext> options, string connectionString) =>
        options.UseNpgsql(connectionString);

    protected override IdentityServiceDbContext CreateContext(DbContextOptions<IdentityServiceDbContext> options) => new(options);
}
