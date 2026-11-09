using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Waitlist.Specifications;

/// <summary>Заявки, оформленные записью с этим номером, — с отслеживанием, чтобы сбросить ссылку.</summary>
internal class AppointmentWaitlistSpecification : BaseSpecification<DbWaitlistEntry>
{
    public AppointmentWaitlistSpecification(int appointmentId)
    {
        Filter(e => e.AppointmentId == appointmentId);
        AsTracking();
    }
}
