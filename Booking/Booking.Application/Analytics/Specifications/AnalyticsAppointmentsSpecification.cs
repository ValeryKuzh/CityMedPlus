using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Analytics.Specifications;

/// <summary>Записи, начавшиеся в периоде, и все действующие записи, которые ещё не начались.</summary>
internal class AnalyticsAppointmentsSpecification : BaseSpecification<DbAppointment>
{
    public AnalyticsAppointmentsSpecification(DateTime from, DateTime to, DateTime now)
    {
        Filter(a => (a.StartAt >= from && a.StartAt < to)
                    || (a.Status != DbAppointmentStatus.Cancelled && a.StartAt >= now));
    }
}
