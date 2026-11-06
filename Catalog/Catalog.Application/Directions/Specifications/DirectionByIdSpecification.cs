using Catalog.Domain.Entities;
using Shared.Persistence;

namespace Catalog.Application.Directions.Specifications;

internal class DirectionByIdSpecification : BaseSpecification<DbDirection>
{
    public DirectionByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(d => d.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
