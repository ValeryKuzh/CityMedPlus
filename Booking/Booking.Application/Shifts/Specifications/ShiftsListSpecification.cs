using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Shifts.Specifications;

/// <summary>Смены за период с фильтром по специалисту и кабинету.</summary>
internal class ShiftsListSpecification : BaseSpecification<DbShift>
{
    public ShiftsListSpecification(DateTime from, DateTime to, int? doctorId, int? roomId)
    {
        Filter(s => s.StartAt < to && s.EndAt > from);
        if (doctorId is not null)
        {
            Filter(s => s.DoctorId == doctorId);
        }

        if (roomId is not null)
        {
            Filter(s => s.RoomId == roomId);
        }

        ApplyOrderBy(q => q.OrderBy(s => s.StartAt).ThenBy(s => s.DoctorId));
    }
}
