using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Не отменённые записи к специалисту на время позже указанного момента.</summary>
internal class DoctorFutureAppointmentsSpecification : BaseSpecification<DbAppointment>
{
    public DoctorFutureAppointmentsSpecification(int doctorId, DateTime after)
    {
        Filter(a => a.DoctorId == doctorId && a.Status != DbAppointmentStatus.Cancelled && a.StartAt > after);
    }
}
