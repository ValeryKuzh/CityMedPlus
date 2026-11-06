using Booking.Domain.Entities;
using Shared.Persistence;

namespace Booking.Application.Rooms.Specifications;

/// <summary>Специалисты, за которыми закреплён кабинет.</summary>
internal class RoomHasDoctorsSpecification : BaseSpecification<DbDoctorRoom>
{
    public RoomHasDoctorsSpecification(int roomId)
    {
        Filter(d => d.RoomId == roomId);
    }
}
