using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Действующие (не отменённые) записи специалистов, пересекающие период.</summary>
internal class ActiveAppointmentsSpecification : BaseSpecification<DbAppointment>
{
    public ActiveAppointmentsSpecification(IReadOnlyCollection<int> doctorIds, DateTime from, DateTime to)
    {
        Filter(a => doctorIds.Contains(a.DoctorId)
                    && a.Status != DbAppointmentStatus.Cancelled
                    && a.StartAt < to
                    && a.EndAt > from);
    }
}
