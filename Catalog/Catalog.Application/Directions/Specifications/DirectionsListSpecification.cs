using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.Directions.Specifications;

/// <summary>Направления в порядке показа на сайте.</summary>
internal class DirectionsListSpecification : BaseSpecification<DbDirection>
{
    public DirectionsListSpecification(bool includeInactive)
    {
        if (!includeInactive)
        {
            Filter(d => d.IsActive);
        }

        ApplyOrderBy(q => q.OrderBy(d => d.SortOrder).ThenBy(d => d.Title));
    }
}
