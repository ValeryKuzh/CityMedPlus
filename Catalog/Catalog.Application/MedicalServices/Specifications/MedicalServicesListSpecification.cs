using Catalog.Contracts.MedicalServices.Requests;
using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.MedicalServices.Specifications;

/// <summary>Услуги в порядке прайс-листа: по направлениям, внутри — по порядку.</summary>
internal class MedicalServicesListSpecification : BaseSpecification<DbMedicalService>
{
    public MedicalServicesListSpecification(GetMedicalServicesRequest filter)
    {
        if (!filter.IncludeInactive)
        {
            // На сайте не видно ни скрытых услуг, ни услуг скрытых направлений
            Filter(s => s.IsActive && s.Direction.IsActive);
        }

        if (filter.DirectionId is { } directionId)
        {
            Filter(s => s.DirectionId == directionId);
        }

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            // ToLower + Contains транслируется в SQL: lower(column) LIKE '%term%'
            var term = filter.Search.Trim().ToLower();
            Filter(s =>
                s.Title.ToLower().Contains(term) ||
                s.Direction.Title.ToLower().Contains(term));
        }

        ApplyOrderBy(q => q
            .OrderBy(s => s.Direction.SortOrder)
            .ThenBy(s => s.Direction.Title)
            .ThenBy(s => s.SortOrder)
            .ThenBy(s => s.Title));
    }
}
