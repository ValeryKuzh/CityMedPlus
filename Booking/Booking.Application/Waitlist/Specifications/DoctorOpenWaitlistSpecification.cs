using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Открытые заявки (новые и в брони), выбравшие специалиста.</summary>
internal class DoctorOpenWaitlistSpecification : BaseSpecification<DbWaitlistEntry>
{
    public DoctorOpenWaitlistSpecification(int doctorId, bool forUpdate = false)
    {
        Filter(e => e.DoctorId == doctorId && (e.Status == DbWaitlistStatus.New || e.Status == DbWaitlistStatus.Reserve));
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
