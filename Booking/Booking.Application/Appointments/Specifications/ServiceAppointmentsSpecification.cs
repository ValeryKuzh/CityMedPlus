using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Все записи на услугу.</summary>
internal class ServiceAppointmentsSpecification : BaseSpecification<DbAppointment>
{
    public ServiceAppointmentsSpecification(int serviceId)
    {
        Filter(a => a.ServiceId == serviceId);
    }
}
