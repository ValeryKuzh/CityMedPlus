using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.Directions.Specifications;

internal class DirectionSlugTakenSpecification : BaseSpecification<DbDirection>
{
    public DirectionSlugTakenSpecification(string slug, int? exceptId)
    {
        Filter(d => d.Slug == slug);
        if (exceptId is { } id)
        {
            Filter(d => d.Id != id);
        }
    }
}
