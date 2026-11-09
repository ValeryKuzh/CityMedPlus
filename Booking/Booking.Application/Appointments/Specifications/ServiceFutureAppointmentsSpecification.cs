using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Не отменённые записи на услугу на время позже указанного момента.</summary>
internal class ServiceFutureAppointmentsSpecification : BaseSpecification<DbAppointment>
{
    public ServiceFutureAppointmentsSpecification(int serviceId, DateTime after)
    {
        Filter(a => a.ServiceId == serviceId && a.Status != DbAppointmentStatus.Cancelled && a.StartAt > after);
    }
}
