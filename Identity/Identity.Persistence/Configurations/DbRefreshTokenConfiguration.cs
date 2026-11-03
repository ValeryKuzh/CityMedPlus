using Identity.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Identity.Persistence.Configurations;

internal class DbRefreshTokenConfiguration : IEntityTypeConfiguration<DbRefreshToken>
{
    public void Configure(EntityTypeBuilder<DbRefreshToken> builder)
    {
        builder.ToTable("db_refresh_token");

        builder.HasKey(t => t.Id);

        builder.Property(t => t.Id)
            .ValueGeneratedNever();

        // SHA-256 в Base64Url — 43 символа
        builder.Property(t => t.TokenHash)
            .IsRequired()
            .HasMaxLength(64);

        builder.HasIndex(t => t.TokenHash)
            .IsUnique();

        builder.Property(t => t.ReplacedByTokenHash)
            .HasMaxLength(64);

        builder.Property(t => t.CreatedAtUtc)
            .IsRequired();

        builder.Property(t => t.ExpiresAtUtc)
            .IsRequired();

        // Отзыв всех сессий пользователя: поиск его действующих токенов
        builder.HasIndex(t => new { t.UserId, t.RevokedAtUtc });
    }
}
