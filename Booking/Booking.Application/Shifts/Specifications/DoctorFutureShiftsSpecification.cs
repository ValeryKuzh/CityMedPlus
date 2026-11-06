using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Shifts.Specifications;

/// <summary>Ещё не начавшиеся смены специалиста не в указанном кабинете — для переноса, с отслеживанием.</summary>
internal class DoctorFutureShiftsSpecification : BaseSpecification<DbShift>
{
    public DoctorFutureShiftsSpecification(int doctorId, DateTime from, int exceptRoomId)
    {
        Filter(s => s.DoctorId == doctorId && s.StartAt >= from && s.RoomId != exceptRoomId);
        ApplyOrderBy(q => q.OrderBy(s => s.StartAt));
        AsTracking();
    }
}
