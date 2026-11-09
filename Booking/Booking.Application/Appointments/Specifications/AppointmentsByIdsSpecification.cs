using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Appointments.Specifications;

/// <summary>Записи по списку идентификаторов, включая отменённые.</summary>
internal class AppointmentsByIdsSpecification : BaseSpecification<DbAppointment>
{
    public AppointmentsByIdsSpecification(IReadOnlyCollection<int> ids)
    {
        Filter(a => ids.Contains(a.Id));
    }
}
