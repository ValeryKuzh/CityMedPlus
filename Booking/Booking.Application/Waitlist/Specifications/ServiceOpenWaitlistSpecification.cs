using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Открытые заявки (новые и в брони) на услугу.</summary>
internal class ServiceOpenWaitlistSpecification : BaseSpecification<DbWaitlistEntry>
{
    public ServiceOpenWaitlistSpecification(int serviceId, bool forUpdate = false)
    {
        Filter(e => e.ServiceId == serviceId && (e.Status == DbWaitlistStatus.New || e.Status == DbWaitlistStatus.Reserve));
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
