using Microsoft.EntityFrameworkCore;
using Shared.Persistence.Design;

namespace Doctor.Persistence;

/// <summary>
/// DbContext для инструментов EF Core (<c>dotnet ef migrations ...</c>).
/// </summary>
internal class DoctorDbContextFactory : DesignTimeDbContextFactoryBase<DoctorDbContext>
{
    protected override string ApiProjectFolder => "Doctor.API";

    protected override string ConnectionStringName => DependencyInjection.ConnectionStringName;

    protected override void ConfigureProvider(DbContextOptionsBuilder<DoctorDbContext> options, string connectionString) =>
        options.UseNpgsql(connectionString);

    protected override DoctorDbContext CreateContext(DbContextOptions<DoctorDbContext> options) => new(options);
}
