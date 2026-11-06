using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Запись по идентификатору.</summary>
internal class AppointmentByIdSpecification : BaseSpecification<DbAppointment>
{
    public AppointmentByIdSpecification(int id, bool forUpdate = false)
    {
        Filter(a => a.Id == id);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
