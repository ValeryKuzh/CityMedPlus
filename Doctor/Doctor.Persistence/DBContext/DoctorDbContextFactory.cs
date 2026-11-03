using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace Doctor.Persistence.DBContext;

public class DoctorDbContextFactory : IDesignTimeDbContextFactory<DoctorDbContext>
{
    public DoctorDbContext CreateDbContext(string[] args)
    {
        var configuration = new ConfigurationBuilder()
            .SetBasePath(Path.Combine(Directory.GetCurrentDirectory(), "../Doctor.API"))
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile("appsettings.Development.json", optional: true)
            .AddEnvironmentVariables()
            .Build();

        var optionsBuilder = new DbContextOptionsBuilder<DoctorDbContext>();
        
        var connectionString = configuration.GetConnectionString("DoctorDb") 
                               ?? "Host=localhost;Port=54320;Database=DoctorDb;Username=postgres;Password=postgrespassword";

        optionsBuilder.UseNpgsql(
            connectionString,
            npgsqlOptions => npgsqlOptions.MigrationsAssembly(typeof(DoctorDbContext).Assembly.FullName));

        return new DoctorDbContext(optionsBuilder.Options);
    }
}