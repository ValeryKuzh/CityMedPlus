using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Rooms.Specifications;

/// <summary>Кабинет с таким названием в том же помещении (кроме excludeId).</summary>
internal class RoomTitleTakenSpecification : BaseSpecification<DbRoom>
{
    public RoomTitleTakenSpecification(string locationId, string title, int? excludeId = null)
    {
        var normalized = title.ToLower();
        Filter(r => r.LocationId == locationId && r.Title.ToLower() == normalized && r.Id != excludeId);
    }
}
