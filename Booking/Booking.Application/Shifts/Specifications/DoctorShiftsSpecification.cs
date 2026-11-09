using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Shifts.Specifications;

/// <summary>Все смены специалиста.</summary>
internal class DoctorShiftsSpecification : BaseSpecification<DbShift>
{
    public DoctorShiftsSpecification(int doctorId, bool forUpdate = false)
    {
        Filter(s => s.DoctorId == doctorId);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
