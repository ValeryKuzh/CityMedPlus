using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.Directions.Specifications;

internal class DirectionTitleTakenSpecification : BaseSpecification<DbDirection>
{
    public DirectionTitleTakenSpecification(string title, int? exceptId)
    {
        var normalized = title.Trim().ToLower();
        Filter(d => d.Title.ToLower() == normalized);
        if (exceptId is { } id)
        {
            Filter(d => d.Id != id);
        }
    }
}
