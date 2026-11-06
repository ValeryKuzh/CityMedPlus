using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Будущие действующие записи номера телефона.</summary>
internal class ActivePhoneAppointmentsSpecification : BaseSpecification<DbAppointment>
{
    public ActivePhoneAppointmentsSpecification(string phone, DateTime now)
    {
        Filter(a => a.PatientPhone == phone && a.Status != DbAppointmentStatus.Cancelled && a.EndAt > now);
    }
}
