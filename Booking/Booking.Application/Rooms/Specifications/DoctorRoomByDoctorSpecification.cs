using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Rooms.Specifications;

/// <summary>Закреплённый кабинет специалиста.</summary>
internal class DoctorRoomByDoctorSpecification : BaseSpecification<DbDoctorRoom>
{
    public DoctorRoomByDoctorSpecification(int doctorId, bool forUpdate = false)
    {
        Filter(d => d.DoctorId == doctorId);
        Include(d => d.Room);
        if (forUpdate)
        {
            AsTracking();
        }
    }
}
