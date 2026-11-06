using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Shifts.Specifications;

/// <summary>Другие смены в кабинете, пересекающиеся с интервалом.</summary>
internal class RoomShiftOverlapSpecification : BaseSpecification<DbShift>
{
    public RoomShiftOverlapSpecification(int roomId, DateTime start, DateTime end, int? excludeId = null)
    {
        Filter(s => s.RoomId == roomId && s.StartAt < end && s.EndAt > start && s.Id != excludeId);
    }
}
