using Content.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Content.Persistence.Configurations;

internal class DbNewsArticleConfiguration : IEntityTypeConfiguration<DbNewsArticle>
{
    public void Configure(EntityTypeBuilder<DbNewsArticle> builder)
    {
        builder.ToTable("db_news_article");

        builder.HasKey(a => a.Id);

        builder.Property(a => a.Id)
            .ValueGeneratedOnAdd();

        builder.Property(a => a.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(a => a.Summary)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(a => a.Body)
            .IsRequired()
            .HasMaxLength(20000);

        builder.Property(a => a.CoverKey)
            .HasMaxLength(300);

        builder.Property(a => a.CoverUrl)
            .HasMaxLength(1000);

        builder.Property(a => a.IsPublished)
            .IsRequired();

        builder.Property(a => a.PublishedAtUtc);

        builder.Property(a => a.CreatedAtUtc)
            .IsRequired();

        builder.Property(a => a.UpdatedAtUtc)
            .IsRequired();

        // Публичный список: опубликованные, новые сверху
        builder.HasIndex(a => new { a.IsPublished, a.PublishedAtUtc });
    }
}
