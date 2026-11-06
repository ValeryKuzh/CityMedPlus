using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Записи для админки по времени приёма.</summary>
internal class AppointmentsListSpecification : BaseSpecification<DbAppointment>
{
    private const int MaxRows = 1000;

    public AppointmentsListSpecification(DateTime from, DateTime to, DbAppointmentStatus? status, int? doctorId, string? phoneDigits)
    {
        Filter(a => a.StartAt >= from && a.StartAt < to);
        if (status is not null)
        {
            Filter(a => a.Status == status);
        }

        if (doctorId is not null)
        {
            Filter(a => a.DoctorId == doctorId);
        }

        if (!string.IsNullOrEmpty(phoneDigits))
        {
            Filter(a => a.PatientPhone.Contains(phoneDigits));
        }

        ApplyOrderBy(q => q.OrderBy(a => a.StartAt).ThenBy(a => a.DoctorName));
        ApplyPaging(0, MaxRows);
    }
}
