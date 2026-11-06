using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Онлайн-записи с IP-адреса начиная с момента (UTC), в том числе отменённые.</summary>
internal class RecentIpBookingsSpecification : BaseSpecification<DbAppointment>
{
    public RecentIpBookingsSpecification(string clientIp, DateTime sinceUtc)
    {
        Filter(a => a.ClientIp == clientIp && a.Source == DbAppointmentSource.Online && a.CreatedAt >= sinceUtc);
    }
}
