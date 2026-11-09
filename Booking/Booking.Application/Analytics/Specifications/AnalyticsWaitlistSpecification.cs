using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Analytics.Specifications;

/// <summary>Заявки, созданные в периоде (UTC), и все открытые заявки (новые и в брони).</summary>
internal class AnalyticsWaitlistSpecification : BaseSpecification<DbWaitlistEntry>
{
    public AnalyticsWaitlistSpecification(DateTime fromUtc, DateTime toUtc)
    {
        Filter(e => (e.CreatedAt >= fromUtc && e.CreatedAt < toUtc)
                    || e.Status == DbWaitlistStatus.New
                    || e.Status == DbWaitlistStatus.Reserve);
    }
}
