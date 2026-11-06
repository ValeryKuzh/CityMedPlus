using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Rooms.Specifications;

/// <summary>Смены в кабинете.</summary>
internal class RoomHasShiftsSpecification : BaseSpecification<DbShift>
{
    public RoomHasShiftsSpecification(int roomId)
    {
        Filter(s => s.RoomId == roomId);
    }
}
