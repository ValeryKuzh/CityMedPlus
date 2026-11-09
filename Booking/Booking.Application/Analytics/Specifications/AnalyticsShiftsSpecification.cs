using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Analytics.Specifications;

/// <summary>Смены, начавшиеся в периоде.</summary>
internal class AnalyticsShiftsSpecification : BaseSpecification<DbShift>
{
    public AnalyticsShiftsSpecification(DateTime from, DateTime to)
    {
        Filter(s => s.StartAt >= from && s.StartAt < to);
    }
}
