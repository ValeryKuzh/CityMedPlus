using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Shifts.Specifications;

/// <summary>Другие смены специалиста, пересекающиеся с интервалом.</summary>
internal class DoctorShiftOverlapSpecification : BaseSpecification<DbShift>
{
    public DoctorShiftOverlapSpecification(int doctorId, DateTime start, DateTime end, int? excludeId = null)
    {
        Filter(s => s.DoctorId == doctorId && s.StartAt < end && s.EndAt > start && s.Id != excludeId);
    }
}
