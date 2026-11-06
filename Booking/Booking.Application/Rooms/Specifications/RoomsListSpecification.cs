using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Rooms.Specifications;

/// <summary>Кабинеты по помещениям и названиям.</summary>
internal class RoomsListSpecification : BaseSpecification<DbRoom>
{
    public RoomsListSpecification(bool includeInactive)
    {
        if (!includeInactive)
        {
            Filter(r => r.IsActive);
        }

        ApplyOrderBy(q => q.OrderBy(r => r.LocationId).ThenBy(r => r.Title));
    }
}
