using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Действующие записи смены.</summary>
internal class ActiveShiftAppointmentsSpecification : BaseSpecification<DbAppointment>
{
    public ActiveShiftAppointmentsSpecification(int shiftId)
    {
        Filter(a => a.ShiftId == shiftId && a.Status != DbAppointmentStatus.Cancelled);
    }
}
