using Identity.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Identity.Persistence;

/// <summary>
/// Контекст БД Identity-сервиса. Имя с суффиксом Service — чтобы не путать с IdentityDbContext из ASP.NET Core Identity.
/// </summary>
internal class IdentityServiceDbContext : DbContext
{
    public IdentityServiceDbContext(DbContextOptions<IdentityServiceDbContext> options) : base(options) { }

    public DbSet<DbUser> Users => Set<DbUser>();
    public DbSet<DbRefreshToken> RefreshTokens => Set<DbRefreshToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(IdentityServiceDbContext).Assembly);
    }
}
