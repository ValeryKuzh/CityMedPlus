using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.Directions.Specifications;

/// <summary>Страница направления на сайте; скрытые направления — только для администрирования.</summary>
internal class DirectionBySlugSpecification : BaseSpecification<DbDirection>
{
    public DirectionBySlugSpecification(string slug, bool includeInactive)
    {
        var normalized = slug.Trim().ToLowerInvariant();
        Filter(d => d.Slug == normalized);
        if (!includeInactive)
        {
            Filter(d => d.IsActive);
        }
    }
}
