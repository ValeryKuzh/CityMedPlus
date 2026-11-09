using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.Directions.Specifications;

/// <summary>Направления (включая скрытые), привязанные к специальности врачебного сервиса.</summary>
internal class DirectionsBySpecialtySpecification : BaseSpecification<DbDirection>
{
    public DirectionsBySpecialtySpecification(int specialtyId)
    {
        Filter(d => d.SpecialtyId == specialtyId);
        ApplyOrderBy(q => q.OrderBy(d => d.SortOrder).ThenBy(d => d.Title));
    }
}
