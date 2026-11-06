using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Shifts.Specifications;

/// <summary>Смены специалистов, пересекающие период, — с кабинетом.</summary>
internal class ShiftsForPlanningSpecification : BaseSpecification<DbShift>
{
    public ShiftsForPlanningSpecification(IReadOnlyCollection<int> doctorIds, DateTime from, DateTime to)
    {
        Filter(s => doctorIds.Contains(s.DoctorId) && s.StartAt < to && s.EndAt > from);
        Include(s => s.Room);
        ApplyOrderBy(q => q.OrderBy(s => s.StartAt));
    }
}
