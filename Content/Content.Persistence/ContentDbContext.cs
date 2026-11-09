using Content.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Content.Persistence;

internal class ContentDbContext : DbContext
{
    public ContentDbContext(DbContextOptions<ContentDbContext> options) : base(options) { }

    public DbSet<DbSiteSetting> SiteSettings => Set<DbSiteSetting>();
    public DbSet<DbNewsArticle> NewsArticles => Set<DbNewsArticle>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ContentDbContext).Assembly);
    }
}
