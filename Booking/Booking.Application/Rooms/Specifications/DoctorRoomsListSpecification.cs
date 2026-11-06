using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Rooms.Specifications;

/// <summary>Все закрепления кабинетов (или только за перечисленными специалистами).</summary>
internal class DoctorRoomsListSpecification : BaseSpecification<DbDoctorRoom>
{
    public DoctorRoomsListSpecification(IReadOnlyCollection<int>? doctorIds = null)
    {
        if (doctorIds is not null)
        {
            Filter(d => doctorIds.Contains(d.DoctorId));
        }

        Include(d => d.Room);
        ApplyOrderBy(q => q.OrderBy(d => d.DoctorId));
    }
}
