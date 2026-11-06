using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.Directions.Specifications;

/// <summary>Видимые направления, в которых есть хотя бы одна видимая услуга, — разделы прайс-листа.</summary>
internal class PriceListSpecification : BaseSpecification<DbDirection>
{
    public PriceListSpecification()
    {
        Filter(d => d.IsActive && d.Services.Any(s => s.IsActive));
        ApplyOrderBy(q => q.OrderBy(d => d.SortOrder).ThenBy(d => d.Title));
    }
}
