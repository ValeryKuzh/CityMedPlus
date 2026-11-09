using Content.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Content.Persistence.Configurations;

internal class DbSiteSettingConfiguration : IEntityTypeConfiguration<DbSiteSetting>
{
    public void Configure(EntityTypeBuilder<DbSiteSetting> builder)
    {
        builder.ToTable("db_site_setting");

        builder.HasKey(s => s.Key);

        builder.Property(s => s.Key)
            .HasMaxLength(100);

        builder.Property(s => s.Json)
            .IsRequired()
            .HasColumnType("jsonb");

        builder.Property(s => s.UpdatedAtUtc)
            .IsRequired();
    }
}
