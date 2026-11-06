using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Rooms.Specifications;

/// <summary>Кабинет по идентификатору.</summary>
internal class RoomByIdSpecification : BaseSpecification<DbRoom>
{
    public RoomByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(r => r.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
